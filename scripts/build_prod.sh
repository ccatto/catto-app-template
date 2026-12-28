#!/usr/bin/env bash
#
# One-command production mobile build for the Catto App Template (Capacitor).
#
#   Usage:  ./scripts/build_prod.sh [ios|android|both]   (default: both)
#   Or via yarn:  yarn build:prod:ios  /  yarn build:prod:android  /  yarn build:prod
#
# What it does for each selected platform:
#   1. Builds the Next.js web assets into apps/mobile/www   (yarn build:static)
#   2. Adds the native platform if it isn't initialized yet (npx cap add ...)
#   3. Syncs web + plugins into the native project          (cap sync)
#   4. Opens the native IDE so you can produce the signed build (cap open)
#
# Why it opens the IDE instead of emitting an IPA/AAB: a Capacitor release build
# is signed and archived in Xcode / Android Studio using per-app provisioning and
# keystores, which a template can't ship. The script gets you to the "ready to
# Archive / Generate Signed Bundle" point in one command.
#
set -euo pipefail

# Run from the repo root regardless of where the script is invoked from.
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MOBILE="$ROOT/apps/mobile"
TARGET="${1:-both}"

usage() {
  echo "Usage: $0 [ios|android|both]  (default: both)"
}

case "$TARGET" in
  ios | android | both) ;;
  -h | --help)
    usage
    exit 0
    ;;
  *)
    echo "Unknown target: '$TARGET'"
    usage
    exit 1
    ;;
esac

build_web() {
  echo "==> Building web assets for mobile (yarn build:static)"
  (cd "$MOBILE" && yarn build:static)
}

# ensure_platform <ios|android>
ensure_platform() {
  local platform="$1"
  if [ ! -d "$MOBILE/$platform" ]; then
    echo "==> Native '$platform' project not found — running npx cap add $platform"
    (cd "$MOBILE" && npx cap add "$platform")
  fi
}

# ship <ios|android> <yarn-sync-script> <yarn-open-script>
ship() {
  local platform="$1" sync_script="$2" open_script="$3"

  if [ "$platform" = "ios" ] && [ "$(uname)" != "Darwin" ]; then
    echo "!! Skipping iOS: building for iOS requires macOS + Xcode."
    return 0
  fi

  ensure_platform "$platform"
  echo "==> Syncing Capacitor ($platform)"
  (cd "$MOBILE" && yarn "$sync_script")
  echo "==> Opening native IDE ($platform)"
  (cd "$MOBILE" && yarn "$open_script")
}

echo "==> Target: $TARGET"
build_web

case "$TARGET" in
  ios) ship ios sync:ios ios:open ;;
  android) ship android sync:android android:open ;;
  both)
    ship ios sync:ios ios:open
    ship android sync:android android:open
    ;;
esac

cat <<'EOF'

==> Web build synced. Finish the release in the native IDE:
    • iOS (Xcode):           Product ▸ Archive ▸ Distribute App (TestFlight / App Store)
    • Android (Android Studio): Build ▸ Generate Signed Bundle / APK

    Reminders:
    • Bump the version first (iOS CFBundleVersion / Android versionCode).
    • Check apps/mobile/capacitor.config.ts — `isDevelopment` and `server.url`
      control whether the app loads the bundled www/ or your live site.
EOF
