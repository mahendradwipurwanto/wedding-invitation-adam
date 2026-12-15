// Renders the wax-seal "K&A" monogram into the app's icon files:
//   src/app/favicon.ico (16/32/48), src/app/icon.png (512), src/app/apple-icon.png (180)
//   node scripts/make-icons.mjs
import sharp from "sharp";
import { writeFileSync } from "node:fs";

const MONO = "K&A";

/** Wavy "wax" outline around (256,256). */
function sealPath(R, amp, waves, cx = 256, cy = 256) {
  const pts = [];
  for (let i = 0; i <= 360; i++) {
    const t = (i / 360) * Math.PI * 2;
    const r = R + amp * Math.sin(waves * t) + amp * 0.45 * Math.sin(3 * t + 1);
    pts.push(`${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

function svg({ bg, scale = 1, small = false }) {
  const textSize = small ? 210 : 150;
  const text = small ? "K&amp;A" : MONO.replace("&", "&amp;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="wax" cx="38%" cy="32%" r="75%">
      <stop offset="0" stop-color="#f3d9a6"/>
      <stop offset=".45" stop-color="#c99a5b"/>
      <stop offset="1" stop-color="#8a5f2c"/>
    </radialGradient>
    <linearGradient id="navy" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2f43a0"/>
      <stop offset="1" stop-color="#1a235c"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#0b1033" flood-opacity=".45"/>
    </filter>
  </defs>
  ${bg ? `<rect width="512" height="512" fill="url(#navy)"/>
  <path d="M0 0 L512 0 L256 210 Z" fill="#ffffff" opacity=".07"/>` : ""}
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <path d="${sealPath(small ? 240 : 228, small ? 10 : 12, 11)}" fill="url(#wax)" ${bg ? 'filter="url(#shadow)"' : ""}/>
    ${small ? "" : `<circle cx="256" cy="256" r="178" fill="none" stroke="#7a5426" stroke-opacity=".55" stroke-width="7"/>
    <circle cx="256" cy="256" r="166" fill="none" stroke="#fff3da" stroke-opacity=".35" stroke-width="3"/>`}
    <text x="256" y="${small ? 322 : 306}" text-anchor="middle"
      font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="${small ? 700 : 400}"
      font-size="${textSize}" letter-spacing="${small ? -14 : -4}"
      fill="#6b4520" opacity=".55" transform="translate(0 4)">${text}</text>
    <text x="256" y="${small ? 322 : 306}" text-anchor="middle"
      font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-weight="${small ? 700 : 400}"
      font-size="${textSize}" letter-spacing="${small ? -14 : -4}" fill="#fffaf0">${text}</text>
    ${small ? "" : `<path d="M200 362 h112" stroke="#fff3da" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
    <path d="M256 150 c-8-14-30-10-30 6 0 14 30 30 30 30s30-16 30-30c0-16-22-20-30-6z" fill="#fff3da" opacity=".75" transform="translate(0 -6) scale(1) "/>`}
  </g>
</svg>`;
}

const png = (s, size) => sharp(Buffer.from(s)).resize(size, size).png().toBuffer();

// Large icon & Apple touch icon: detailed seal on navy
writeFileSync("src/app/icon.png", await png(svg({ bg: true, scale: 0.84 }), 512));
writeFileSync("src/app/apple-icon.png", await png(svg({ bg: true, scale: 0.84 }), 180));

// favicon.ico — bolder, simpler seal that stays readable at 16–48 px
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(svg({ bg: false, small: true }), s)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + i * 16;
  header.writeUInt8(s, e);
  header.writeUInt8(s, e + 1);
  header.writeUInt16LE(1, e + 4); // planes
  header.writeUInt16LE(32, e + 6); // bpp
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
writeFileSync("src/app/favicon.ico", Buffer.concat([header, ...images]));

// previews for checking by eye (delete afterwards)
writeFileSync("scripts/.icon-preview.png", await png(svg({ bg: true, scale: 0.84 }), 256));
writeFileSync("scripts/.favicon-preview.png", await png(svg({ bg: false, small: true }), 64));
console.log("icons written: src/app/favicon.ico, src/app/icon.png, src/app/apple-icon.png");
