# Mobile Branding — App Icon & Splash Screen

> The app icon is the #1 thing that silently goes wrong on iOS. This doc is the
> playbook: how to set it, how to change it, and the gotchas that will cost you
> hours if you don't know them. Read the **Gotchas** section before you debug a
> "the icon won't update" problem — the cause is almost never what it looks like.

## TL;DR workflow

1. Put your **one source icon** at `apps/mobile/assets/icon-only.png`
   (**1024×1024**, no transparency — iOS bakes a background in). Keep your web
   favicon (`apps/frontend/public/…`) generated from the **same** source so the
   two never drift.
2. Generate all native sizes + splash:
   ```bash
   cd apps/mobile
   yarn assets:generate          # or: ./scripts/generate-brand-assets.sh
   ```
3. Sync + ship a **new build** (native icons are compiled into the app — see
   Gotcha #1):
   ```bash
   npx cap sync ios
   # bump CFBundleVersion (Info.plist) + CURRENT_PROJECT_VERSION (pbxproj)
   # archive + export + upload via Transporter (see DEPLOYMENT/TestFlight docs)
   ```
4. **Verify the real bytes** in the built `.ipa` before trusting anything (see
   Gotcha #2 + Verify section).

## Source assets (`apps/mobile/assets/`)

`@capacitor/assets` reads these — they are the **source of truth** for the native
icon/splash:

| File | Size | Purpose |
|------|------|---------|
| `icon-only.png` | 1024×1024 | iOS app icon (full-bleed, background baked in) |
| `icon-foreground.png` | 1024×1024 | Android adaptive foreground (logo + safe padding) |
| `icon-background.png` | 1024×1024 | Android adaptive background (solid/brand color) |
| `splash.png` | 2732×2732 | Light splash (logo centered on brand background) |
| `splash-dark.png` | 2732×2732 | Dark splash |

`scripts/generate-brand-assets.sh` builds `icon-only.png`, `icon-foreground.png`,
`splash.png`, and `splash-dark.png` from a single source image so they can't
diverge. Requires ImageMagick (`brew install imagemagick`).

## Gotchas (the expensive ones)

### 1. Native icons are compiled into the app bundle
Unlike the **web favicon** (served live — updates the instant you deploy), the
phone's icon/splash can only change by shipping a **new build to TestFlight/the
store**. No amount of deleting + reinstalling + rebooting will change the icon of
an *already-built* app. If the icon looks wrong, the fix is always a new build —
never a device trick.

### 2. Verify the `.ipa`, not the preview
- **Transporter's thumbnail is NOT a preview of your upload.** It shows the app's
  *current* App Store Connect icon (from the last **delivered** build). It will
  keep showing the old icon even when your new `.ipa` is correct.
- **Xcode's asset catalog is cached by content-agnostic filenames.** The icon PNG
  can change while its filename (`AppIcon-512@2x.png`) stays the same, so an
  incremental build *can* reuse a stale `Assets.car`. If in doubt, delete
  DerivedData or `xcodebuild clean` before archiving.
- **Always verify the compiled icon inside the `.ipa`:**
  ```bash
  unzip -o App.ipa -d /tmp/ipa-check >/dev/null
  sips -Z 400 /tmp/ipa-check/Payload/App.app/AppIcon60x60@2x.png --out /tmp/icon.png
  open /tmp/icon.png
  ```

### 3. Web and mobile brand art drift
The most common real cause of "the icon is old": the **web** favicon/logo got
updated but `apps/mobile/assets/icon-only.png` did **not** (or vice-versa). They
are separate files. Treat one image as the source of truth and regenerate both
from it. `generate-brand-assets.sh` accepts that source as an argument so a
branding change is one command for mobile.

### 4. You're testing the wrong build
Before concluding "the icon is broken," confirm the **exact build number** you
installed in TestFlight (tap the build → check `x.y.z (n)`). TestFlight often
keeps older builds installable; installing an older build shows the older icon.

### 5. Prod URL must be baked before archiving (remote-load apps)
If the app remote-loads a deployed site, confirm `capacitor.config.ts`
`isDevelopment = false` **and** re-run `npx cap sync ios` so
`ios/App/App/capacitor.config.json` `server.url` is the production URL — otherwise
`localhost` bakes in and the app shows a blank/navy screen.

## Verify (do this every icon change)

```bash
# 1. the source is what you expect
sips -Z 400 apps/mobile/assets/icon-only.png --out /tmp/src.png && open /tmp/src.png
# 2. the generated project icon
sips -Z 400 apps/mobile/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png --out /tmp/proj.png && open /tmp/proj.png
# 3. the compiled icon INSIDE the exported .ipa  (the only one that ships)
unzip -o /path/to/App.ipa -d /tmp/ipa-check >/dev/null
sips -Z 400 /tmp/ipa-check/Payload/App.app/AppIcon60x60@2x.png --out /tmp/ipa.png && open /tmp/ipa.png
```

All three should match. If (1) is right but (3) is wrong → asset-catalog cache
(Gotcha #2): clean DerivedData and re-archive.

## On device, after uploading a corrected build

Delete the app → install the **confirmed new build number** → open. A full phone
restart is rarely needed once the build genuinely contains the new icon. The
**splash** may need one extra launch (iOS caches the launch snapshot) — force-quit
and reopen once if the first launch flashes the old splash.
