'use client';

// apps/frontend/app/components/Providers/SplashScreenReady.tsx
//
// Native-only: hides the Capacitor splash screen once the web app has mounted.
// The splash is configured NOT to auto-hide early (capacitor.config.ts:
// launchShowDuration is just a safety ceiling), so it stays up during the whole
// remote site load — cold start + hydration — and we dismiss it here the instant
// React content is ready. On web this is a no-op.

import { useEffect } from 'react';

export default function SplashScreenReady() {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { Capacitor } = await import('@capacitor/core');
        if (!Capacitor.isNativePlatform()) return;
        const { SplashScreen } = await import('@capacitor/splash-screen');
        if (!cancelled) await SplashScreen.hide();
      } catch {
        // Not native / plugin unavailable — nothing to hide.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
