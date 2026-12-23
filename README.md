# ZEDO SUMER — Android Student Planner

A dark-mode, offline-first student planner built with React, Vite and Capacitor.

## Included
- Dashboard and daily motivation quotes
- Subjects manager
- Tasks/planner with Android local notifications
- Study timer and weekly summary
- Personal notes saved locally
- Beginner English practice checklist
- Offline localStorage persistence

## Requirements
- Node.js 20 or newer
- Android Studio (for building the Android APK)
- Android SDK installed through Android Studio

## Run the web preview
```bash
npm install
npm run dev
```
Open the local URL printed by Vite.

## Build the Android app
```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
In Android Studio, wait for Gradle sync, then choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

If the `android` folder already exists, do not run `npx cap add android` again. Run `npm run android:sync` instead.

## Reminders
The app requests notification permission when you save a task. Android versions may also require notification permission in system settings. Exact delivery can be affected by battery optimization, Do Not Disturb, and Android's alarm scheduling policies. This starter schedules local notifications with the default notification sound; it is not a guaranteed full-screen alarm-clock replacement.

## Offline data
Tasks, subjects, notes, English checklist and study minutes are stored in this app's local browser/app storage. They remain on the same device and are not synced to an account or cloud. Clearing app data or uninstalling the app may erase them. Export/backup and cloud sync can be added later.

## Notes
- The Google Fonts import is optional; if there is no internet, the system font fallback is used.
- This project is a working starter, not a published Play Store app.
