import { NextRequest } from 'next/server';
import { auth } from '@lib/auth-better';
import { MOBILE_CALLBACK_URL } from '@lib/mobile-auth-config';

/**
 * Native social sign-in — step 1: initiate OAuth server-side, in-session.
 *
 * This URL is what the native InAppAuth plugin opens in ASWebAuthenticationSession.
 * We initiate `signInSocial` HERE (server-side) and 302 to the provider, forwarding
 * Better Auth's `Set-Cookie` so the OAuth state/PKCE cookie lands in the same
 * browser jar the callback will read. Pre-fetching the provider URL in the app
 * webview would put the cookie in the wrong jar and the callback would fail.
 *
 * After provider auth, Better Auth's own callback runs, then redirects to
 * `/api/mobile-auth-callback` (step 2).
 */
export async function GET(req: NextRequest): Promise<Response> {
  const provider = req.nextUrl.searchParams.get('provider') ?? '';
  const base =
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    req.nextUrl.origin;

  try {
    const res = await auth.api.signInSocial({
      body: {
        provider: provider as 'google' | 'github' | 'facebook' | 'apple',
        callbackURL: `${base}/api/mobile-auth-callback`,
      },
      headers: req.headers,
      asResponse: true,
    });
    return res;
  } catch {
    // Bounce back into the app with an error so the sheet doesn't hang.
    return new Response(null, {
      status: 302,
      headers: { Location: `${MOBILE_CALLBACK_URL}?error=oauth_init` },
    });
  }
}
