// Renders assets/*.svg into the web icons (www/) and the PNG inputs @capacitor/assets uses for Android.
// Run: npm run icons
import sharp from 'sharp';
const png = (svg, size, out) => sharp(`assets/${svg}.svg`, { density: 300 }).resize(size, size).png().toFile(out);

await Promise.all([
  png('icon-only', 1024, 'assets/icon-only.png'),
  png('icon-foreground', 1024, 'assets/icon-foreground.png'),
  png('icon-background', 1024, 'assets/icon-background.png'),
  png('icon-only', 192, 'www/icon-192.png'),
  png('icon-only', 512, 'www/icon-512.png'),
  png('icon-maskable', 512, 'www/icon-maskable-512.png'),
  png('icon-only', 180, 'www/apple-touch-icon.png'),
]);
// Splash: glyph centred on the dark end of the gradient.
const glyph = await sharp('assets/icon-foreground.svg', { density: 300 }).resize(900, 900).png().toBuffer();
for (const name of ['splash', 'splash-dark']) {
  await sharp({ create: { width: 2732, height: 2732, channels: 4, background: '#0a3b31' } })
    .composite([{ input: glyph, gravity: 'center' }]).png().toFile(`assets/${name}.png`);
}
console.log('icons rendered');
