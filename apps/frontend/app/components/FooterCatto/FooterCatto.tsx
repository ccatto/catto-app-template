'use client';

// apps/frontend/app/components/FooterCatto/FooterCatto.tsx
//
// Quick-links footer. `pb-24 lg:pb-6` keeps the last row clear of the fixed
// mobile bottom nav.

import { useTranslations } from 'next-intl';
import { Link } from '@/navigation';
import { PRIMARY_NAV } from '@lib/nav-items';
import { useIsAuthenticated } from '@lib/hooks/useIsAuthenticated';

export default function FooterCatto() {
  const t = useTranslations('navigation');
  const tf = useTranslations('footer');
  const isAuthenticated = useIsAuthenticated();

  return (
    <footer className="border-t border-gray-200 bg-slate-50 pb-24 pt-8 dark:border-gray-700 dark:bg-gray-900 lg:pb-6">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 text-center">
        <nav aria-label={tf('quickLinks')}>
          <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
            {tf('quickLinks')}
          </h3>
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {PRIMARY_NAV.map(({ key, href, labelKey }) => (
              <li key={key}>
                <Link
                  href={href}
                  className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                >
                  {t(labelKey)}
                </Link>
              </li>
            ))}
            {!isAuthenticated && (
              <li>
                <Link
                  href="/signin"
                  className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                >
                  {t('signIn')}
                </Link>
              </li>
            )}
          </ul>
        </nav>
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <li>
            <Link
              href="/privacy"
              className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
            >
              {tf('privacy')}
            </Link>
          </li>
          <li>
            <Link
              href="/terms"
              className="text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
            >
              {tf('terms')}
            </Link>
          </li>
        </ul>
        {/* TODO: Replace with your app name and year */}
        <p className="text-sm text-gray-500 dark:text-gray-400">© 2026 My App</p>
      </div>
    </footer>
  );
}
