#!/usr/bin/env bash
#
# generate-brand-assets.sh — build the native app icon + splash from ONE source
# image, then generate all iOS/Android sizes. Prevents the classic "web branding
# updated but the mobile icon stayed old" drift. See docs/MOBILE-BRANDING.md.
#
# Usage (run from apps/mobile):
#   ./scripts/generate-brand-assets.sh [SOURCE_IMAGE] [BG_HEX]
#
#   SOURCE_IMAGE  path to your master icon (>=512px, ideally 1024+ or an SVG
#                 rasterized to 1024). Default: assets/icon-only.png
#   BG_HEX        splash + adaptive background color. Default: #0B1E3C
#
# Requires ImageMagick (`brew install imagemagick`).
set -euo pipefail

SRC="${1:-assets/icon-only.png}"
BG="${2:-#0B1E3C}"
ASSETS="assets"

if ! command -v magick >/dev/null 2>&1; then
  echo "ERROR: ImageMagick not found. Install with: brew install imagemagick" >&2
  exit 1
fi
if [ ! -f "$SRC" ]; then
  echo "ERROR: source image not found: $SRC" >&2
  exit 1
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "→ Source: $SRC   Background: $BG"

# Icon (1024, full-bleed; write via temp so SRC==dest is safe)
magick "$SRC" -resize 1024x1024 "$TMP/icon.png"
cp "$TMP/icon.png" "$ASSETS/icon-only.png"
cp "$TMP/icon.png" "$ASSETS/icon-foreground.png"

# Splash (2732, logo centered on the brand background so it blends seamlessly)
magick -size 2732x2732 "xc:$BG" \
  \( "$SRC" -resize 1200x1200 \) -gravity center -composite "$TMP/splash.png"
cp "$TMP/splash.png" "$ASSETS/splash.png"
cp "$TMP/splash.png" "$ASSETS/splash-dark.png"

echo "→ Wrote icon-only, icon-foreground, splash, splash-dark to $ASSETS/"

# Generate native sizes (iOS by default; add --android if you have an android/)
echo "→ Running @capacitor/assets generate --ios"
npx capacitor-assets generate --ios

cat <<'DONE'

✓ Done. Next:
  1. npx cap sync ios
  2. Bump CFBundleVersion (Info.plist) + CURRENT_PROJECT_VERSION (pbxproj)
  3. Archive + export, then upload via Transporter
  4. VERIFY the icon INSIDE the .ipa (not Transporter's thumbnail):
       unzip -o App.ipa -d /tmp/ipa-check >/dev/null
       sips -Z 400 /tmp/ipa-check/Payload/App.app/AppIcon60x60@2x.png --out /tmp/icon.png && open /tmp/icon.png
  See docs/MOBILE-BRANDING.md for the gotchas.
DONE
