# Mobile: iOS Landscape "Horizontal Flicker" Fix

> Baked into the template so forked apps never hit it. This documents the symptom,
> the root cause, what the template already does, and the one trade-off you may want
> to revisit per app.

## Symptom

In the **native Capacitor iOS app only**, rotating to landscape makes the page
flicker nonstop left↔right — the content oscillates fully left then right and is
unusable. **Mobile web and portrait are fine.** It was hit in the `rleaguez` app; the
`pickle-paddle-reviews` app does not flicker. The template mirrors paddle's approach.

## Root cause

A WKWebView **viewport/scale oscillation** on rotation. It's triggered/worsened when:

- user-scaling is allowed (no `maximum-scale` / `user-scalable=no`), **and**
- the content box disagrees with the visual viewport — in landscape the notch /
  home-indicator safe-area insets move to the **sides**, so a layout that assumes the
  full width (or uses `100vw` / `position: absolute`) ends up slightly wider than the
  visual viewport. WKWebView then fights itself trying to reconcile scale.

A secondary cause is any component that **reads width/scroll on resize and sets React
state**, forming its own feedback loop during the rotation transition.

## What the template ships (the fix)

1. **Native-only viewport lock.** An inline `<script>` in
   `apps/frontend/app/[locale]/layout.tsx`, gated on
   `window.Capacitor?.isNativePlatform?.()`, sets the viewport meta to
   `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`.
   It runs **only in the native app**, so the web build keeps pinch-zoom.
2. **`viewportFit: 'cover'`** in the Next `export const viewport` (so
   `env(safe-area-inset-*)` resolves), in the same layout file.
3. **Static-export HTML** (`apps/mobile/scripts/build-static.js` → generated
   `index.html` / `404.html`) ships `viewport-fit=cover, user-scalable=no` in its
   `<meta name="viewport">`, covering the bundled-`www/` native case.
4. **Body safe-area + sizing** in `apps/frontend/app/ui/global.css`: the `body` uses
   `env(safe-area-inset-left/right)` padding, `min-h-dvh`, `width:100%`,
   `position:relative`, and `overflow-x:hidden` — so the content box matches the
   visual viewport and rotation can't open a horizontal scroll.

Together: web stays unlocked (pinch-zoom works); the native app runs with a locked,
inset-aware viewport that can't oscillate.

## Trade-off: native pinch-zoom

The native viewport lock **disables pinch-zoom in the native app** (paddle accepts
this). If an app must keep native pinch-zoom for accessibility, the fallback is:

- Keep `viewport-fit: 'cover'` + the `safe-area-inset` padding, **but drop**
  `maximum-scale=1` / `user-scalable=no` from the native script, **and**
- Audit every screen for any element wider than the viewport (tables, pre blocks,
  fixed-width cards, `100vw`, negative margins) and make it scroll inside its own
  `overflow-x:auto` container instead of widening the page.

Without that audit, re-enabling scaling re-opens the flicker.

## Synced horizontal-scroll components (guidance for forked apps)

The template has **no** synced-scrollbar component today, so there's nothing to guard
here. But if you add one (e.g. `@ccatto/ui`'s `MobileScrollIndicatorWrapperCatto`, a
bracket top-scrollbar, or a synced table header):

- Keep it **listener-only**: measure `scrollWidth`/`clientWidth`/`scrollLeft` inside
  the scroll/`ResizeObserver` callback, and call `setState` **only when a boolean
  actually flips** (e.g. indicator visibility) — never store raw measurements in
  state on every event.
- For any **two-way** scroll sync, release the "I'm echoing" guard flag on
  `requestAnimationFrame` (not synchronously) so the echoed `scrollLeft` event
  completes before the handler can re-enter — otherwise rotation forms a feedback
  loop.

## Verify

Build the iOS app (`yarn build:prod:ios`), open a content-heavy page, rotate to
landscape → it should be stable and usable; rotate back → portrait unaffected. On the
web build, confirm pinch-zoom still behaves as intended.

Original investigation log: `rleaguez/docs/architecture/IOS-LANDSCAPE-FLICKER.md`.
