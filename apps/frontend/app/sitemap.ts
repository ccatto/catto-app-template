import type { MetadataRoute } from 'next';
import { locales } from '../i18n';

// Served at /sitemap.xml. Reads NEXT_PUBLIC_BASE_URL so forks don't hardcode a domain,
// and emits one entry per locale with hreflang alternates.
//
// ROUTES lists the public, indexable paths ('' = home). Add/remove per app — keep
// auth/account pages OUT (see robots.ts disallow).
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

const ROUTES: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}[] = [
  { path: '', priority: 1.0, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.6, changeFrequency: 'monthly' },
  // TODO(per-app): add your public, indexable static routes here
  // (e.g. { path: '/products', priority: 0.9, changeFrequency: 'daily' }).
];

// Build one entry per locale for a path, with hreflang alternates.
function entriesFor(
  path: string,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
  lastModified: Date,
): MetadataRoute.Sitemap {
  return locales.map((locale) => ({
    url: `${BASE_URL}/${locale}${path}`,
    lastModified,
    changeFrequency,
    priority,
    alternates: {
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}${path}`]),
      ),
    },
  }));
}

// `sitemap` may be async — return DB-driven (dynamic) entries alongside the
// static ROUTES so Google indexes your detail pages, not just the home page.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  const staticEntries = ROUTES.flatMap((r) =>
    entriesFor(r.path, r.priority, r.changeFrequency, lastModified),
  );

  // TODO(per-app): add DYNAMIC entries for your content's detail pages.
  // Fetch slugs from your API/DB (cap the count — a few thousand top/newest
  // rows is plenty; don't dump the whole table) and map to entriesFor().
  // Example (see pickle-paddle-reviews/app/sitemap.ts for a real one):
  //
  //   const products = await serverGraphQL(TOP_PRODUCTS, { take: 2000 });
  //   const dynamicEntries = (products?.items ?? []).flatMap((p) =>
  //     entriesFor(`/products/${p.slug}`, 0.7, 'weekly', new Date(p.updatedAt)),
  //   );
  //   return [...staticEntries, ...dynamicEntries];
  const dynamicEntries: MetadataRoute.Sitemap = [];

  return [...staticEntries, ...dynamicEntries];
}
