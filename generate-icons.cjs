const sharp = require('sharp');
const path = require('path');

const source = 'public/icon/image.png';
const root = 'android/app/src/main/res';
const densities = {
  mdpi: { icon: 48, adaptive: 108 },
  hdpi: { icon: 72, adaptive: 162 },
  xhdpi: { icon: 96, adaptive: 216 },
  xxhdpi: { icon: 144, adaptive: 324 },
  xxxhdpi: { icon: 192, adaptive: 432 }
};

async function generate() {
  for (const [density, sizes] of Object.entries(densities)) {
    const folder = path.join(root, `mipmap-${density}`);

    await sharp(source).resize(sizes.icon, sizes.icon)
      .png().toFile(path.join(folder, 'ic_launcher.png'));

    await sharp(source).resize(sizes.icon, sizes.icon)
      .png().toFile(path.join(folder, 'ic_launcher_round.png'));

    const foreground = await sharp(source)
      .resize(Math.round(sizes.adaptive * 0.66), Math.round(sizes.adaptive * 0.66))
      .png().toBuffer();

    await sharp({
      create: {
        width: sizes.adaptive,
        height: sizes.adaptive,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    }).composite([{ input: foreground, gravity: 'centre' }])
      .png().toFile(path.join(folder, 'ic_launcher_foreground.png'));
  }
  console.log('Android launcher icons generated.');
}

generate().catch(console.error);
