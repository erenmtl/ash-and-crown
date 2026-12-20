# Apple App Store Submission Checklist

## 1. Already Completed in This Repo
- [x] Production web bundle builder (`scripts/build-web.js` → `./www`) excluding `scripts/`, tests, and docs.
- [x] Capacitor iOS config (`capacitor.config.json`) & `package.json`.
- [x] Opaque RGB PNG icons (`assets/icon-1024.png` for App Store Connect, `icon-180.png`, `icon-192.png`, `icon-512.png`) + `assets/splash.png`.
- [x] Apple Privacy Manifest template (`ios-templates/PrivacyInfo.xcprivacy`).
- [x] In-app Privacy Policy & About modal with "Delete All Local Data" action (TR/EN).
- [x] In-app Confirmation Modal replacing native browser `window.confirm()`.
- [x] Mobile WKWebView polish: `viewport-fit=cover`, `user-scalable=no`, `format-detection="telephone=no"`, `-webkit-tap-highlight-color: transparent`, `user-select: none` on UI chrome, `overscroll-behavior: none`.
- [x] Full TR/EN localization and offline Service Worker (`sw.js`).
- [x] App Store Connect metadata & privacy policy drafts (`appstore/`).

## 2. Final Steps on macOS (Required by Apple)
> iOS `.ipa` compilation, code signing, and App Store Connect upload **require macOS + Xcode** (or a macOS CI runner like Codemagic / GitHub Actions `macos-latest`).

1. Copy this project to a Mac (or push to a Git repo and use macOS CI).
2. Install dependencies & generate the Xcode project:
   ```bash
   npm install
   npm run cap:add:ios
   ```
3. Copy `ios-templates/PrivacyInfo.xcprivacy` into `ios/App/App/PrivacyInfo.xcprivacy` and add it to the **App** target in Xcode.
4. Set `assets/icon-1024.png` as the AppIcon in `ios/App/App/Assets.xcassets/AppIcon.appiconset` (and `assets/splash.png` for LaunchScreen if desired).
5. In Xcode → **Signing & Capabilities**:
   - Select your Apple Developer Team.
   - Verify Bundle Identifier (`com.ashandcrown.lifesim` or your own).
   - Set **Device Orientation** to **Portrait only**.
6. Host `appstore/PRIVACY_POLICY.md` at a public HTTPS URL (e.g., GitHub Pages) and update the placeholder email.
7. Run **Product → Archive** in Xcode → **Distribute App → App Store Connect**.
8. In App Store Connect:
   - Upload 6.7" and 6.1" iPhone portrait screenshots (plus 12.9" iPad if universal).
   - Paste metadata from `appstore/APP_STORE_METADATA.md`.
   - Complete the Age Rating questionnaire (`9+` or `12+`) and Privacy Label (*Data Not Collected*).
   - Submit for Review!
