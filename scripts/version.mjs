// Stamps android/app/build.gradle with the version from package.json, so each APK reports its real version
// (Obtainium and Android's installer compare these). versionCode = major*10000 + minor*100 + patch.
import { readFileSync, writeFileSync } from 'node:fs';
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
const [ma, mi, pa] = version.split('.').map(Number);
const code = ma * 10000 + mi * 100 + pa;
const f = 'android/app/build.gradle';
const out = readFileSync(f, 'utf8')
  .replace(/versionCode \d+/, `versionCode ${code}`)
  .replace(/versionName "[^"]*"/, `versionName "${version}"`);
writeFileSync(f, out);
console.log(`android version ${version} (${code})`);
