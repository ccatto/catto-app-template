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
  → auth.api.signInSocial({ asResponse:true }) returns JSON { url, redirect:true } (HTTP 200)
  → extract `url`, issue a REAL 302 to it, forwarding Set-Cookie  ← must convert; see gotchas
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

## Capacitor 8 uses Swift Package Manager (SPM), not CocoaPods

Capacitor 8 iOS projects have **no `Podfile`** — they use SPM via a generated
`apps/mobile/ios/App/CapApp-SPM/Package.swift`. `cap sync` discovers plugins and
writes them into that file. For a `@ccatto/*` plugin to be picked up, TWO things
must be true **in the plugin package** (both are satisfied by
`@ccatto/capacitor-inapp-auth@>=1.0.1` — if you author a new native plugin, it
needs the same):

1. **`exports` must expose `./package.json`.** `cap` locates each plugin with
   `require.resolve('<pkg>/package.json')`. If the plugin's `package.json`
   `exports` map does **not** include `"./package.json": "./package.json"`, modern
   Node throws `ERR_PACKAGE_PATH_NOT_EXPORTED`, `cap` swallows it, and the plugin
   is **silently dropped from discovery** (it never appears in "Found N Capacitor
   plugins"). In a Yarn workspace this bites harder: the package is hoisted to the
   **root** `node_modules`, so `cap`'s fallback (which only checks
   `apps/mobile/node_modules/…`) misses it too.
2. **The plugin must ship a root `Package.swift`.** SPM-mode `cap sync` only
   includes plugins that have one (`ios/Plugin/*.swift` + a `.podspec` alone is not
   enough — that only works for CocoaPods). Ship BOTH a `Package.swift` and the
   `.podspec` so the plugin works under SPM and CocoaPods. The library product
   name must equal the name Capacitor derives from the npm name (e.g.
   `@ccatto/capacitor-inapp-auth` → `CcattoCapacitorInappAuth`).

**Verify after `npx cap sync ios`:**
```bash
# The plugin must be in the list AND wired into the generated SPM manifest:
grep CcattoCapacitorInappAuth apps/mobile/ios/App/CapApp-SPM/Package.swift
```
If it's missing, `isPluginAvailable("InAppAuth")` is `false` at runtime and
`startNativeSocialSignIn` returns `plugin_unavailable`, so the client silently
falls back to the **web** redirect (opens the browser, can't return) — the exact
symptom that looks like "native OAuth doesn't work."

## Gotchas (the expensive ones)

- **Initiate OAuth server-side, in-session.** The state/PKCE cookie must be set in
  the same browser jar the callback reads — that's why `/api/mobile-social-start`
  calls `signInSocial({asResponse})` and forwards `Set-Cookie`.
- **`/api/mobile-social-start` must emit a real 302 — do NOT `return res`.**
  Better Auth's `signInSocial({asResponse:true})` returns a JSON body
  `{ url, redirect:true }` with **HTTP 200**, not a redirect. Returning it verbatim
  makes ASWebAuthenticationSession render the JSON as plain text and dead-end.
  Extract `data.url` and return a `new Response(null, { status: 302, headers:{
  Location: data.url }})`, appending every forwarded `Set-Cookie`. (This template's
  route already does this — keep it that way.)
- **The final hop to `<scheme>://` must also be a server HTTP 302**, not a client
  `window.location` — ASWebAuthenticationSession reliably captures a 302 to the
  registered scheme; a JS navigation was not captured.
- **Keep ONE origin end-to-end.** `BETTER_AUTH_URL` (which sets Better Auth's
  `baseURL`, and therefore the provider `redirect_uri` and callback host) MUST
  equal the origin the app actually loads (`NEXT_PUBLIC_BASE_URL` /
  `capacitor.config` `server.url`). If the app loads `https://app.com` but
  `BETTER_AUTH_URL` is `https://app.fly.dev`, the state cookie is set on `app.com`
  and Google returns to `app.fly.dev`, which never receives it → **state
  validation fails** and the sheet returns an error. On a custom-domain migration,
  move `BETTER_AUTH_URL` and the registered provider `redirect_uri`s together.
- **Hex code + backend normalize.** The native round-trip can append a stray
  trailing char, so `exchangeAuthCode` strips to `[0-9a-f]` and caps at 64.
- **App Store Guideline 4.8:** offering Google/Facebook requires **Sign in with
  Apple** before public release (TestFlight is exempt). Add the `apple` provider
  + an Apple Services ID when you go to submit.

## Fast iteration: hot-reload the auth flow locally

Because the native app **remote-loads** the site, you don't need a redeploy (or
even a native rebuild) to iterate on the routes:

1. Point `capacitor.config.ts` `server.url` at your machine
   (`http://localhost:3088`, `cleartext: true`) and `npx cap sync ios` + rebuild
   **once**.
2. Set `.env` `BETTER_AUTH_URL` and `NEXT_PUBLIC_BASE_URL` both to
   `http://localhost:3088` (one origin — see the gotcha above), and register
   `http://localhost:3088/api/auth/callback/<provider>` with each provider
   (Google allows `http` for localhost).
3. Run `yarn dev` (frontend :3088 + backend). Now edits to `mobile-social-start` /
   `mobile-auth-callback` recompile per request — re-tap the provider in the app,
   no rebuild.

Quick server-side sanity check without even opening the app:
```bash
curl -si "http://localhost:3088/api/mobile-social-start?provider=google" | head
# want: HTTP/1.1 302 Found + Location: https://accounts.google.com/... + set-cookie: better-auth.state=...
```
