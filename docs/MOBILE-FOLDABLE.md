# Mobile: Duo / Foldable iPhone Support

> How the template handles dual-screen and foldable devices (Surface Duo, foldable
> iPhone, Galaxy Fold, etc.). **The baseline plumbing now ships in the template** —
> a fold-aware layout primitive, a detection hook, Tailwind fold variants, safe-area
> utilities, and `viewport-fit=cover`. Choosing *which screens* become two-pane is
> still per-app, per-screen work.

## What the template now ships

| Piece | Location | Use |
| --- | --- | --- |
| `viewport-fit=cover` | `apps/frontend/app/[locale]/layout.tsx` (`export const viewport`) | Makes `env(safe-area-inset-*)` and segment env vars resolve on device. |
| `SplitLayoutCatto` | `apps/frontend/app/components/AtomicDesign/templates/SplitLayoutCatto.tsx` | Drop-in two-pane layout; single column until the viewport spans a horizontal fold. |
| `useViewportSegments` | `apps/frontend/lib/hooks/useViewportSegments.ts` | SSR-safe hook returning `{ isSpanning, orientation, segmentCount }` for JS-driven branching. |
| `fold:` / `fold-vertical:` variants | `apps/frontend/app/ui/global.css` | Tailwind v4 variants: `fold:grid fold:grid-cols-2`. |
| `safe-top/bottom/x/area` utilities | `apps/frontend/app/ui/global.css` | Keep content clear of notches, home indicator, and the hinge gutter. |
| Live demo | `apps/frontend/app/[locale]/(public)/foldable-demo/page.tsx` → `/en/foldable-demo` | Reference wiring; copy into real screens or delete. |

**Prefer CSS for layout** (`SplitLayoutCatto` / the `fold:` variant); reach for the
`useViewportSegments` hook only when a decision has to live in JS (conditional
rendering, per-pane data fetching). The atoms (`ButtonCatto`, `InputCatto`,
`ModalCatto`) are already responsive, so there's nothing to change in `@ccatto/ui`.

## TL;DR

Foldable support is mostly **responsive layout + native viewport handling**:

- Handle the hinge/fold via CSS `@media (horizontal-viewport-segments: 2)` and the
  **Viewport Segments API** (both wrapped by the pieces above).
- Respect safe areas with `env(safe-area-inset-*)` (the `safe-*` utilities).
- Offer two-pane (master/detail) layouts when there's a second segment
  (`SplitLayoutCatto`).

Choosing which screens get a two-pane layout is still **per-app** work (e.g.
rleaguez and pickle-paddle) — the primitives just make it a few lines each.

## Quickest path in a forked app

```tsx
import SplitLayoutCatto from '@atomic-design/templates/SplitLayoutCatto';

<SplitLayoutCatto
  className="gap-6"
  primary={<ItemList />}
  secondary={<ItemDetail />}
/>;
```

That renders one column everywhere and automatically splits across the hinge on a
foldable. For ad-hoc styling use the variant directly: `fold:grid fold:grid-cols-2`.

## Why it isn't a package change

A foldable screen is reported to the web view as a viewport split into **segments**
by the hinge. Reacting to that is a layout concern: which panes render where, how
content reflows, where the fold gutter falls. That decision is specific to each
screen (a list/detail split makes sense on a reviews feed; a single centered form
does not). Pushing it into the component library would bake one app's layout opinion
into every app.

## Detecting the fold

### CSS (preferred for layout)

```css
/* Single screen (default) */
.layout {
  display: block;
}

/* Two horizontal viewport segments (side-by-side across a vertical hinge) */
@media (horizontal-viewport-segments: 2) {
  .layout {
    display: grid;
    /* Columns map to the two segments; the gutter is the hinge width. */
    grid-template-columns: env(viewport-segment-width 0 0) env(viewport-segment-width 1 0);
  }
}

/* Two vertical viewport segments (stacked across a horizontal hinge) */
@media (vertical-viewport-segments: 2) {
  .layout {
    display: grid;
    grid-template-rows: auto auto;
  }
}
```

### JS (Viewport Segments API, for logic)

```ts
// Feature-detect — not all engines expose this yet.
const segments = window.visualViewport?.segments;
if (segments && segments.length > 1) {
  // Dual-screen: render a two-pane layout, position UI away from the hinge gutter.
}
```

Treat both as progressive enhancement: if the API/media feature is absent, the
single-segment layout is the correct fallback. In this template, `useViewportSegments`
(`apps/frontend/lib/hooks/useViewportSegments.ts`) already wraps this detection
SSR-safely — prefer it over hand-rolling the feature-detect.

## Safe areas

Combine fold handling with notch/home-indicator insets so content never lands under
system UI or in the hinge gutter:

```css
.layout {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}
```

The template ships safe-area utilities (`safe-top`, `safe-bottom`, `safe-x`,
`safe-area` in `app/ui/global.css`) and sets `viewport-fit=cover`, so foldable
screens just apply the utility — e.g. `<div className="safe-x">…</div>`.

## Shared primitive: `SplitLayoutCatto`

`SplitLayoutCatto` now ships **locally** in the template
(`app/components/AtomicDesign/templates/SplitLayoutCatto.tsx`): a fold-aware layout
that spans the hinge and falls back to a single column, with the gutter mapped to the
hinge via the segment env vars. It lives in the app (not `@ccatto/ui`) on purpose —
layout opinions are app-specific. **Promote it to `@ccatto/ui` only if a second app
needs the identical one** (tracked in `BACKLOG.md`); one app's split layout is rarely
another's.

## Per-app checklist (do this in each forked app)

- [ ] Identify screens that benefit from a two-pane layout (lists with detail,
      editors with preview).
- [ ] Use `SplitLayoutCatto` (or the `fold:` variant) on those screens.
- [ ] Use `useViewportSegments` only where layout branching must live in JS.
- [ ] Keep interactive controls out of the hinge gutter.
- [ ] Verify the single-segment fallback still looks right on a normal phone.
- [ ] Apply a `safe-*` utility so nothing clips under system UI or the hinge.

## Testing

- `yarn dev:frontend`, open `/en/foldable-demo`.
- Normal window → one column (the important fallback).
- Chrome DevTools → enable **experimental-web-platform-features**
  (`chrome://flags`), pick the **Surface Duo** device → panes split with the gap on
  the hinge and the demo's status line flips to "spanning". Android Studio's foldable
  emulator works too. A real foldable iPhone / simulator is the final check.

## References

- CSS Viewport Segments media features: `horizontal-viewport-segments`,
  `vertical-viewport-segments`.
- Viewport Segments API: `window.visualViewport.segments`.
- `env(viewport-segment-width …)` / `env(viewport-segment-*)` environment variables.
