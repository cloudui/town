// The round gallery, from just inside the lantern room. Snow gathers on the
// outer rail. The boards in the shelter of the lamp are still bare.
import { R, rng } from "../pixel.js";
import { cream, honey, light, line, oval, pick, poly } from "../harbor/pixels.js";

const postGap = 37;

function signalLantern(c, p, x, y) {
  const { iron, brass } = p.lookout;
  oval(c, x, y, 10, 2, p.reading.vignette);
  R(c, x - 5, y - 16, 11, 16, iron[0]);
  R(c, x - 3, y - 22, 7, 7, iron[0]);
  c.clearRect(x - 2, y - 21, 5, 5);
  R(c, x - 1, y - 18, 3, 3, brass[2]);
  R(c, x - 6, y - 16, 13, 2, iron[1]);
  R(c, x - 4, y - 13, 9, 10, brass[3]);
  R(c, x - 3, y - 13, 7, 9, brass[5]);
  R(c, x - 2, y - 12, 4, 8, cream);
  R(c, x + 2, y - 13, 1, 10, honey);
  R(c, x - 6, y - 3, 13, 3, brass[0]);
  R(c, x - 5, y - 3, 11, 1, brass[3]);
  R(c, x - 4, y - 17, 9, 1, brass[2]);
  light(c, x, y - 7, 22, 24, "#ff8540", 0.47);
  light(c, x, y, 40, 13, "#ff9244", 0.27);
}

// Hook each run to the posts, leaving the low seat open. The bulbs hang
// just clear of the lower rail, with a little light on the snow underneath.
function stringLights(c, p, x, side, rail, index, lamp) {
  const { iron } = p.lookout;
  const [red, , green, , , blue] = p.winter.bulbs;
  const colors = [honey, red, honey, green, honey, honey, red, honey, green, honey, honey, blue];
  const wire = i => rail(x + side * i) - 22 + Math.round(6 * Math.sin(i * Math.PI / postGap));
  for (let i = 0; i < postGap; i++) {
    const u = x + side * i, y = wire(i);
    R(c, u, y, 1, 2, iron[0]);
    R(c, u, y, 1, 1, iron[2]);
  }
  for (let i = 0; i < 3; i++) {
    const n = Math.round((i + 0.5) * postGap / 3);
    const u = x + n * side, y = wire(n);
    if (Math.abs(u - lamp) < 8) continue; // Keep the lantern handle clear in both layouts.
    const color = colors[(index * 3 + i + (side > 0 ? 2 : 0)) % colors.length];
    R(c, u - 1, y, 3, 2, iron[1]);
    R(c, u - 1, y + 2, 3, 2, color);
    R(c, u, y + 4, 1, 1, color);
    R(c, u, y + 2, 1, 1, cream);
    light(c, u, y + 3, 8, 8, color, 0.33);
    light(c, u, rail(u) - 25, 7, 3, color, 0.17);
    light(c, u, rail(u), 8, 5, color, 0.14);
  }
}

