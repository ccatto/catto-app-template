import { randomBytes } from 'crypto';
import { NextRequest } from 'next/server';
import { prisma } from '@ccatto-app/database';
import { getEnrichedSession } from '@lib/auth-better';
import { MOBILE_CALLBACK_URL } from '@lib/mobile-auth-config';

const CODE_TTL_MS = 300_000; // 5 minutes

/**
 * Native social sign-in — step 2: mint the one-time handoff code.
 *
 * Better Auth's OAuth callback (step 1.5) lands here with the session cookie set.
 * We mint a single-use, short-lived `AuthExchangeCode` and return an HTTP 302 to
 * the app's custom scheme. The 302 (not a client `window.location`) is what
 * ASWebAuthenticationSession reliably captures to return control to the app.
 *
 * Hex code (matches the backend `exchangeAuthCode` normalize). No raw token ever
 * travels in the URL — only this opaque, single-use code.
 */
export async function GET(req: NextRequest): Promise<Response> {
  const session = await getEnrichedSession(req.headers);

  let target = `${MOBILE_CALLBACK_URL}?error=no_session`;
  if (session?.user) {
    const code = randomBytes(32).toString('hex');
    await prisma.authExchangeCode.create({
      data: {
        code,
        userId: session.user.id,
        expiresAt: new Date(Date.now() + CODE_TTL_MS),
      },
    });
    target = `${MOBILE_CALLBACK_URL}?code=${encodeURIComponent(code)}`;
  }

  return new Response(null, { status: 302, headers: { Location: target } });
}
