// One-off: turn the supplied brand logos (dark art on a light gradient)
// into clean, transparent, compressed PNGs for the site.
// Run: node scripts/process-logo.mjs
import sharp from "sharp";
import path from "node:path";

const root = process.cwd();

// Single brand colour we recolour the line-art to (avoids edge halos).
const SLATE = { r: 0x2c, g: 0x3b, b: 0x49 };

// Luminance ramp: pixels lighter than LUM_BG become fully transparent,
// darker than LUM_FG fully opaque, with a smooth edge in between.
const LUM_BG = 205;
const LUM_FG = 140;

async function processLogo(srcRel, outRel, targetWidth) {
  const src = path.join(root, srcRel);
  const out = path.join(root, outRel);

  // Downscale first (this is most of the compression), keep alpha channel.
  const base = sharp(src).resize({ width: 1200, withoutEnlargement: true }).ensureAlpha();
  const { data, info } = await base.raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const outBuf = Buffer.alloc(width * height * 4);
  for (let i = 0, o = 0; i < data.length; i += channels, o += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    let alpha;
    if (lum >= LUM_BG) alpha = 0;
    else if (lum <= LUM_FG) alpha = 255;
    else alpha = Math.round(((LUM_BG - lum) / (LUM_BG - LUM_FG)) * 255);
    outBuf[o] = SLATE.r;
    outBuf[o + 1] = SLATE.g;
    outBuf[o + 2] = SLATE.b;
    outBuf[o + 3] = alpha;
  }

  const info2 = await sharp(outBuf, { raw: { width, height, channels: 4 } })
    .png()
    .trim({ threshold: 8 }) // crop fully-transparent margins
    .resize({ width: targetWidth, withoutEnlargement: true })
    .png({ palette: true, quality: 90, compressionLevel: 9, effort: 10 })
    .toFile(out);

  console.log(`✅ ${outRel} — ${info2.width}×${info2.height}, ${(info2.size / 1024).toFixed(1)} KB`);
}

await processLogo("assets/main-logo.png", "public/logo-mark.png", 320);
await processLogo("assets/main-logo-with-text.png", "public/logo-full.png", 640);