export function gallery(c, p, { W, H, center, seats, rail, bird, compact }) {
  const r = rng(605), { iron, wood } = p.lookout, snow = p.winter.snow;
  const lamp = center - (compact ? 37 : 50);
  // Plank ends fan out as they approach the camera.
  for (let x = 0; x < W; x++) {
    const y = rail(x);
    R(c, x, y, 1, H - y, wood[0]);
    R(c, x, y, 1, 6, iron[2]);
  }
  for (let y = seats - 4; y < H; y++) {
    const v = y - seats + 4, span = 16 + v * 0.09;
    for (let i = -Math.ceil(W / 16); i < W / 16; i++) {
      const x = Math.round(center + (i + 0.45) * span);
      const end = Math.round(center + (i + 1.45) * span);
      if (x > W || end < 0 || y < rail(x) + 4) continue;
      const color = wood[2 + Math.abs(Math.floor(Math.sin(i * 121) * 3)) % 3];
      R(c, x, y, end - x - 1, 1, color);
      if (r() < 0.64) R(c, x, y, 1, 1, wood[5]);
      if (r() < 0.6) R(c, x + 1 + Math.floor(r() * 12), y, Math.ceil(3 * r()), 1, pick(r, [wood[1], wood[2], wood[5]]));
    }
  }
  for (let i = -Math.ceil(W / 16); i < W / 16; i++) {
    const y = seats + 13 + Math.floor(r() * 62);
    const span = 16 + (y - seats + 4) * 0.09;
    const x = Math.round(center + (i + 0.45) * span);
    if (y < rail(x) + 7) continue;
    R(c, x, y, Math.round(span), 1, wood[0]);
    for (const dx of [3, 12]) R(c, x + dx, y + 2, 1, 1, wood[0]);
  }
  // A broad lip under their hands, with small pockets of drifted snow.
  for (let x = 0; x < W; x++) {
    const y = rail(x);
    R(c, x, y - 1, 1, 9, iron[0]);
    R(c, x, y, 1, 4, wood[4]);
    R(c, x, y + 3, 1, 1, wood[6]);
    R(c, x, y + 4, 1, 3, wood[1]);
    if (Math.abs(x - center) > 55) {
      const height = Math.round(2 + Math.sin(x / 11) + Math.cos(x / 7) + r());
      R(c, x, y, 1, height, snow[1]);
      if (height > 1) R(c, x, y, 1, height - 1, snow[2]);
    }
    // The iron handrail falls away on either side of a low central seat.
    if (Math.abs(x - center) < 34) continue;
    R(c, x, y - 23, 1, 5, iron[0]);
    R(c, x, y - 22, 1, 2, iron[2]);
    R(c, x, y - 25, 1, 2, snow[1]);
    R(c, x, y - 26, 1, 2, snow[2]);
    if (Math.sin(x / 5) + Math.cos(x / 12) > -0.5) R(c, x, y - 26, 1, 1, snow[3]);
    R(c, x, y - 11, 1, 2, iron[0]);
    R(c, x, y - 11, 1, 1, iron[2]);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i <= W / postGap; i++) {
      const x = center + side * (34 + i * postGap), y = rail(x);
      if (x < -5 || x > W + 5) break;
      stringLights(c, p, x, side, rail, i, lamp);
      const w = i % 2 ? 1 : 2;
      R(c, x - w, y - 26, 2 * w + 1, 28, iron[0]);
      R(c, x - side, y - 21, 1, 22, i ? iron[3] : wood[5]);
      R(c, x - w - 1, y - 1, 2 * w + 3, 4, iron[0]);
      R(c, x - w - 1, y - 2, 2 * w + 3, 1, iron[3]);
      if (w === 2) {
        R(c, x - 3, y - 29, 7, 8, iron[0]);
        R(c, x - 2, y - 27, 5, 4, iron[2]);
        R(c, x - 4, y - 30, 9, 3, snow[2]);
        R(c, x - 3, y - 31, 7, 2, snow[3]);
      }
      line(c, x, y + 3, x + side * 13, y + 24, p.reading.vignette, 5);
    }
  }
  // Light and shadows from the portable lantern on the step.
  light(c, lamp, seats + 3, 94, 45, "#f88845", 0.28);
  poly(c, [[center - 25, seats], [center + 17, seats], [center + 77, seats + 26], [center + 22, seats + 22]], p.reading.vignette);
  signalLantern(c, p, lamp, seats + 3);
  for (let i = 0; i < 65; i++) {
    const x = lamp + Math.round((r() + r() - 1) * 25);
    R(c, x, seats + 4 + Math.floor(r() * 15), 1, 1, r() < 0.6 ? wood[6] : wood[5]);
  }
  R(c, bird - 4, rail(bird) - 26, 10, 1, iron[4]);
  const shade = c.createLinearGradient(0, seats, 0, H);
  shade.addColorStop(0, "#100d2a00");
  shade.addColorStop(1, "#09091be6");
  R(c, 0, seats, W, H - seats, shade);
}

// A sliver of the Fresnel lens and the cast iron housing, very near the camera.
export function housing(c, p, { source, H }) {
  const { iron, brass } = p.lookout;
  const { x, y } = source;
  for (let u = 0; u < x; u++) {
    const b = y + 18 + Math.round((x - u) * 0.22);
    R(c, u, 0, 1, b, brass[3]);
    for (let v = -8; v < b; v += 7) {
      const top = v + Math.floor((b - y) / 3);
      R(c, u, top, 1, 4, u > x - 17 ? brass[5] : brass[4]);
      R(c, u, top, 1, 1, cream);
    }
    R(c, u, b, 1, 12, iron[0]);
    R(c, u, b, 1, 2, brass[2]);
    R(c, u, b + 5, 1, 2, iron[3]);
  }
  R(c, x - 4, 0, 6, y + 20, brass[0]);
  R(c, x - 3, 0, 1, y + 18, brass[2]);
  for (let i = x - 31; i > 0; i -= 31) R(c, i - 3, 0, 6, y + 28, brass[0]);
  // Recessed panels with the red enamel edge of the tower and a diagonal brace.
  R(c, 0, y + 30, x - 12, H, iron[0]);
  for (let i = x - 14; i > 0; i -= 15) R(c, i - 4, y + 32, 5, H, iron[1]);
  for (const v of [y + 29, y + 41, y + 132, y + 141, H - 48]) {
    R(c, 0, v, x - 7, 7, iron[0]);
    R(c, 0, v, x - 7, 2, iron[2]);
    for (let j = x - 14; j > 0; j -= 12) R(c, j, v + 3, 2, 2, iron[3]);
  }
  R(c, x - 16, y + 29, 3, H, brass[0]);
  R(c, x - 13, y + 29, 1, H, iron[3]);
  R(c, x - 13, y + 30, 1, 16, brass[2]);
  line(c, x - 10, y + 53, x + 2, y + 23, iron[0], 8);
  line(c, x - 9, y + 53, x + 3, y + 23, iron[2], 3);
  R(c, x - 12, y + 52, 5, 8, iron[0]);
  R(c, x - 10, y + 54, 2, 2, iron[3]);
  light(c, x - 9, y, 70, 65, "#ff8543", 0.37);
}
