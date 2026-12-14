// The mall cutaway. The back wall folds into two runs on small screens,
// with the same project shelf and a shorter stretch of tile between them.
import { R, rng, rgba } from "../pixel.js";
import { ink, light, line, oval } from "../harbor/pixels.js";
import { trim, wash } from "../office/furniture.js";
import { christmas } from "../season.js";
import { furnish } from "./concourse.js";
import { snowyDome } from "../christmas/windows.js";
import { plate, stud } from "./fittings.js";
import { shop } from "./shops.js";
import { tiles } from "./tiles.js";

function skylight(c, scene) {
  const { w, p } = scene;
  const { sky, frame, dust } = p.hall, mid = w / 2;
  const r = rng(4281);
  // Leave headroom for the snow cap. The sky shows through the gaps
  // between the ironwork, behind the sign and both suspension chains.
  const arch = x => Math.round(54 - (christmas ? 48 : 54) * Math.sqrt(1 - ((x - mid) / mid) ** 2));
  const crossbar = y => 28 + Math.round(y * .52);
  if (christmas) {
    scene.drawSky = snowyDome(c, p, w, arch, crossbar);
  } else if (p.day) {
    wash(c, 0, 0, w, 58, ...sky);
    for (const x of [mid - 89, mid + 118, 26, w - 87]) {
      for (let i = 0; i < 14; i++) {
        const u = x + ~~(r() * 58);
        const h = Math.round(11 - Math.abs(u - x - 26) / 3 + r() * 6);
        R(c, u, 51 - h, 5 + ~~(r() * 13), h, p.desktop.cloud);
      }
    }
    light(c, mid - 67, 39, 98, 51, dust, .52);
    for (const x of [mid - 108, mid - 100, mid + 78, mid + 142]) {
      line(c, x, 45, x + 26, 6, rgba(dust, .28), x % 3 ? 11 : 4);
    }
  } else {
    wash(c, 0, 0, w, 58, ...sky);
    for (let i = 0; i < w / 4; i++) {
      const x = ~~(r() * w), y = ~~(r() * 47);
      R(c, x, y, 1, 1, i % 3 ? frame[3] : dust);
      if (i % 16 === 0) light(c, x, y, 4, 4, dust, .36);
    }
    const x = mid - 66;
    oval(c, x, 20, 8, 8, dust);
    oval(c, x + 4, 17, 7, 7, sky[1]);
    light(c, x, 20, 25, 24, dust, .2);
  }
  // Two curved girders carry the panes over the full width of the hall.
  for (let x = 0; x < w; x++) {
    const y = arch(x);
    if (!christmas) c.clearRect(x, 0, 1, y);
    R(c, x, y, 1, 6, frame[0]);
    R(c, x, y + 1, 1, 2, frame[2]);
    R(c, x, y + 3, 1, 1, frame[4]);
    R(c, x, y + 4, 1, 1, frame[3]);
    const seam = crossbar(y);
    R(c, x, seam, 1, 3, frame[1]);
    R(c, x, seam, 1, 1, frame[3]);
    R(c, x, 49 + Math.floor(y / 6), 1, 2, frame[2]);
  }
  const n = w > 300 ? 6 : 3;
  for (let i = -n; i <= n; i++) {
    const x = mid + Math.round(i * (mid - 13) / n);
    const u = mid + Math.round(i * (mid - 36) / n);
    const y = arch(x) + 3;
    for (let j = -2; j <= 2; j++) {
      line(c, x + j, y, u + j, 56, frame[[0, 3, 2, 1, 0][j + 2]]);
    }
    R(c, u - 4, 52, 9, 5, frame[1]);
    R(c, u - 4, 52, 9, 1, frame[3]);
  }
  trim(c, 3, 55, w - 6, 11, frame[1], frame[3], frame[0]);
  R(c, 5, 59, w - 10, 1, frame[2]);
  for (let x = 14; x < w - 16; x += 13) {
    R(c, x, 61, 6, 3, frame[0]);
    R(c, x, 61, 5, 2, frame[2]);
  }
  if (p.day && !christmas) light(c, mid - 67, 33, 53, 35, dust, .27);
  const gold = p.reading.brass;
  for (const x of [mid - 30, mid + 30]) {
    const anchor = arch(x) + 2;
    R(c, x - 1, anchor, 3, 26 - anchor, ink);
    for (let y = anchor + 1; y < 22; y += 4) R(c, x, y, 1, 3, gold[2]);
  }
  plate(c, mid - 42, 19, 84, 30, ink, 5);
  plate(c, mid - 41, 20, 82, 26, gold[2], 4);
  plate(c, mid - 40, 21, 80, 24, p.reading.velvet[0], 4);
  for (const x of [mid - 34, mid + 34]) stud(c, p, x, 33);
}

