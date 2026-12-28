# scripts/

Repo-level automation for the template.

## `build_prod.sh` — one-command production mobile build

```bash
./scripts/build_prod.sh ios        # or: yarn build:prod:ios
./scripts/build_prod.sh android    # or: yarn build:prod:android
./scripts/build_prod.sh            # both (default)   or: yarn build:prod
```

This is the Capacitor equivalent of a Flutter `build_prod.sh`. Because a Capacitor
release is signed and archived in the native IDE, the script gets you to the
"ready to ship" point and opens Xcode / Android Studio:

1. **Build web** → `yarn build:static` in `apps/mobile` (outputs `apps/mobile/www/`).
2. **Add platform** if the native project isn't initialized → `npx cap add <platform>`.
3. **Sync** → `cap sync <platform>` (copies web + updates native plugins).
4. **Open IDE** → `cap open <platform>`.

Then in the IDE:

- **iOS (Xcode):** Product ▸ Archive ▸ Distribute App (TestFlight / App Store).
- **Android (Android Studio):** Build ▸ Generate Signed Bundle / APK.

### Prerequisites

- **iOS:** macOS + Xcode (+ CocoaPods). The script skips iOS on non-macOS hosts.
- **Android:** Android Studio + a JDK.

### Notes

- Bump the version before archiving (iOS `CFBundleVersion`, Android `versionCode`).
- `apps/mobile/capacitor.config.ts` (`isDevelopment` / `server.url`) decides whether
  the app loads the bundled `www/` or your live site — set this for your release.
