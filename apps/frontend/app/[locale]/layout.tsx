import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import dynamicImport from 'next/dynamic';
import { notFound } from 'next/navigation';
import cn from 'clsx';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { headers } from 'next/headers';
import { locales, type Locale } from '../../i18n';
import '@ui/global.css';
import { getImpersonationContext } from '../../lib/auth-better';
import HeaderCatto from '../components/HeaderCatto/HeaderCatto';
import ImpersonationBannerClient from '../components/Impersonation/ImpersonationBannerClient';
import MobileNavCatto from '../components/NavCatto/MobileNavCatto';
import { Providers } from '../providers';
import { montserrat, urbanist } from '../ui/fonts';

// Lazy load footer (not critical for initial render)
const FooterCatto = dynamicImport(
  () => import('../components/FooterCatto/FooterCatto'),
);

// Force dynamic rendering for pages that use session context
export const dynamic = 'force-dynamic';

// Viewport config. `viewportFit: 'cover'` is what lets env(safe-area-inset-*) and
// the viewport-segment env vars resolve on notched / foldable / dual-screen devices
// (new foldable iPhone, Surface Duo, Galaxy Fold). Without it, safe-area insets
// read as 0 and the fold-aware layout utilities have nothing to work with.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

// Base URL drives canonical/OG/Twitter absolute URLs. Reads NEXT_PUBLIC_BASE_URL
// so forks don't hardcode a domain (set it per environment in .env).
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

// Generate metadata with translations. Provides a full SEO baseline (canonical,
// hreflang alternates, OpenGraph, Twitter) for every fork.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('metadata');
  const title = t('title');
  const description = t('description');

  return {
    metadataBase: new URL(BASE_URL),
    title,
    description,
    alternates: {
      canonical: '/',
      // Mirror the locales in i18n.ts; extend if you add more languages.
      languages: { en: '/en', es: '/es' },
    },
    openGraph: {
      title,
      description,
      url: BASE_URL,
      siteName: title,
      type: 'website',
      // TODO: add a social share image at public/og-image.png (1200x630) and set:
      // images: [{ url: '/og-image.png', width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      // TODO: images: ['/og-image.png'] once the asset exists.
    },
    // TODO (go-live): verify the site in Google Search Console so it gets indexed.
    // 1. Add your deployed URL as a property at https://search.google.com/search-console
    // 2. Choose the "HTML tag" method — Google gives you a token.
    // 3. Set NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token> in your env and deploy.
    //    Next.js renders <meta name="google-site-verification"> automatically below.
    // 4. Click "Verify" in Search Console, then submit /sitemap.xml under Sitemaps.
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
    // TODO (go-live): replace the default public/favicon.ico with a full icon set.
    // Drop these files in apps/frontend/app/ and Next.js wires them automatically:
    //   icon.png (any size), apple-icon.png (180x180), and optionally icon.svg.
    // Then delete this comment — no metadata.icons config needed for that convention.
  };
}

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  // Validate that the incoming locale is supported
  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  const messages = await getMessages();

  // Impersonation banner: only when the feature is on AND the current session is
  // impersonating. getImpersonationContext returns the effective (target) user.
  let impersonatingName: string | null = null;
  if (process.env.ENABLE_IMPERSONATION === 'true') {
    const impCtx = await getImpersonationContext(await headers());
    if (impCtx.isImpersonating) {
      const u = impCtx.user as { name?: string | null; email?: string } | null;
      impersonatingName = u?.name ?? u?.email ?? 'user';
    }
  }

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* Prevent flash of wrong theme on page load */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var root = document.documentElement;
                // Set a REAL default theme first, unconditionally. Theme CSS vars
                // are scoped under [data-theme="..."]; an unresolved value (or a
                // skipped setAttribute) leaves surfaces with no vars => black screen.
                var theme = 'corporate-steel';
                try {
                  // localStorage throws SecurityError in the iOS WebView / Safari
                  // private mode — it must NEVER block setting the theme below.
                  var saved = localStorage.getItem('catto-theme');
                  if (saved) theme = saved;
                } catch (e) {}
                root.setAttribute('data-theme', theme);
              })();
            `,
          }}
        />
        {/*
          iOS landscape "horizontal flicker" fix. In the native Capacitor app only,
          lock the viewport (maximum-scale=1, user-scalable=no) so rotating to
          landscape can't trigger a WKWebView viewport/scale oscillation. Gated on
          Capacitor.isNativePlatform() so the WEB build keeps pinch-zoom (the
          `export const viewport` above stays unlocked). See
          docs/MOBILE-LANDSCAPE-FLICKER.md.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()){var v=document.querySelector('meta[name=viewport]');if(!v){v=document.createElement('meta');v.setAttribute('name','viewport');document.head.appendChild(v);}v.setAttribute('content','width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');}}catch(e){}",
          }}
        />
        {/*
          TODO (go-live): Google Analytics 4. Set NEXT_PUBLIC_GA_MEASUREMENT_ID
          in your env (format G-XXXXXXXXXX), then uncomment the snippet below.
          Prefer next/script with strategy="afterInteractive" so it doesn't block render.
        */}
        {/*
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');
              `}
            </Script>
          </>
        )}
        */}
      </head>
      <body
        className={`${montserrat.className} ${montserrat.variable} ${urbanist.variable}`}
      >
        <NextIntlClientProvider messages={messages}>
          <Providers>
            <HeaderCatto />
            {impersonatingName && (
              <ImpersonationBannerClient userName={impersonatingName} />
            )}
            <main className={cn('min-h-screen', 'pb-20 lg:pb-0')}>
              {children}
            </main>
            <FooterCatto />
            {/* Mobile-only bottom nav + drawer (desktop uses HeaderCatto) */}
            <div className="lg:hidden">
              <MobileNavCatto />
            </div>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
