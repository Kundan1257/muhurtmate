<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1_oqwRKOn3VwKfU9JutLRH0k5d5DLCPWP

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. For local `vite` development, set `VITE_GEMINI_API_KEY` in `.env.local`; this key is used only on `localhost`. In production, set `GEMINI_API_KEY` as a Vercel environment variable for the serverless `/api/ask` route. Do not add a Gemini key to production client environment variables.
3. Run the app:
   `npm run dev`

## Android

The Android app uses Capacitor and loads the production Vercel site
(`https://muhurtmate.vercel.app`), so the Vercel web app and `/api/ask` backend
remain the source of the app's web content and API.

**Prerequisites:** Node.js, Android Studio/Android SDK, and JDK 21.

1. Install dependencies with `npm install`.
2. Set the release signing values in `android/keystore.properties` (an ignored
   local file), user Gradle properties (`~/.gradle/gradle.properties`), or
   environment variables:
   `KEYSTORE_FILE`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD`.
   In `android/keystore.properties`, use one `KEY=value` entry per line.
   `KEYSTORE_FILE` may be absolute or relative to the `android` directory.
3. Generate a signed Android App Bundle with `npm run android:bundle`.
   The output is `android/app/build/outputs/bundle/release/app-release.aab`.
4. Open the Android project with `npm run android:open`.

The app's Android version is currently `1.0.0.1` (version code `2`). Keep
version codes increasing for subsequent Google Play releases. Do not commit
the keystore or signing credentials.
