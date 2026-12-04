# MPG Tracker — Build Instructions

This is a complete Capacitor project that wraps a small web app into a real installable
Android APK. All the app code is already written (`www/index.html`) — you just need to
run a few commands to turn it into an .apk.

Everything is local — your data (odometer/gallons entries) is stored on your phone via
localStorage, no server or internet connection is required to use the app.

## Option A (fastest, no build tools): Install as a PWA — no APK needed

If you just want it on your phone with zero setup:
1. Upload the `www` folder contents to any static host (GitHub Pages, Netlify, Vercel — all free), or
   run `npx serve www` on your computer and open that address on your phone (same WiFi network).
2. Open the page in Chrome on your Android phone.
3. Tap the ⋮ menu → "Add to Home screen" / "Install app".
4. It installs like a real app, works offline, has its own icon — no APK compiling required.

This is the easiest path if you don't want to touch Android Studio at all.

## Option B: Build a real .apk with Capacitor (what this project is set up for)

### Prerequisites
1. **Node.js** (v18+) — https://nodejs.org
2. **Android Studio** — https://developer.android.com/studio (installs the Android SDK + build tools + an emulator)
3. **VS Code** (optional, for editing) — https://code.visualstudio.com

### Steps

Open a terminal in this project folder (`mpgtracker/`) and run:

```bash
# 1. Install dependencies
npm install

# 2. Add the Android platform (creates an "android/" folder — a full Android Studio project)
npx cap add android

# 3. Copy the web app into the Android project
npx cap sync android

# 4. Open it in Android Studio
npx cap open android
```

Android Studio will open the generated `android/` project. From there:

1. Wait for Gradle to finish syncing (bottom status bar).
2. Plug your phone in via USB with **USB debugging** enabled (Settings → About phone →
   tap "Build number" 7 times → Developer options → enable USB debugging), OR use an emulator.
3. Click the green ▶ **Run** button, select your device, and it installs + launches directly.

### To get a standalone .apk file (to share/sideload without Android Studio running)

In Android Studio:
- Menu: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
- When it finishes, click the notification "locate" link, or find it at:
  `android/app/build/outputs/apk/debug/app-debug.apk`
- Copy that file to your phone (email, USB, Drive) and open it to install
  (you'll need to allow "install unknown apps" for whichever app you use to open it).

### Command-line only (no Android Studio UI, if you prefer VS Code + terminal)

After `npx cap add android`, you can build directly:

```bash
cd android
./gradlew assembleDebug
```

The APK will appear at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

Transfer that file to your phone and install it (enable "install from unknown sources" if prompted).
This method still requires the Android SDK to be installed (Android Studio installs it even if
you never open the IDE itself — or install "Command line tools only" from
https://developer.android.com/studio#command-tools and set `ANDROID_HOME`).

## Project structure

```
mpgtracker/
├── www/
│   ├── index.html      # the entire app (UI + logic), single file
│   ├── manifest.json    # PWA manifest
│   ├── sw.js             # offline service worker
│   ├── icon-192.png
│   └── icon-512.png
├── package.json
├── capacitor.config.json
└── README.md   (this file)
```

## Editing the app

Everything — layout, styling, and logic — lives in `www/index.html`. It's plain
HTML/CSS/JS, no framework, no build step, so you can open it in VS Code, edit, save,
then re-run `npx cap sync android` and hit Run again in Android Studio to see changes.

## How the MPG math works

- **Last Fill MPG** = (miles since previous fill-up) ÷ (gallons at this fill-up)
- **Average MPG** = (total miles across all entries) ÷ (total gallons, excluding the
  very first entry's gallons, since there's no prior odometer reading to attribute
  those gallons' miles to)
- The first entry you ever add just establishes your starting odometer baseline —
  MPG appears starting from your second entry onward.

## Features included
- Add fill-ups (odometer + gallons + date + optional notes)
- Auto-calculated MPG per fill and running average
- Full history table, sorted newest-first, swipe-to-delete style ✕ button
- CSV export of your whole history
- Input validation (rejects duplicate/lower odometer readings)
- Works fully offline, data persists locally on-device
- Installable icon + splash via Capacitor, dark-mode styled UI
