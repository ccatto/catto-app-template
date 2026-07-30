'use client';

// apps/frontend/app/components/NavCatto/MobileNavCatto.tsx
//
// Mobile navigation: a fixed bottom nav bar with a bottom-right hamburger that
// opens a right-side drawer holding the full nav + auth + theme + language.
// Rendered only on mobile (the layout wraps it in `lg:hidden`); the desktop
// header handles ≥lg. Composition of @ccatto/ui primitives.

import { useEffect, useState } from 'react';
import { usePathname, useRouter, Link } from '@/navigation';
import {
  AnimatedHamburgerCatto,
  BottomNavCatto,
  DrawerCatto,
  NavLinkGroupCatto,
  ThemeToggleCatto,
  type BottomNavItem,
  type NavLinkItem,
} from '@ccatto/ui';
import { LayoutDashboard, LogIn, LogOut, User } from 'lucide-react';
import { useTranslations } from 'next-intl';
import LanguageSwitcherCatto from '@atomic-design/atoms/ControlsCatto/LanguageSwitcherCatto';
import { useSession, signOut } from '@lib/auth-client-compat';
import { PRIMARY_NAV } from '@lib/nav-items';

export default function MobileNavCatto() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('navigation');
  const ta = useTranslations('auth');
  const { data: session } = useSession();
  const authed = !!session?.user;

  // Close the drawer on any route change — covers tapping a bottom-nav item
  // (a Link, so it can't call setOpen itself) while the drawer is open.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/'
      : pathname === href || pathname.startsWith(href + '/');

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const bottomItems: BottomNavItem[] = PRIMARY_NAV.map(
    ({ key, href, labelKey, Icon }) => ({
      key,
      label: t(labelKey),
      icon: <Icon className="h-5 w-5" />,
      href,
      isActive: isActive(href),
    }),
  );

  const mainItems: NavLinkItem[] = PRIMARY_NAV.map(
    ({ key, href, labelKey, Icon }) => ({
      key,
      label: t(labelKey),
      icon: <Icon className="h-5 w-5" />,
      onClick: () => go(href),
      isActive: isActive(href),
    }),
  );

  const accountItems: NavLinkItem[] = authed
    ? [
        {
          key: 'dashboard',
          label: t('dashboard'),
          icon: <LayoutDashboard className="h-5 w-5" />,
          onClick: () => go('/dashboard'),
          isActive: isActive('/dashboard'),
        },
        {
          key: 'profile',
          label: t('profile'),
          icon: <User className="h-5 w-5" />,
          onClick: () => go('/profile'),
          isActive: isActive('/profile'),
        },
        {
          key: 'signout',
          label: ta('signOut'),
          icon: <LogOut className="h-5 w-5" />,
          onClick: async () => {
            setOpen(false);
            await signOut();
            router.push('/');
          },
        },
      ]
    : [
        {
          key: 'signin',
          label: t('signIn'),
          icon: <LogIn className="h-5 w-5" />,
          onClick: () => go('/signin'),
          isActive: isActive('/signin'),
        },
      ];

  return (
    <>
      <BottomNavCatto
        items={bottomItems}
        hideOnScroll
        LinkComponent={Link}
        rightSlot={
          <AnimatedHamburgerCatto
            isOpen={open}
            onClick={() => setOpen(!open)}
            size="lg"
            label={t('menu')}
            aria-label={t('menu')}
          />
        }
        aria-label={t('menu')}
      />

      <DrawerCatto
        isOpen={open}
        onClose={() => setOpen(false)}
        side="right"
        customWidth="w-4/5 max-w-sm"
        customHeight="top-0 bottom-28"
        overlayClassName="bottom-28"
        className="bg-slate-50 dark:bg-gray-900"
        contentClassName="p-0"
        header={
          <div className="flex flex-1 items-center justify-between">
            <span className="text-lg font-bold text-gray-900 dark:text-gray-50">
              My App
            </span>
            <LanguageSwitcherCatto variant="compact" showFlags />
          </div>
        }
        showCloseButton={false}
        aria-label={t('menu')}
      >
        <nav className="flex h-full flex-col overflow-y-auto p-4 pb-6">
          <NavLinkGroupCatto items={mainItems} />
          <NavLinkGroupCatto
            title={t('account')}
            items={accountItems}
            className="mt-4"
          />

          <div className="flex-1" />

          <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
            <div className="flex items-center justify-between px-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {t('theme')}
              </span>
              <ThemeToggleCatto />
            </div>
          </div>
        </nav>
      </DrawerCatto>
    </>
  );
}
