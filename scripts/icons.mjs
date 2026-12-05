// Builds every icon from one glyph definition.
//   npm run icons
// - assets/*.svg + *.png      sources (PNG inputs for @capacitor/assets: legacy launcher icons + splash)
// - www/ icons                PWA / iPhone home screen
// - android/ adaptive icon    vector foreground + monochrome layer, so Android 13+ "Themed icons" recolours it
//   from the wallpaper (Material You). android/ is generated, so re-run this after `npx cap add android`.
import sharp from 'sharp';
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

// Palette: M3 tonal pair (primary container / on-primary container) from the app's default mint seed.
const BG = '#cdeee0', FG = '#00513f', DARK_BG = '#0f2a23', DARK_FG = '#9fe3c8';

// Glyph in a 1024 box: a 270° gauge with a needle. Visual centre ≈ (512, 503).
const ARC = 'M335.2 716.8 A250 250 0 1 1 688.8 716.8';
const NEEDLE = 'M512 540 L636 416';
const HUB = 'M460 540 a52 52 0 1 0 104 0 a52 52 0 1 0 -104 0 Z';
const glyphSvg = (color, scale) => `<g transform="translate(512 512) scale(${scale}) translate(-512 -503)" fill="none" stroke="${color}" stroke-linecap="round">
  <path d="${ARC}" stroke-width="66"/><path d="${NEEDLE}" stroke-width="58"/><path d="${HUB}" fill="${color}" stroke="none"/></g>`;
const svg = (body, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${bg ? `<rect width="1024" height="1024" fill="${bg}"/>` : ''}${body}</svg>`;

const files = {
  'icon-only': svg(glyphSvg(FG, 1.05), BG),          // full-bleed: iOS / legacy launchers round it themselves
  'icon-maskable': svg(glyphSvg(FG, .8), BG),        // PWA maskable: glyph inside the 80% safe circle
  'icon-foreground': svg(glyphSvg(FG, 1.2)),         // @capacitor/assets insets this by 16.7%
  'icon-background': svg('', BG),
};
for (const [name, text] of Object.entries(files)) writeFileSync(`assets/${name}.svg`, text);

const png = (name, size, out) => sharp(Buffer.from(files[name]), { density: 300 }).resize(size, size).png().toFile(out);
await Promise.all([
  ...Object.keys(files).map(n => png(n, 1024, `assets/${n}.png`)),
  png('icon-only', 192, 'www/icon-192.png'),
  png('icon-only', 512, 'www/icon-512.png'),
  png('icon-maskable', 512, 'www/icon-maskable-512.png'),
  png('icon-only', 180, 'www/apple-touch-icon.png'),
]);
for (const [name, bg, fg] of [['splash', BG, FG], ['splash-dark', DARK_BG, DARK_FG]]) {
  const glyph = await sharp(Buffer.from(svg(glyphSvg(fg, 1))), { density: 300 }).resize(700, 700).png().toBuffer();
  await sharp({ create: { width: 2732, height: 2732, channels: 4, background: bg } })
    .composite([{ input: glyph, gravity: 'center' }]).png().toFile(`assets/${name}.png`);
}
console.log('web icons + asset PNGs rendered');

if (existsSync('android/app/src/main/res')) {
  execSync(`npx @capacitor/assets generate --android --assetPath assets --iconBackgroundColor "${BG}" --splashBackgroundColor "${BG}" --splashBackgroundColorDark "${DARK_BG}"`, { stdio: 'ignore' });

  // Replace the generated adaptive icon with vector layers + a monochrome layer for themed icons.
  const res = 'android/app/src/main/res';
  const vec = (inner) => `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp" android:viewportWidth="1024" android:viewportHeight="1024">
${inner}
</vector>
`;
  // 0.6 keeps the glyph well inside the 66dp safe zone, the size Android uses for themed icons.
  const glyphVec = (color) => `    <group android:pivotX="512" android:pivotY="503" android:scaleX="0.6" android:scaleY="0.6" android:translateY="9">
        <path android:pathData="${ARC}" android:strokeColor="${color}" android:strokeWidth="66" android:strokeLineCap="round"/>
        <path android:pathData="${NEEDLE}" android:strokeColor="${color}" android:strokeWidth="58" android:strokeLineCap="round"/>
        <path android:pathData="${HUB}" android:fillColor="${color}"/>
    </group>`;
  mkdirSync(`${res}/drawable`, { recursive: true });
  writeFileSync(`${res}/drawable/ic_launcher_m3_background.xml`, vec(`    <path android:pathData="M0 0h1024v1024H0z" android:fillColor="${BG}"/>`));
  writeFileSync(`${res}/drawable/ic_launcher_m3_foreground.xml`, vec(glyphVec(FG)));
  writeFileSync(`${res}/drawable/ic_launcher_m3_monochrome.xml`, vec(glyphVec('#FFFFFFFF')));
  const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_m3_background" />
    <foreground android:drawable="@drawable/ic_launcher_m3_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_m3_monochrome" />
</adaptive-icon>
`;
  for (const f of ['ic_launcher.xml', 'ic_launcher_round.xml']) writeFileSync(`${res}/mipmap-anydpi-v26/${f}`, adaptive);
  console.log('android launcher icons + themed (monochrome) layer written');
}
