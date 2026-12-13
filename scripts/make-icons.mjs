// Generates the favicon set from pixel grids (the pier cat's head on a night-blue tile, with and without a Santa hat).
//   node scripts/make-icons.mjs
// Writes public/favicon.svg, public/favicon-32.png, public/apple-touch-icon.png,
// and the December pair public/favicon-christmas.svg and public/favicon-christmas-32.png.
// To use your own Pixquare icon instead, export PNGs over these files and skip this.

import fs from "node:fs";
import zlib from "node:zlib";

// The colors match the cat on the pier (sittingCat and santaHat in src/scripts).
const PALETTE = {
  X: "#483048", // outline
  W: "#fff4d7", // fur
  O: "#ffae51", // ginger patches
  E: "#211d36", // eyes and hat outline
  N: "#d37463", // nose
  C: "#b83641", // collar
  T: "#ffda5b", // tag
  A: "#702541", // hat edge
  R: "#e94340", // hat
  H: "#ff815d", // hat highlight
  D: "#b62943", // hat shade
  F: "#fff6cf", // fur trim
  B: "#c4dded", // fur trim shade
  I: "#1b2247", // night tile
};
// Her head, pixel for pixel as she sits on the pier.
const HEAD = [
  ".XX.......XX.",
  ".XWX.....XWX.",
  ".XOWXXXXWWOX.",
  ".XWWWWWWWOOX.",
  "XOOOWWWWWWOOX",
  "XOWEWOWWEWWWX",
  "XWWEWOWWEWWWX",
  "XWWWWWNWWWWWX",
  ".XOWWWWWWOWX.",
  "..XCCCCCCCX..",
  "..XXXXXXXXX..",
];
// The same head in the Santa hat she wears there in December.
const SANTA_HEAD = [
  ".......AAAA....",
  ".....AARHRRA...",
  "....ARHRRDDDA..",
  "...ARHRRDDADDA.",
  "..ARHRRDDDAAFA.",
  "..ARRRDDDDAFFFA",
  ".EFFFFFFFFFEBE.",
  ".EFFFFFFFFFE...",
  ".XEBBBBBBBEX...",
  ".XWWWWWWWOOX...",
  "XOOOWWWWWWOOX..",
  "XOWEWOWWEWWWX..",
  "XWWEWOWWEWWWX..",
  "XWWWWWNWWWWWX..",
  ".XOWWWWWWOWX...",
  "..XCCCCCCCX....",
  "..XXXXXXXXX....",
];

// Set a drawing on a square night-blue tile with clipped corners, so the pale
// cat keeps an edge on light and dark browser tabs alike.
function tile(art, size, ox, oy) {
  const rows = Array.from({ length: size }, () => Array(size).fill("I"));
  for (const [x, y] of [[0, 0], [size - 1, 0], [0, size - 1], [size - 1, size - 1]]) rows[y][x] = ".";
  art.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ".") rows[y + oy][x + ox] = ch; }));
  return rows.map((row) => row.join(""));
}
const CAT = tile(HEAD, 15, 1, 2);
const SANTA = tile(SANTA_HEAD, 19, 2, 1);

// SVG: one rect per pixel, crisp edges.
function svg(grid) {
  const rects = [];
  grid.forEach((row, y) => [...row].forEach((ch, x) => {
    if (PALETTE[ch]) rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${PALETTE[ch]}"/>`);
  }));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid.length} ${grid.length}" shape-rendering="crispEdges">${rects.join("")}</svg>\n`;
}

// PNG: nearest-neighbour upscale, optional solid background and padding.
function png(grid, size, { bg = null, pad = 0 } = {}) {
  const n = grid.length, inner = size - pad * 2;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      const gx = Math.floor(((x - pad) * n) / inner), gy = Math.floor(((y - pad) * n) / inner);
      const ch = grid[gy]?.[gx];
      const col = PALETTE[ch] ? [...hex(PALETTE[ch]), 255] : bg ? [...hex(bg), 255] : [0, 0, 0, 0];
      col.forEach((v, i) => (raw[y * (size * 4 + 1) + 1 + x * 4 + i] = v));
    }
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

fs.writeFileSync("public/favicon.svg", svg(CAT));
fs.writeFileSync("public/favicon-32.png", png(CAT, 32));
fs.writeFileSync("public/apple-touch-icon.png", png(CAT, 180, { bg: PALETTE.I, pad: 14 }));
fs.writeFileSync("public/favicon-christmas.svg", svg(SANTA));
fs.writeFileSync("public/favicon-christmas-32.png", png(SANTA, 32));
console.log("Wrote the favicon set and its December pair to public/");
