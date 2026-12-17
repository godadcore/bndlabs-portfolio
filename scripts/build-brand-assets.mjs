import sharp from "sharp";
import { readFileSync } from "fs";

/**
 * Light editorial OG — Pinterest studio / minimal portfolio direction.
 * Cool white field, oversized serif name, hairline frame, soft portrait.
 * No social handle on the image.
 */
const W = 1200;
const H = 630;
const portraitSrc = "public/og-portrait-source.png";
const portraitSize = 400;
const radius = 28;

const roundedMask = Buffer.from(
  `<svg width="${portraitSize}" height="${portraitSize}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${portraitSize}" height="${portraitSize}" rx="${radius}" ry="${radius}" fill="#fff"/>
  </svg>`
);

const portrait = await sharp(portraitSrc)
  .resize(portraitSize, portraitSize, { fit: "cover", position: "centre" })
  .composite([{ input: roundedMask, blend: "dest-in" }])
  .png()
  .toBuffer();

const matte = await sharp(
  Buffer.from(
    `<svg width="${portraitSize + 20}" height="${portraitSize + 20}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${portraitSize + 20}" height="${portraitSize + 20}" rx="${radius + 6}" ry="${radius + 6}" fill="#ffffff" stroke="#E6E2EC" stroke-width="1"/>
    </svg>`
  )
)
  .png()
  .toBuffer();

const mark = await sharp(readFileSync("public/favicon.svg")).resize(52, 52).png().toBuffer();

const svgText = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="50%" stop-color="#FBFAFD"/>
      <stop offset="100%" stop-color="#F3F0FA"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9566EA"/>
      <stop offset="100%" stop-color="#6337C2"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#paper)"/>
  <circle cx="1120" cy="40" r="260" fill="#EAE4F8" opacity="0.7"/>
  <circle cx="40" cy="600" r="180" fill="#E8EEF6" opacity="0.45"/>

  <rect x="40" y="40" width="${W - 80}" height="${H - 80}" fill="none" stroke="#E2DEE8" stroke-width="1"/>

  <text x="80" y="150" fill="#6E6780" font-family="Arial, Helvetica, sans-serif" font-size="14" letter-spacing="6" font-weight="600">BNDLABS</text>
  <rect x="80" y="170" width="48" height="2.5" fill="url(#accent)" rx="1.25"/>

  <text x="80" y="268" fill="#121018" font-family="Georgia, 'Times New Roman', serif" font-size="68">Bodunde</text>
  <text x="80" y="346" fill="#121018" font-family="Georgia, 'Times New Roman', serif" font-size="68">Emmanuel</text>

  <text x="80" y="414" fill="#2F2A3A" font-family="Arial, Helvetica, sans-serif" font-size="23">Product Designer &#38; Software Engineer</text>
  <text x="80" y="458" fill="#817A90" font-family="Arial, Helvetica, sans-serif" font-size="17">UI/UX · Full-Stack · Ikorodu, Lagos · Nigeria</text>

  <text x="80" y="554" fill="#A39CB0" font-family="Arial, Helvetica, sans-serif" font-size="15">www.bndlabs.tech</text>
</svg>`);

const portraitLeft = W - 80 - portraitSize;
const portraitTop = Math.round((H - portraitSize) / 2);
const matteLeft = portraitLeft - 10;
const matteTop = portraitTop - 10;

await sharp(svgText)
  .composite([
    { input: matte, left: matteLeft, top: matteTop },
    { input: portrait, left: portraitLeft, top: portraitTop },
    { input: mark, left: 80, top: 78 },
  ])
  .png()
  .toFile("public/og-image.png");

await sharp("public/og-image.png").webp({ quality: 92 }).toFile("public/og-image.webp");

const meta = await sharp("public/og-image.png").metadata();
console.log("light editorial OG written", meta.width, "x", meta.height);
