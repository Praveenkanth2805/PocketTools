const sharp = require('sharp');
const path = require('path');

const source = 'public/icon/image.png';
const root = 'android/app/src/main/res';
const white = { r: 255, g: 255, b: 255, alpha: 1 };
const densities = {
  mdpi: { icon: 48, adaptive: 108 },
  hdpi: { icon: 72, adaptive: 162 },
  xhdpi: { icon: 96, adaptive: 216 },
  xxhdpi: { icon: 144, adaptive: 324 },
  xxxhdpi: { icon: 192, adaptive: 432 }
};

async function createTrimmedSquare(sourcePath) {
  const { data, info } = await sharp(sourcePath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let minX = info.width;
  let maxX = 0;
  let minY = info.height;
  let maxY = 0;

  for (let y = 0; y < info.height; y += 1) {
    for (let x = 0; x < info.width; x += 1) {
      const i = (y * info.width + x) * info.channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      if (a > 10 && (r < 245 || g < 245 || b < 245)) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return sharp(sourcePath).png().toBuffer();
  }

  const width = maxX - minX + 1;
  const height = maxY - minY + 1;
  const size = Math.max(width, height);

  const trimmed = await sharp(sourcePath)
    .extract({ left: minX, top: minY, width, height })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: white
    }
  })
    .composite([{ input: trimmed, gravity: 'centre' }])
    .png()
    .toBuffer();
}

async function generate() {
  const trimmedSquare = await createTrimmedSquare(source);

  for (const [density, sizes] of Object.entries(densities)) {
    const folder = path.join(root, `mipmap-${density}`);
    const legacyContentSize = Math.round(sizes.icon * 0.88);
    const legacyIcon = await sharp(trimmedSquare)
      .resize(legacyContentSize, legacyContentSize)
      .png()
      .toBuffer();

    const launcherBuffer = await sharp({
      create: {
        width: sizes.icon,
        height: sizes.icon,
        channels: 4,
        background: white
      }
    })
      .composite([{ input: legacyIcon, gravity: 'centre' }])
      .png()
      .toBuffer();

    await sharp(launcherBuffer)
      .toFile(path.join(folder, 'ic_launcher.png'));

    const roundMask = Buffer.from(
      `<svg width="${sizes.icon}" height="${sizes.icon}"><circle cx="${sizes.icon / 2}" cy="${sizes.icon / 2}" r="${sizes.icon / 2}" fill="white"/></svg>`
    );

    await sharp(launcherBuffer)
      .composite([{ input: roundMask, blend: 'dest-in' }])
      .png()
      .toFile(path.join(folder, 'ic_launcher_round.png'));

    const foregroundSize = Math.round(sizes.adaptive * 0.66);
    const foreground = await sharp(trimmedSquare)
      .resize(foregroundSize, foregroundSize)
      .png()
      .toBuffer();

    await sharp({
      create: {
        width: sizes.adaptive,
        height: sizes.adaptive,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 }
      }
    })
      .composite([{ input: foreground, gravity: 'centre' }])
      .png()
      .toFile(path.join(folder, 'ic_launcher_foreground.png'));
  }

  console.log('Android launcher icons generated.');
}

generate().catch((error) => {
  console.error(error);
  process.exit(1);
});
