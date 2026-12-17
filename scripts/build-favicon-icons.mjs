import sharp from "sharp";
import { writeFileSync } from "fs";

const MARK_PATH =
  "M0.486486 26.262L0.035102 2.0415C0.0153853 0.983533 0.826009 0.0883758 1.8832 0.0434334C15.0648 -0.516929 24.8108 4.29886 24.8108 17.226V30.286C24.8108 31.3906 25.7062 32.286 26.8108 32.286H51.5676C63.2432 33.29 72 36.804 72 48.852V69.434C70.5405 80.478 65.6498 85.424 52.5405 86H7.78378C2.43243 86 0 80.98 0 75.458V60.9105C0 59.8059 0.89543 58.9105 2 58.9105H21.8378C22.9424 58.9105 23.8378 59.8059 23.8378 60.9105V79.5005C23.8378 80.6051 24.7333 81.5005 25.8378 81.5005H38.9189C45.7297 81.5005 49.6216 80.4965 49.6216 74.4725V59.9065C49.6216 58.8019 48.7262 57.9065 47.6216 57.9065H25.8378C24.7333 57.9065 23.8378 57.0111 23.8378 55.9065V44.8398C23.8378 43.5537 22.6383 42.607 21.3616 42.7615C10.2688 44.1036 0.939608 37.0161 0.486486 26.262Z";

const markSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 86" width="72" height="86">
  <defs>
    <linearGradient id="g" x1="36" y1="0" x2="7.54" y2="42.35" gradientUnits="userSpaceOnUse">
      <stop stop-color="#9566EA"/>
      <stop offset="1" stop-color="#6337C2"/>
    </linearGradient>
  </defs>
  <path fill="url(#g)" d="${MARK_PATH}"/>
</svg>`);

/** Transparent favicon PNGs — mark only, centered, ~22% padding */
async function makeTransparentIcon(size, padRatio = 0.22) {
  const inner = Math.round(size * (1 - padRatio * 2));
  const scale = Math.min(inner / 72, inner / 86);
  const mw = Math.round(72 * scale);
  const mh = Math.round(86 * scale);
  const mark = await sharp(markSvg).resize(mw, mh).png().toBuffer();
  const left = Math.round((size - mw) / 2);
  const top = Math.round((size - mh) / 2);

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: mark, left, top }])
    .png()
    .toFile(`public/favicon-${size === 16 ? "16" : size === 32 ? "32" : size}.png`);

  return { mw, mh, left, top, scale };
}

// Browser favicons: fully transparent
await makeTransparentIcon(16);
await makeTransparentIcon(32);

// Apple touch: iOS paints black behind alpha — use soft light plate matching OG
{
  const size = 180;
  const padRatio = 0.22;
  const inner = Math.round(size * (1 - padRatio * 2));
  const scale = Math.min(inner / 72, inner / 86);
  const mw = Math.round(72 * scale);
  const mh = Math.round(86 * scale);
  const mark = await sharp(markSvg).resize(mw, mh).png().toBuffer();
  const left = Math.round((size - mw) / 2);
  const top = Math.round((size - mh) / 2);
  await sharp({
    create: {
      width: size,
      height: size,
      channels: 3,
      background: { r: 250, g: 250, b: 252 },
    },
  })
    .composite([{ input: mark, left, top }])
    .png()
    .toFile("public/apple-touch-icon.png");
}

// Transparent SVG favicon (no background rect)
const size = 64;
const padRatio = 0.22;
const inner = size * (1 - padRatio * 2);
const scale = Math.min(inner / 72, inner / 86);
const mw = 72 * scale;
const mh = 86 * scale;
const left = (size - mw) / 2;
const top = (size - mh) / 2;

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Bndlabs">
  <g transform="translate(${left.toFixed(2)} ${top.toFixed(2)}) scale(${scale.toFixed(4)})">
    <path
      fill="url(#bndFavGrad)"
      d="${MARK_PATH}"
    />
  </g>
  <defs>
    <linearGradient id="bndFavGrad" x1="36" y1="0" x2="7.54" y2="42.35" gradientUnits="userSpaceOnUse">
      <stop stop-color="#9566EA"/>
      <stop offset="1" stop-color="#6337C2"/>
    </linearGradient>
  </defs>
</svg>
`;

writeFileSync("public/favicon.svg", faviconSvg);
writeFileSync(
  "public/brand-icon.svg",
  faviconSvg.replace(/bndFavGrad/g, "bndBrandGrad")
);

console.log("transparent favicon set written", { scale: scale.toFixed(4), left: left.toFixed(2), top: top.toFixed(2) });
