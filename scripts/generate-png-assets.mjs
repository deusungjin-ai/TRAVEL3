import fs from 'fs';
import path from 'path';
import jpeg from 'jpeg-js';
import pkg from 'pngjs';
const { PNG } = pkg;

const sourceJpegPath = path.resolve(process.cwd(), 'src/assets/images/haneulbeot_app_icon_1786404550401.jpg');

// Bilinear pixel resampling helper
function resizeRGBA(srcRaw, targetWidth, targetHeight, scale = 1.0, transparentBg = false) {
  const { width: srcW, height: srcH, data: srcData } = srcRaw;
  const dstPng = new PNG({ width: targetWidth, height: targetHeight });
  const dstData = dstPng.data;

  // Fill dstData with transparent or black initially
  dstData.fill(0);

  const drawWidth = targetWidth * scale;
  const drawHeight = targetHeight * scale;
  const offsetX = (targetWidth - drawWidth) / 2;
  const offsetY = (targetHeight - drawHeight) / 2;

  for (let dy = 0; dy < targetHeight; dy++) {
    for (let dx = 0; dx < targetWidth; dx++) {
      const dstIdx = (dy * targetWidth + dx) * 4;

      // Check if inside scaled bounds
      if (dx < offsetX || dx >= offsetX + drawWidth || dy < offsetY || dy >= offsetY + drawHeight) {
        if (transparentBg) {
          dstData[dstIdx] = 0;
          dstData[dstIdx + 1] = 0;
          dstData[dstIdx + 2] = 0;
          dstData[dstIdx + 3] = 0;
        } else {
          // Fill with navy blue background #0B1220
          dstData[dstIdx] = 11;
          dstData[dstIdx + 1] = 18;
          dstData[dstIdx + 2] = 32;
          dstData[dstIdx + 3] = 255;
        }
        continue;
      }

      // Map (dx, dy) to src coordinates
      const sx = ((dx - offsetX) / drawWidth) * srcW;
      const sy = ((dy - offsetY) / drawHeight) * srcH;

      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const x1 = Math.min(x0 + 1, srcW - 1);
      const y1 = Math.min(y0 + 1, srcH - 1);

      const dxFrac = sx - x0;
      const dyFrac = sy - y0;

      const idx00 = (y0 * srcW + x0) * 4;
      const idx10 = (y0 * srcW + x1) * 4;
      const idx01 = (y1 * srcW + x0) * 4;
      const idx11 = (y1 * srcW + x1) * 4;

      for (let c = 0; c < 4; c++) {
        const top = srcData[idx00 + c] * (1 - dxFrac) + srcData[idx10 + c] * dxFrac;
        const bottom = srcData[idx01 + c] * (1 - dxFrac) + srcData[idx11 + c] * dxFrac;
        dstData[dstIdx + c] = Math.round(top * (1 - dyFrac) + bottom * dyFrac);
      }
    }
  }

  return PNG.sync.write(dstPng);
}

async function processAppIcons() {
  console.log('--- Generating Clean PNG Launcher Icons using jpeg-js & pngjs ---');

  if (!fs.existsSync(sourceJpegPath)) {
    throw new Error(`Source image not found: ${sourceJpegPath}`);
  }

  const jpegBuffer = fs.readFileSync(sourceJpegPath);
  const srcRaw = jpeg.decode(jpegBuffer, { useTolerantUnknown: true });

  const assetsDir = path.resolve(process.cwd(), 'assets');
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }

  // 1. assets/icon.png (1024x1024)
  console.log('Generating assets/icon.png (1024x1024)...');
  const iconPng = resizeRGBA(srcRaw, 1024, 1024, 1.0, false);
  fs.writeFileSync(path.join(assetsDir, 'icon.png'), iconPng);

  // 2. assets/adaptive-icon.png (1024x1024 with scale 0.65)
  console.log('Generating assets/adaptive-icon.png (1024x1024)...');
  const adaptiveIconPng = resizeRGBA(srcRaw, 1024, 1024, 0.65, true);
  fs.writeFileSync(path.join(assetsDir, 'adaptive-icon.png'), adaptiveIconPng);

  // 3. assets/splash.png (1024x1024 with scale 0.75)
  console.log('Generating assets/splash.png (1024x1024)...');
  const splashPng = resizeRGBA(srcRaw, 1024, 1024, 0.75, true);
  fs.writeFileSync(path.join(assetsDir, 'splash.png'), splashPng);

  // 4. Android Mipmap Densities
  const resDir = path.resolve(process.cwd(), 'android/app/src/main/res');
  const densities = [
    { name: 'mipmap-mdpi', iconSize: 48, foreSize: 108 },
    { name: 'mipmap-hdpi', iconSize: 72, foreSize: 162 },
    { name: 'mipmap-xhdpi', iconSize: 96, foreSize: 216 },
    { name: 'mipmap-xxhdpi', iconSize: 144, foreSize: 324 },
    { name: 'mipmap-xxxhdpi', iconSize: 192, foreSize: 432 },
  ];

  for (const den of densities) {
    const dirPath = path.join(resDir, den.name);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    // ic_launcher.png
    const launcherPng = resizeRGBA(srcRaw, den.iconSize, den.iconSize, 1.0, false);
    fs.writeFileSync(path.join(dirPath, 'ic_launcher.png'), launcherPng);

    // ic_launcher_foreground.png
    const forePng = resizeRGBA(srcRaw, den.foreSize, den.foreSize, 0.65, true);
    fs.writeFileSync(path.join(dirPath, 'ic_launcher_foreground.png'), forePng);
  }

  // 5. Android Splash Drawables
  const splashDirs = [
    'drawable',
    'drawable-land-hdpi', 'drawable-land-mdpi', 'drawable-land-xhdpi', 'drawable-land-xxhdpi', 'drawable-land-xxxhdpi',
    'drawable-port-hdpi', 'drawable-port-mdpi', 'drawable-port-xhdpi', 'drawable-port-xxhdpi', 'drawable-port-xxxhdpi',
  ];

  for (const sdir of splashDirs) {
    const dirPath = path.join(resDir, sdir);
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    const sPng = resizeRGBA(srcRaw, 512, 512, 0.75, true);
    fs.writeFileSync(path.join(dirPath, 'splash.png'), sPng);
  }

  console.log('✅ All launcher icons and splash assets successfully generated with valid PNG signature!');
}

processAppIcons().catch((err) => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
