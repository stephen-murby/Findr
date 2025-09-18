const { existsSync, mkdirSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { PNG } = require('pngjs');

const icons = [
  { filename: 'icon-192.png', size: 192 },
  { filename: 'icon-512.png', size: 512 },
  { filename: 'maskable-icon.png', size: 512, maskable: true },
  { filename: 'apple-touch-icon.png', size: 180 },
];

const iconsDir = join(process.cwd(), 'public', 'icons');

if (!existsSync(iconsDir)) {
  mkdirSync(iconsDir, { recursive: true });
}

function lerp(start, end, t) {
  return Math.round(start + (end - start) * t);
}

function setPixel(png, x, y, color) {
  if (x < 0 || y < 0 || x >= png.width || y >= png.height) {
    return;
  }

  const idx = (png.width * y + x) << 2;
  png.data[idx] = color.r;
  png.data[idx + 1] = color.g;
  png.data[idx + 2] = color.b;
  png.data[idx + 3] = color.a ?? 255;
}

function drawRect(png, x, y, width, height, color) {
  const xEnd = x + width;
  const yEnd = y + height;

  for (let yy = y; yy < yEnd; yy += 1) {
    for (let xx = x; xx < xEnd; xx += 1) {
      setPixel(png, xx, yy, color);
    }
  }
}

function drawGlyph(png) {
  const margin = Math.round(png.width * 0.18);
  const stemWidth = Math.max(1, Math.round(png.width * 0.16));
  const barHeight = Math.max(1, Math.round(png.height * 0.14));
  const midOffset = Math.round(png.height * 0.26);
  const glyphColor = { r: 250, g: 204, b: 21, a: 255 };
  const shadowColor = { r: 217, g: 119, b: 6, a: 220 };

  // subtle drop shadow for depth
  drawRect(
    png,
    margin + Math.round(stemWidth * 0.2),
    margin + Math.round(stemWidth * 0.2),
    stemWidth,
    png.height - margin * 2,
    shadowColor,
  );
  drawRect(
    png,
    margin + Math.round(stemWidth * 0.2),
    margin + Math.round(stemWidth * 0.2),
    Math.round(png.width * 0.55),
    barHeight,
    shadowColor,
  );
  drawRect(
    png,
    margin + Math.round(stemWidth * 0.2),
    margin + midOffset + Math.round(stemWidth * 0.2),
    Math.round(png.width * 0.45),
    barHeight,
    shadowColor,
  );

  drawRect(png, margin, margin, stemWidth, png.height - margin * 2, glyphColor);
  drawRect(png, margin, margin, Math.round(png.width * 0.6), barHeight, glyphColor);
  drawRect(png, margin, margin + midOffset, Math.round(png.width * 0.5), barHeight, glyphColor);
}

function generateIcon({ filename, size, maskable }) {
  const png = new PNG({ width: size, height: size });

  for (let y = 0; y < size; y += 1) {
    const t = size === 1 ? 0 : y / (size - 1);
    const top = maskable ? { r: 37, g: 99, b: 235 } : { r: 15, g: 23, b: 42 };
    const bottom = maskable ? { r: 96, g: 165, b: 250 } : { r: 37, g: 99, b: 235 };

    const rowColor = {
      r: lerp(top.r, bottom.r, t),
      g: lerp(top.g, bottom.g, t),
      b: lerp(top.b, bottom.b, t),
      a: 255,
    };

    for (let x = 0; x < size; x += 1) {
      // add a subtle radial highlight for non-maskable icons
      let color = rowColor;
      if (!maskable) {
        const centerX = size / 2;
        const centerY = size / 2;
        const dx = x - centerX;
        const dy = y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = Math.sqrt(2) * (size / 2);
        const intensity = 1 - Math.min(distance / maxDistance, 1);
        color = {
          r: lerp(rowColor.r, 58, intensity * 0.25),
          g: lerp(rowColor.g, 91, intensity * 0.25),
          b: lerp(rowColor.b, 135, intensity * 0.25),
          a: 255,
        };
      }

      setPixel(png, x, y, color);
    }
  }

  drawGlyph(png);

  const buffer = PNG.sync.write(png);
  writeFileSync(join(iconsDir, filename), buffer);
}

for (const icon of icons) {
  generateIcon(icon);
}

console.log('Generated PWA icons to', iconsDir);