function railing(c, { w, h, p }, y) {
  const m = p.hall.metal;
  const r = rng(837);
  for (const x of [0, w - 12]) {
    trim(c, x, 52, 12, y - 52, m[2], m[3], m[1]);
    trim(c, x + 3, 61, 6, y - 65, m[1], m[3], m[0]);
    for (let v = 62; v < y - 8; v += 9) R(c, x + 5, v, 1, 2 + ~~(r() * 5), m[2]);
    for (const v of [55, y - 88, y - 12]) trim(c, x, v, 12, 7, m[2], m[4], m[1]);
  }
  trim(c, 0, y, w, h - y, m[1], m[3], m[0]);
  for (let x = 6; x < w - 6; x += 38) {
    const width = Math.min(37, w - x - 5);
    trim(c, x, y + 6, width, h - y - 11, m[2], m[1], m[3]);
    for (let j = 0; j < 35; j++) {
      R(c, x + 2 + ~~(r() * (width - 5)), y + 8 + ~~(r() * (h - y - 20)), 1, 1 + ~~(r() * 5), p.reading.dim);
    }
  }
  wash(c, 1, y + 2, w - 2, h - y - 3, p.hall.shadow, p.hall.shade);
  trim(c, 0, y - 2, w, 7, m[2], m[4], m[1]);
  trim(c, 0, h - 6, w, 6, m[2], m[3], m[0]);
}

export function mall(c, scene, el, box) {
  const { w, h, p } = scene;
  const px = n => Math.round(n * w / box.width);
  const bays = [...el.querySelectorAll("[data-shop]")].map(item => {
    const b = item.getBoundingClientRect();
    const models = [...item.querySelectorAll("[data-model]")].map(link => {
      const rect = link.getBoundingClientRect();
      return { model: link.dataset.model, center: px(rect.left + rect.width / 2 - b.left) };
    });
    return { id: item.dataset.shop, x: px(b.left - box.left), y: px(b.top - box.top),
      width: px(b.width), bottom: px(b.bottom - box.top), models };
  });
  R(c, 0, 55, w, h - 55, p.hall.frame[0]);
  skylight(c, scene);
  const floor = bays.at(-1).bottom;
  const rows = [...new Set(bays.map(b => b.y))];
  for (const [index, y] of rows.entries()) {
    const row = bays.filter(b => b.y === y);
    for (const bay of row) shop(c, p, bay);
    // Shared joinery sits proud of the windows and casts a short shadow.
    const m = p.hall.metal;
    for (const { x } of row.slice(1)) {
      R(c, x + 2, y + 2, 3, 108, p.hall.shade);
      trim(c, x - 2, y, 5, 110, m[2], m[3], m[1]);
      for (const v of [0, 21, 103]) trim(c, x - 3, y + v, 7, 6, m[2], m[3], m[1]);
    }
    wash(c, 12, y, w - 24, 8, p.hall.shadow, "transparent");
    const bottom = row[0].bottom;
    tiles(c, scene, row, (rows[index + 1] ?? floor + 86) - bottom);
  }
  const crane = el.querySelector(".claw-entry").getBoundingClientRect();
  furnish(c, scene, floor, px(crane.left + crane.width / 2 - box.left));
  railing(c, scene, floor + 85);
  // Keep the corners cool, with the brightest tiles in the middle.
  const shade = c.createRadialGradient(w / 2, h / 2, w / 4, w / 2, h / 2, Math.max(w, h) * .62);
  shade.addColorStop(0, "transparent");
  shade.addColorStop(1, p.hall.shade);
  c.globalCompositeOperation = "source-atop";
  R(c, 0, 0, w, h, shade);
  c.globalCompositeOperation = "source-over";
}
