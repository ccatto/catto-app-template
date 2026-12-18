# Mobile: Duo / Foldable iPhone Support

> How the template handles dual-screen and foldable devices (Surface Duo, foldable
> iPhone, Galaxy Fold, etc.). **This is app-level, per-screen work — not a package
> change.** The shared `@ccatto/*` components already stay responsive; the layout
> decisions live in each app's pages/screens.

## TL;DR

Foldable support is mostly **responsive layout + native viewport handling**:

- Handle the hinge/fold via CSS `@media (horizontal-viewport-segments: 2)` and the
  **Viewport Segments API**.
- Respect safe areas with `env(safe-area-inset-*)`.
- Offer two-pane (master/detail) layouts when there's a second segment.

Because this is page/screen work, it's done **separately in each app** (e.g.
rleaguez and pickle-paddle). The atoms (`ButtonCatto`, `InputCatto`, `ModalCatto`)
just need to stay responsive — which they already are — so there's nothing to change
in `@ccatto/ui` today. See [Shared primitive](#shared-primitive-splitlayoutcatto)
for the one exception.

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
single-segment layout is the correct fallback.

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

The template already ships safe-area CSS; foldable screens reuse it.

## Shared primitive: `SplitLayoutCatto`

A reusable **fold-aware layout primitive** (a `SplitLayoutCatto` that spans the hinge
and falls back to a single column) is the *only* thing that would belong in
`@ccatto/ui` — and **only if two or more apps end up needing the identical one.**
Until then, each app builds its two-pane layout locally. Don't promote prematurely;
one app's split layout is rarely another's.

## Per-app checklist (do this in each forked app)

- [ ] Identify screens that benefit from a two-pane layout (lists with detail,
      editors with preview).
- [ ] Add `@media (horizontal-viewport-segments: 2)` styles for those screens.
- [ ] Feature-detect `visualViewport.segments` for any JS-driven layout branching.
- [ ] Keep interactive controls out of the hinge gutter.
- [ ] Verify single-segment fallback still looks right on a normal phone.
- [ ] Combine with `env(safe-area-inset-*)` so nothing clips under system UI.

## References

- CSS Viewport Segments media features: `horizontal-viewport-segments`,
  `vertical-viewport-segments`.
- Viewport Segments API: `window.visualViewport.segments`.
- `env(viewport-segment-width …)` / `env(viewport-segment-*)` environment variables.
