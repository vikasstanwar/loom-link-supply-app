# LoomLink Supply — Mobile App

Native iOS and Android app for LoomLink Supply, built with [Capacitor](https://capacitorjs.com/).

## Overview

This repo contains the native platform projects for the LoomLink Supply mobile app.
The web source lives in [loom-link-supply](https://github.com/vikasstanwar/loom-link-supply).

- **App ID**: `com.loomlink.supply`
- **App Name**: LoomLink Supply
- **Capacitor**: v8

## Structure

```
android/          # Android native project (Gradle)
ios/              # iOS native project (Xcode)
capacitor.config.ts
src/
  components/NativeAppBridge.tsx   # Native↔web bridge component
  lib/native.ts                    # Native utility helpers
```

## Setup

### Prerequisites
- Node.js 18+
- For Android: Android Studio + JDK 17
- For iOS: Xcode 15+ (macOS only)

### Build & Sync

Clone both repos side by side:
```
loom-link/
  loom-link-supply/       # Web source
  loom-link-supply-app/   # This repo (native platforms)
```

Build the web app and sync to native platforms from `loom-link-supply`:
```bash
npm run mobile:sync     # builds web + syncs to both platforms
npm run mobile:android  # builds web + syncs to Android only
npm run mobile:ios      # builds web + syncs to iOS only
```

### Run on device/emulator

**Android:**
```bash
# Open in Android Studio
npx cap open android
```

**iOS:**
```bash
# Open in Xcode
npx cap open ios
```

## Deep Link

Auth callback: `loomlink://auth/callback`
