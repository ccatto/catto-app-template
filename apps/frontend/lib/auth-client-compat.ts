/**
 * Better Auth Compatibility Layer
 *
 * Drop-in replacement for `next-auth/react` exports.
 * Provides the same API surface (useSession, signIn, signOut, getSession)
 * so that consumer files only need an import path change.
 *
 * @example
 * import { useSession, signIn, signOut } from '@lib/auth-client-compat';
 */

'use client';

import { startNativeSocialSignIn } from '@ccatto/react-auth';
import {
  authClient,
  BetterSessionProvider,
  useBetterSessionContext,
  type EnrichedSession,
} from './auth-client-better';
import { authService } from './services/auth/auth-provider';
import { sessionStore } from './stores/session-store';
import { MOBILE_CALLBACK_SCHEME } from './mobile-auth-config';
import type {
  CompatSession,
  CompatSessionUser,
} from '@ccatto/react-auth';

// =============================================================================
// Types (re-exported from @ccatto/react-auth)
// =============================================================================
export type { CompatSession, CompatSessionUser };

// =============================================================================
// Hooks
// =============================================================================

/**
 * Drop-in replacement for NextAuth's useSession().
 * Returns { data, status } matching the NextAuth API.
 *
 * Must be used within a BetterSessionProvider.
 */
export function useSession(): {
  data: CompatSession | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
  update: () => Promise<void>;
} {
  const { session: enriched, status, refetch } = useBetterSessionContext();

  const data: CompatSession | null = enriched
    ? mapEnrichedToCompat(enriched)
    : null;

  return { data, status, update: refetch };
}

// =============================================================================
// Auth Actions
// =============================================================================

/**
 * Drop-in replacement for NextAuth's signIn().
 */
export async function signIn(
  provider: string,
  options?: {
    callbackUrl?: string;
    redirect?: boolean;
    email?: string;
    password?: string;
  },
): Promise<{ error?: string } | void> {
  const callbackUrl = options?.callbackUrl || '/dashboard';

  if (provider === 'credentials') {
    const result = await authClient.signIn.email({
      email: options?.email || '',
      password: options?.password || '',
    });

    if (result.error) {
      return { error: result.error.message || 'Sign in failed' };
    }

    if (options?.redirect !== false) {
      window.location.href = callbackUrl;
    }

    return {};
  }

  // Native (Capacitor/iOS): run OAuth in the in-app browser and hand back a
  // one-time code via the custom URL scheme, then exchange it for app JWTs.
  // Falls through to the standard web redirect when not native (or the InAppAuth
  // plugin isn't installed in an older build).
  const baseURL = (
    process.env.NEXT_PUBLIC_BASE_URL || window.location.origin
  ).replace(/\/$/, '');
  const native = await startNativeSocialSignIn({
    provider,
    baseURL,
    callbackScheme: MOBILE_CALLBACK_SCHEME,
  });

  if ('error' in native) {
    if (native.error === 'canceled') {
      return { error: 'Sign-in was canceled' };
    }
    if (native.error === 'failed') {
      return { error: 'Sign-in failed. Please try again.' };
    }
    // 'not_native' | 'plugin_unavailable' → fall through to the web OAuth redirect.
  } else {
    await authService.loginWithExchangeCode(native.code);
    if (options?.redirect !== false) {
      window.location.href = callbackUrl;
    }
    return {};
  }

  // Web social provider sign-in
  await authClient.signIn.social({
    provider: provider as 'google' | 'github' | 'facebook',
    callbackURL: callbackUrl,
  });
}

/**
 * Drop-in replacement for NextAuth's signOut().
 */
export async function signOut(options?: {
  callbackUrl?: string;
}): Promise<void> {
  await authClient.signOut();

  if (options?.callbackUrl) {
    window.location.href = options.callbackUrl;
  }
}

/**
 * Drop-in replacement for NextAuth's getSession().
 */
export async function getSession(): Promise<CompatSession | null> {
  return sessionStore.getSession();
}

// =============================================================================
// Provider Re-export
// =============================================================================

export { BetterSessionProvider as SessionProvider } from './auth-client-better';
export { BetterSessionProvider };

// =============================================================================
// Helpers
// =============================================================================

function mapEnrichedToCompat(enriched: EnrichedSession): CompatSession {
  return {
    user: {
      id: enriched.user.id,
      email: enriched.user.email,
      name: enriched.user.name,
      image: enriched.user.image,
      role: enriched.user.role,
      // @ccatto/react-auth's CompatSessionUser carries product-specific fields
      // (organizationId, organizations). Default to empty in the baseline; apps
      // with an orgs concept should populate these in their auth enrichment hook.
      organizationId: null,
      organizations: [],
    },
    expires:
      enriched.session.expiresAt instanceof Date
        ? enriched.session.expiresAt.toISOString()
        : String(enriched.session.expiresAt),
  };
}
