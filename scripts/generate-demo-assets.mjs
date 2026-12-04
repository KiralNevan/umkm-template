import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

import sharp from "sharp";

const cocoa = "#4A2C1D";
const cream = "#FBF5EA";
const clay = "#9E3B2E";
const sand = "#F3E7D3";

const logo = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="${cream}"/>
  <path fill-rule="evenodd" d="M136 380V240a120 120 0 0 1 240 0v140h-64V240a56 56 0 0 0-112 0v140z" fill="${cocoa}"/>
  <rect x="176" y="400" width="160" height="20" rx="10" fill="${clay}"/>
</svg>`;

const openGraph = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${cream}"/>
  <rect y="500" width="1200" height="130" fill="${sand}"/>
  <circle cx="880" cy="315" r="230" fill="${cocoa}"/>
  <circle cx="880" cy="315" r="130" fill="${cream}"/>
  <rect x="120" y="250" width="360" height="24" rx="12" fill="${clay}"/>
  <rect x="120" y="310" width="260" height="16" rx="8" fill="${cocoa}" opacity="0.35"/>
  <circle cx="180" cy="430" r="44" fill="${clay}"/>
</svg>`;

const heroOne = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <rect width="1200" height="1200" fill="${sand}"/>
  <circle cx="600" cy="520" r="280" fill="${cocoa}"/>
  <circle cx="600" cy="520" r="160" fill="${cream}"/>
  <rect x="420" y="780" width="360" height="24" rx="12" fill="${clay}"/>
</svg>`;

const heroTwo = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <rect width="1200" height="1200" fill="${sand}"/>
  <rect x="300" y="300" width="600" height="600" rx="40" fill="${cream}"/>
  <rect x="300" y="300" width="600" height="150" rx="40" fill="${cocoa}"/>
  <rect x="540" y="300" width="120" height="600" fill="${clay}"/>
  <circle cx="600" cy="600" r="70" fill="${cream}"/>
  <circle cx="600" cy="600" r="38" fill="${cocoa}"/>
</svg>`;

const heroThree = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <rect width="1200" height="1200" fill="${sand}"/>
  <circle cx="600" cy="620" r="330" fill="${cocoa}"/>
  <path d="M270 620a330 330 0 0 1 660 0" fill="none" stroke="${cream}" stroke-width="48"/>
  <circle cx="600" cy="470" r="90" fill="${cream}"/>
  <rect x="360" y="790" width="480" height="24" rx="12" fill="${clay}"/>
</svg>`;

const assets = [
  { file: "logo.webp", width: 512, height: 512, svg: logo },
  { file: "og.webp", width: 1200, height: 630, svg: openGraph },
  { file: "hero/hero-1.webp", width: 1200, height: 1200, svg: heroOne },
  { file: "hero/hero-2.webp", width: 1200, height: 1200, svg: heroTwo },
  { file: "hero/hero-3.webp", width: 1200, height: 1200, svg: heroThree },
];

const outputDir = path.join(process.cwd(), "public", "brand");

await mkdir(path.join(outputDir, "hero"), { recursive: true });

for (const asset of assets) {
  const target = path.join(outputDir, asset.file);
  await sharp(Buffer.from(asset.svg))
    .resize(asset.width, asset.height)
    .webp({ quality: 82 })
    .toFile(target);

  const { size } = await stat(target);
  console.log(
    `${asset.file}: ${asset.width}x${asset.height}, ${Math.round(size / 1024)} KB`,
  );
}

console.log(`Aset demo dibuat di ${path.relative(process.cwd(), outputDir)}.`);
