/**
 * Mobile (native) auth config.
 *
 * The custom URL scheme used to hand an OAuth result back into the native app.
 * It MUST match, in all three places:
 *   1. `CFBundleURLSchemes` in apps/mobile (Info.plist),
 *   2. the `callbackScheme` passed to the native InAppAuth plugin,
 *   3. the `Location` scheme that `mobile-auth-callback` redirects to.
 *
 * Configure via `NEXT_PUBLIC_MOBILE_CALLBACK_SCHEME` (defaults to `myapp`).
 * `NEXT_PUBLIC_*` is available in both the client bundle and server routes, so
 * client and server stay in sync from a single source.
 */
export const MOBILE_CALLBACK_SCHEME =
  process.env.NEXT_PUBLIC_MOBILE_CALLBACK_SCHEME || 'myapp';

/** Full custom-scheme URL the app listens for, e.g. `myapp://auth-callback`. */
export const MOBILE_CALLBACK_URL = `${MOBILE_CALLBACK_SCHEME}://auth-callback`;
