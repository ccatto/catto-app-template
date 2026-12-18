'use client';

import { ApolloProvider } from '@apollo/client';
import { ThemeProvider } from '@ccatto/ui';
import ZustandHydration from '@zustand/ZustandHydration';
import ThemeProviderCatto from '@atomic-design/atoms/Utils/ThemeProviderCatto';
import { apolloClient } from '@lib/apollo-client';
import { BetterSessionProvider } from '@lib/auth-client-better';
import MobileEnhancementsProvider from './components/Providers/MobileEnhancementsProvider';
import NetworkStatusProvider from './components/Providers/NetworkStatusProvider';
// Push notifications: opt-in per app via @ccatto/react-push (not in baseline template)
import SessionSync from './components/Providers/SessionSync';
import SplashScreenReady from './components/Providers/SplashScreenReady';
import ToastContainerCatto from './components/Utils/Toast/ToastContainerCatto';
import TopLoader from './components/Utils/Toploader/Toploader';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ApolloProvider client={apolloClient}>
      <BetterSessionProvider refetchInterval={5 * 60}>
        <SessionSync />
        <SplashScreenReady />
        <ZustandHydration />
        {/* Color theme provider */}
        <ThemeProvider defaultTheme="corporate-steel">
          {/* Dark/light mode provider */}
          <ThemeProviderCatto>
            <TopLoader />
            <ToastContainerCatto />
            {/* Network status banner */}
            <NetworkStatusProvider>
              {/* Native keyboard behavior (iOS "Done" bar, scroll-dismiss); no-op on web */}
              <MobileEnhancementsProvider>
                {children}
              </MobileEnhancementsProvider>
            </NetworkStatusProvider>
          </ThemeProviderCatto>
        </ThemeProvider>
      </BetterSessionProvider>
    </ApolloProvider>
  );
}
