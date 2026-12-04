# MPG Tracker

Offline phone app for real-world MPG. Log odometer and gallons at each fill-up to get per-tank and lifetime MPG, tagged by how you drove (Eco / Normal / Sport). Includes trend and by-mode charts, Material You themes, and a Car Scanner fuel-correction calculator.

The whole app is `www/index.html`: plain HTML/CSS/JS with no build step. Data stays on the phone in `localStorage`.

## Install

### iPhone (Safari)
1. Push to GitHub. The included workflow publishes `www/` to GitHub Pages
   (one time: repo **Settings → Pages → Source: GitHub Actions**).
2. In Safari, open `https://tdyliu.github.io/mpg-tracker/`, then tap **Share → Add to Home Screen**.

### Android (APK)
Prerequisites: Node 18+ and Android Studio (provides the SDK and JDK).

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

## How the numbers work
- **Tank MPG** = miles since the previous entry ÷ gallons at this fill. The drive-mode tag describes the tank that this fill ends.
- **Average** = total miles ÷ total gallons, which weights each tank by its fuel. The by-mode bars use the same method per mode.
- **Car Scanner correction:** Car Scanner's correction multiplies the fuel it *estimates*. For each tank where you logged its trip MPG:
  `raw fuel = miles ÷ (scanner MPG × correction in use)`, and the recommended correction is `pump gallons ÷ raw fuel`, pooled over all tanks.
  Each entry stores the correction that was set when it was logged, so earlier samples stay valid after you change the setting.

## Develop
```bash
npx serve www      # or: python -m http.server -d www
```
