// apps/frontend/lib/nav-items.ts
//
// Single source of truth for the app's primary navigation. Consumed by the
// desktop header, the mobile bottom nav + drawer (MobileNavCatto), and the
// footer quick-links, so they never drift apart. Add your app's routes here.

import { Home, Info, type LucideIcon } from 'lucide-react';

export interface NavItemConfig {
  /** Stable key */
  key: string;
  /** Route (locale-agnostic; use Link/router from @/navigation) */
  href: string;
  /** Key under the `navigation` i18n namespace */
  labelKey: string;
  /** Lucide icon component (render as <Icon className="h-5 w-5" />) */
  Icon: LucideIcon;
}

export const PRIMARY_NAV: NavItemConfig[] = [
  { key: 'home', href: '/', labelKey: 'home', Icon: Home },
  { key: 'about', href: '/about', labelKey: 'about', Icon: Info },
];
