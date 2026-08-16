const fs = require('fs');
const path = require('path');
const { PNG } = require('pngjs');

const inputDir = path.join(__dirname, 'ezgif-split');
const outputDir = path.join(__dirname, 'ezgif-cutouts');

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

function processFrame(png) {
  const { width, height, data: pixels } = png;
  const mask = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = pixels[idx];
      const g = pixels[idx + 1];
      const b = pixels[idx + 2];

      // 1. Lower Body & Navy T-Shirt (y >= 230)
      if (y >= 230) {
        if (x >= 175 && x <= 725) {
          mask[y * width + x] = 1.0;
        } else {
          mask[y * width + x] = 0.0;
        }
        continue;
      }

      // 2. Upper Area (y < 230): Head vs Blue Spotlight Background
      // Definite outer margins
      if (x < 330 || x > 560) {
        mask[y * width + x] = 0.0;
        continue;
      }

      // Blue spotlight background on left of head (x: 330 to 385)
      if (x < 385) {
        const isBlueBg = (b > 30 && (b - r) > 15) || (r < 8 && g < 15 && b < 30);
        if (isBlueBg) {
          mask[y * width + x] = 0.0;
          continue;
        }
      }

      // Blue spotlight background on right of head (x: 520 to 560)
      if (x > 520) {
        const isBlueBg = (b > 35 && (b - r) > 18) || (r < 18 && g < 30 && b < 65);
        if (isBlueBg) {
          mask[y * width + x] = 0.0;
          continue;
        }
      }

      // Center Head Area (x: 385 to 520, y: 0 to 230)
      mask[y * width + x] = 1.0;
    }
  }

  // 3x3 Soft Edge Smoothing Filter
  const smoothed = new Uint8ClampedArray(width * height);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          sum += mask[(y + dy) * width + (x + dx)];
        }
      }
      smoothed[y * width + x] = Math.round((sum / 9.0) * 255);
    }
  }

  return smoothed;
}

const files = fs.readdirSync(inputDir).filter(f => f.endsWith('.png'));
console.log(`Processing ${files.length} frames for perfect matte...`);

files.forEach((file) => {
  const inputPath = path.join(inputDir, file);
  const outputPath = path.join(outputDir, file);

  const data = fs.readFileSync(inputPath);
  const png = PNG.sync.read(data);
  const { width, height, data: pixels } = png;

  const alpha = processFrame(png);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      pixels[idx + 3] = alpha[y * width + x];
    }
  }

  const outBuffer = PNG.sync.write(png);
  fs.writeFileSync(outputPath, outBuffer);
});

console.log('Done! All 75 cutouts are now generated.');
