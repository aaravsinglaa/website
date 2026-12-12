// One-off generator for the static OG image and PNG favicons.
// Run with: node scripts/make-images.mjs   (outputs into public/)
// Text renders with whatever serif fontconfig finds (Source Serif 4 if installed, else Georgia).
import sharp from "sharp";

const bg = "#F6F1E7", grid = "#E6DFD1", ink = "#1A1714", muted = "#6B6258", red = "#9E1B1B";

function gridLines(w, h, cell) {
  let s = "";
  for (let x = 0; x <= w; x += cell) s += `<rect x="${x}" y="0" width="1" height="${h}" fill="${grid}"/>`;
  for (let y = 0; y <= h; y += cell) s += `<rect x="0" y="${y}" width="${w}" height="1" fill="${grid}"/>`;
  return s;
}

const serif = "'Source Serif 4', 'Iowan Old Style', Georgia, serif";

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="${bg}"/>
  ${gridLines(1200, 630, 24)}
  <text x="96" y="318" font-family="${serif}" font-size="104" font-weight="600" fill="${ink}">Aarav Singla</text>
  <rect x="96" y="348" width="676" height="3" fill="${red}"/>
  <text x="96" y="414" font-family="${serif}" font-size="36" fill="${muted}">Computer Engineering at McMaster. Co-founder of Ordinum.</text>
</svg>`;

const icon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="${bg}"/>
  <text x="16" y="25" text-anchor="middle" font-family="${serif}" font-size="25" font-weight="600" fill="${ink}">A</text>
</svg>`;

await sharp(Buffer.from(og)).png().toFile("public/og.png");
await sharp(Buffer.from(icon(32))).png().toFile("public/favicon-32.png");
await sharp(Buffer.from(icon(180))).png().toFile("public/apple-touch-icon.png");
console.log("wrote public/og.png, public/favicon-32.png, public/apple-touch-icon.png");
