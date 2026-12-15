# ShopBook

An offline, single-device Android prototype for small retailers. Open portfolio/index.html for the case study, architecture and demo. The browser uses its own local storage. Choose Try sample data on an empty ledger or add a product manually. Use fictional data only.

## Build and test

Use JDK 17, Gradle 8.9, Android SDK 34 and build tools 34.0.0. From this directory run `gradle :app:assembleRelease :app:lintRelease`. On Windows, run `./sign.ps1` from PowerShell 7. The script stores a separate key under the current Windows user’s LocalAppData/ShopBook/Signing. Preserve this key and password securely for updates. Never commit them.

Run `python demo.py` with Playwright, Google Chrome and FFmpeg installed to exercise the browser workflow and regenerate portfolio media. Test Android printing, sharing, persistence after restart and Urdu rendering on a device with a current WebView before field use.

## Scope

One product per receipt. Whole units, PKR, partial payments, fixed low-stock threshold of three, manual stock edits and payment reminders via the share sheet. Customer names identify ledgers. Give customers distinct names. Gross profit excludes overhead and uses the recorded unit cost. Sales history displays the original amount due at sale. Khata shows the current balance.

SQLite stores one JSON snapshot capped at 1.5 MB. No automatic backup, sync, account recovery, transaction reversals or multi-user support. Clearing app data or uninstalling removes records. Browser demo storage depends on browser and origin. No hosted services required.
