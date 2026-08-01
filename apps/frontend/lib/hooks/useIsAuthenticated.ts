// apps/frontend/lib/hooks/useIsAuthenticated.ts
'use client';

import { useSession } from '@lib/auth-client-compat';
import { useAuth } from '@lib/hooks/useAuth';

/**
 * Returns true if the user is signed in via EITHER auth system.
 *
 * The template is dual-auth: Better Auth for OAuth (cookie/session) and JWT for
 * email/password + mobile/phone (Capacitor Preferences). Checking only one makes
 * phone/JWT users look logged-out — always check both. Use this anywhere the UI
 * needs to know "am I signed in?" (header, footer, nav, gated pages).
 */
export function useIsAuthenticated(): boolean {
  const { data: session } = useSession();
  const { isAuthenticated: jwtAuthenticated } = useAuth();
  return !!session?.user || jwtAuthenticated;
}
