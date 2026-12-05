# MPG Tracker

Offline phone app for real-world MPG. Log odometer and gallons at each fill-up to get per-tank and lifetime MPG, tagged by how you drove (Eco / Normal / Sport). It also has:
- multiple cars, each with its own entries, stats and Car Scanner correction
- detailed stats: best/worst/median tank, best and worst month, last-5 trend, range, miles per month, fill-up interval, and price extremes
- optional fuel price, for cost per mile and total spent
- partial-fill support
- trend and by-mode charts
- Material You themes; in the Android app they can follow your wallpaper colours on Android 12+
- a Car Scanner fuel-correction calculator

The whole app is `www/index.html`: plain HTML/CSS/JS with no build step. Data stays on the phone in `localStorage`.

## Install

### iPhone (Safari)
Open **[tdyliu.github.io/mpg-tracker](https://tdyliu.github.io/mpg-tracker/)** in Safari, then tap **Share → Add to Home Screen**.
Every push to `main` redeploys the site.

### Android
**[Download the APK](https://github.com/tdyliu/mpg-tracker/releases/latest/download/mpg-tracker.apk)** from the [latest release](https://github.com/tdyliu/mpg-tracker/releases/latest). Open it on your phone and allow "install unknown apps" if Android asks. To update, install the new APK over the old one. **Don't uninstall first**: uninstalling deletes your entries.

### Updates
- **In the app (Android, from 2.5.0):** when a newer release is out, an **Update available** card appears on the Add screen. You can also use Settings → **Check for updates**. Tap **Update**: the app downloads the APK and opens Android's installer, and you confirm there. The first time, Android asks you to allow installs from MPG Tracker.
- **Hands-free with [Obtainium](https://github.com/ImranR98/Obtainium) + [Shizuku](https://shizuku.rikka.app/):**
  1. Install Shizuku and start it. Without root, start it through *Wireless debugging*, and do this again after each reboot.
  2. Install Obtainium and add the app source `https://github.com/tdyliu/mpg-tracker`.
  3. In Obtainium's settings, choose **Shizuku** as the installer.

  Obtainium then checks the releases in the background and installs updates without asking. If Shizuku isn't running, it falls back to the normal install prompt.
- **iPhone / web:** updates automatically the next time you open it online.

Every release must have a higher `version` in `package.json`. `npm run apk` stamps that version into the APK, so Android and Obtainium can tell the releases apart.

### Building the APK yourself
Prerequisites: Node 18+, the Android SDK (installed by Android Studio), and **JDK 17 or 21**. Android Studio's bundled JDK 25 is too new for Capacitor 6's Gradle, so set `JAVA_HOME` to a 17 or 21 JDK before building.

```bash
npm install
npx cap add android      # first time only
npx cap sync android
cd android && ./gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```

Or run `npx cap open android` and use **Build → Build APK(s)**.

## Updating without losing data

- **APK:** keep `appId` (`com.toby.mpgtracker`) unchanged and build on the **same computer** as last time, because the debug signing key lives in `~/.android/debug.keystore`. Then install over the top. **Do not uninstall first**: uninstalling wipes the app's storage.
  If Android says the app "conflicts with an existing package", the signing key is different. In the old app, export the CSV first, then uninstall, install the new app, and use **Settings → Import** with that CSV.
- **PWA / Safari:** data belongs to the website address. Opening the app from the same URL keeps it. A new URL starts empty, so back up on the old one and import on the new one.
- v2 reads the same storage key as v1 (`mpg_tracker_entries_v1`) and never rewrites old entries. On first launch it also saves an untouched copy to `mpg_tracker_entries_v1_backup_pre_v2`.
- **Settings → Back up data** saves a `.json` file. **Import** accepts that file or v1/v2 CSV. Import only adds entries at new odometer readings and never overwrites existing ones.

## App icon
The icon is defined by the SVG files in `assets/`. `npm run icons` renders the web icons into `www/` and regenerates the Android launcher icons and splash screen. Run it again after a fresh `npx cap add android`.

## Wallpaper colours (Android)
`plugins/dynamic-color` is a small local Capacitor plugin. It reads Android 12+'s system Material You palette (`system_accent1/2/3`), which Android derives from your wallpaper. The page loads Capacitor's runtime (`www/capacitor.js`, copied from `@capacitor/core`) so it can call that plugin without a build step. Browsers and iOS have no API for wallpaper colours, so there you pick a colour instead.

## How the numbers work
- **Tank MPG** = miles since the previous full fill ÷ gallons added since then. Partial fills count toward the next full fill. The drive-mode tag describes the tank that the full fill ends.
- **Average** = total miles ÷ total gallons, which weights each tank by its fuel. The by-mode bars use the same method per mode.
- **Car Scanner correction:** 1.000 shows Car Scanner's own estimate. Lower values show higher MPG, and higher values show lower MPG, because the correction multiplies the fuel it *estimates*. For each tank where you logged its trip MPG:
  `raw fuel = miles ÷ (scanner MPG × correction in use)`, and the recommended correction is `pump gallons ÷ raw fuel`, pooled over tanks of 4+ gallons that are within 10% of the median.
  Each entry stores the correction that was set when it was logged, so earlier samples stay valid after you change the setting.

## Develop
```bash
npx serve www      # or: python -m http.server -d www
```
