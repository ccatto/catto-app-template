/**
 * Better Auth Server Configuration
 *
 * Built on `@ccatto/react-auth`'s `createCattoAuth` factory — email/password and
 * OAuth socials (Google / GitHub / Facebook), each enabled only when its
 * credentials are present in the environment. The factory also supports phone-OTP
 * (`phoneAuth`) — wire it up by installing an SMS transport (e.g. `@ccatto/sms`)
 * and passing a `sendOtp` handler; left out of the baseline scaffold.
 *
 * Still exports `auth`, `getEnrichedSession`, and `EnrichedSession` so the API
 * routes (`/api/auth/[...all]`, mobile-social-start / mobile-auth-callback,
 * session/enriched) keep working unchanged.
 *
 * @see https://www.better-auth.com/docs/installation
 */

import { prisma } from '@ccatto-app/database';
import {
  createCattoAuth,
  createPrismaImpersonationAudit,
  type CattoAuthServerConfig,
} from '@ccatto/react-auth/server';
import { log } from '../app/lib/logger';

// Token expiry: 69 days
const TOKEN_EXPIRY_SECONDS = 69 * 24 * 60 * 60;

/** Build the social providers map, including only those with credentials set. */
function buildSocialProviders(): CattoAuthServerConfig['socialProviders'] {
  const providers: CattoAuthServerConfig['socialProviders'] = {};
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    providers.google = {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    };
  }
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    providers.github = {
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    };
  }
  if (process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET) {
    providers.facebook = {
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    };
  }
  return providers;
}

export const {
  auth,
  getEnrichedSession: getEnrichedSessionRaw,
  getImpersonationContext,
} = createCattoAuth({
    // Prisma's precisely-typed client isn't structurally assignable to the
    // package's loose `CattoAuthDatabaseClient` (its methods take
    // `Record<string, unknown>` args). Runtime is fine — the adapter only calls
    // user.findUnique/update. TODO: loosen CattoAuthDatabaseClient in
    // @ccatto/react-auth to accept a Prisma client so consumers drop this cast.
    database: prisma as unknown as CattoAuthServerConfig['database'],
    databaseProvider: 'postgresql',
    // REQUIRED for OAuth callbacks + session-cookie signing.
    secret: process.env.BETTER_AUTH_SECRET!,
    baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3000',

    emailAndPassword: { enabled: true },

    socialProviders: buildSocialProviders(),

    session: { expiresInSeconds: TOKEN_EXPIRY_SECONDS },

    // User impersonation (admin "View as user"). OFF unless ENABLE_IMPERSONATION
    // is "true". Requires Session.impersonatedBy + the ImpersonationAudit table
    // (both in the Prisma schema). Only platform/super admins may impersonate;
    // email/password/sign-in-method/delete are blocked while impersonating; every
    // start/stop is written to ImpersonationAudit (a failed start write aborts the
    // start). See the @ccatto/react-auth README.
    impersonation: {
      enabled: process.env.ENABLE_IMPERSONATION === 'true',
      impersonatorRoles: ['platform_admin', 'super_admin'],
      allowImpersonatingAdmins: false,
      audit: createPrismaImpersonationAudit(
        // Loose cast for the same reason as `database` above — Prisma's precise
        // client isn't structurally assignable to the package's minimal shape.
        prisma as unknown as Parameters<
          typeof createPrismaImpersonationAudit
        >[0],
      ),
    },

    // Domain enrichment: attach the user's role (and freshest image).
    // TODO: extend with your own fields (organizations, permissions, etc.).
    hooks: {
      enrichSession: async (userId) => {
        const user = await prisma.user.findUnique({
          where: { id: userId },
          select: { role: true, image: true },
        });
        return { role: user?.role ?? 'user', image: user?.image ?? null };
      },
    },

    logger: {
      warn: (message, data) => log.warn(`[BETTER-AUTH] ${message}`, data),
    },
  });

// Types
export type EnrichedSession = {
  user: {
    id: string;
    email: string;
    name: string | null;
    image: string | null;
    role: string;
    // TODO: Add your custom session fields here
  };
  session: {
    id: string;
    expiresAt: Date;
    token: string;
    createdAt: Date;
    updatedAt: Date;
    userId: string;
  };
};

/**
 * Get enriched session with custom fields. Thin wrapper over the factory's
 * `getEnrichedSession` that pins the return shape to {@link EnrichedSession}.
 */
export async function getEnrichedSession(
  headers: Headers,
): Promise<EnrichedSession | null> {
  try {
    const enriched = await getEnrichedSessionRaw(headers);
    if (!enriched?.user) return null;
    return {
      user: {
        id: enriched.user.id,
        email: enriched.user.email,
        name: enriched.user.name ?? null,
        image: enriched.user.image ?? null,
        role: enriched.user.role ?? 'user',
      },
      session: enriched.session,
    };
  } catch (error) {
    log.error('[BETTER-AUTH] Error getting enriched session', {
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}
