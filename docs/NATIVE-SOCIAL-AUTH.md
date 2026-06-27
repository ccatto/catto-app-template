# Native Mobile Social Sign-In (Capacitor / iOS)

How this template runs **Google / GitHub / Facebook** OAuth _inside_ the native
iOS app and returns to the app via a custom URL scheme. Email/password and any
JWT flows already work in the webview; only social OAuth needs this handoff.

## How it works

OAuth can't run in an embedded webview, and `SFSafariViewController` can't return
to the app via a custom scheme. So we use Apple's `ASWebAuthenticationSession`
(wrapped by `@ccatto/capacitor-inapp-auth`) plus a one-time-code handoff:

```
[app] tap Google
  → InAppAuth.start({ url: /api/mobile-social-start?provider=google, callbackScheme })
[/api/mobile-social-start]   (server-side, in-session)
  → auth.api.signInSocial({ asResponse:true }) → 302 to provider, forwarding Set-Cookie
[system browser] provider auth → Better Auth callback → /api/mobile-auth-callback
[/api/mobile-auth-callback]
  → read session → INSERT AuthExchangeCode { hex code, userId, expiresAt: +5m }
  → 302 Location: <scheme>://auth-callback?code=<code>   (server 302, NOT JS)
[ASWebAuthenticationSession captures <scheme>:// → returns URL to the app]
  → parse code → exchangeAuthCode(code) GraphQL → app JWTs → store → navigate
```

No raw token ever travels in a URL — only the opaque, single-use, 5-minute code.
Next.js (Better Auth) and the NestJS backend share one Prisma DB, so the
`AuthExchangeCode` row is the trust boundary.

## What's already wired in this template

- **Plugin**: `@ccatto/capacitor-inapp-auth` (in `apps/mobile` + `apps/frontend`).
- **Client**: `signIn()` in `apps/frontend/lib/auth-client-compat.ts` tries native
  first (`startNativeSocialSignIn` from `@ccatto/react-auth`), falls back to the
  web redirect when not native / plugin missing.
- **Routes**: `apps/frontend/app/api/mobile-social-start` and `mobile-auth-callback`.
- **Backend**: `exchangeAuthCode` mutation + `AuthExchangeCode` Prisma model.
- **Scheme**: single source in `apps/frontend/lib/mobile-auth-config.ts`
  (`NEXT_PUBLIC_MOBILE_CALLBACK_SCHEME`, default `myapp`).

## Per-app setup (you must do these)

1. **Pick a URL scheme** and set it consistently in all three places:
   - `NEXT_PUBLIC_MOBILE_CALLBACK_SCHEME` in `apps/frontend/.env`
   - `apps/mobile/ios/App/App/Info.plist` → `CFBundleURLTypes` → `CFBundleURLSchemes`
     (add your scheme, e.g. `myapp`)
   - (it's read by both the client and the server routes automatically)

2. **Create the OAuth apps** (Google/GitHub/Facebook) and set the client
   id/secret env vars (`GOOGLE_CLIENT_ID`, etc.). Register this redirect URI with
   each provider: `${BETTER_AUTH_URL}/api/auth/callback/<provider>`.

3. **Run the DB migration**: `yarn db:push` (creates the `auth_exchange_code` table).

4. **Build & sync the native app**:
   ```bash
   npx cap add ios            # first time only (generates apps/mobile/ios)
   yarn workspace @ccatto-app/mobile build   # static export + cap sync
   yarn workspace @ccatto-app/mobile ios:open
   ```

5. **Verify on a device** (not just the simulator): tap a social provider → the
   system sheet opens → after auth it auto-closes and lands back in the app
   signed in.

## Gotchas (the expensive ones, from RLeaguez)

- **Initiate OAuth server-side, in-session.** The state/PKCE cookie must be set in
  the same browser jar the callback reads — that's why `/api/mobile-social-start`
  calls `signInSocial({asResponse})` and forwards `Set-Cookie`.
- **The final hop to `<scheme>://` must be a server HTTP 302**, not a client
  `window.location` — ASWebAuthenticationSession reliably captures a 302 to the
  registered scheme; a JS navigation was not captured.
- **Hex code + backend normalize.** The native round-trip can append a stray
  trailing char, so `exchangeAuthCode` strips to `[0-9a-f]` and caps at 64.
- **App Store Guideline 4.8:** offering Google/Facebook requires **Sign in with
  Apple** before public release (TestFlight is exempt). Add the `apple` provider
  + an Apple Services ID when you go to submit.
- **Pod name:** the plugin's podspec is `CcattoCapacitorInappAuth` (the name
  Capacitor derives from `@ccatto/capacitor-inapp-auth`). If `pod install`
  complains about a name mismatch, that's the thing to check.
