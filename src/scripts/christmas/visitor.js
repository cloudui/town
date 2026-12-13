// Eric's Santa on the pier. Use the original PNG for every pose. Coordinates
// are local to the drawing so the same frames work at any camera position.
import { mk, R } from "../pixel.js";
import { ink } from "../harbor/pixels.js";

const animations = new WeakMap();

function pose(pixels, phase) {
  const frame = mk(30, 36);
  const c = frame.getContext("2d");
  // The folds stay put at the shoulder and move more toward the free end.
  const tip = Math.sin(phase) - 0.7;
  for (const pixel of pixels) {
    const { x, y, edge } = pixel;
    const slack = Math.max(0, (11 - x) / 10);
    const scarf = 0.4 + 1.7 * Math.sin(phase * 2 - slack * 2.2 + 1.4);
    pixel.row = y + Math.round(slack * (y < 18 ? tip : scarf));
    // Draw the hat rim behind the fabric, including the moving pom-pom.
    if (edge) {
      R(c, x - 1, pixel.row, 3, 1, edge);
      R(c, x, pixel.row - 1, 1, 3, edge);
    }
  }
  for (const { x, row, color } of pixels) R(c, x, row, 1, 1, color);
  return frame;
}

export function prepareVisitor(s, p) {
  if (!s.custom || s.w !== 30 || s.h !== 36) return false;
  if (animations.has(s)) return true;
  const { red, snow } = p.winter;
  const data = s.canvas.getContext("2d").getImageData(0, 0, s.w, s.h).data;
  const hex = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
  const at = (x, y) => {
    const i = (y * s.w + x) * 4;
    return "#" + hex[data[i]] + hex[data[i + 1]] + hex[data[i + 2]];
  };
  // Skip unrelated PNGs. The two eyes and the striped scarf identify this pose.
  if (at(18, 19) !== "#412438" || at(22, 19) !== "#412438" || at(4, 22) !== red[2]) return false;
  const pixels = [];
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    if (!s.mask[y * s.w + x]) continue;
    let color = at(x, y), edge;
    if (y <= 12 || (x < 11 && y < 16)) {
      // Match the cat's burgundy silhouette and the fold above the trim.
      edge = red.includes(color) ? red[0] : ink;
      if (color === red[2] && y >= 9 - Math.floor((x - 10) / 4)) color = red[1];
    } else if (y >= 18 && color === snow[p.day ? 1 : 2]) {
      color = p.day ? p.slate[1] : snow[1];
    }
    pixels.push({ x, y, color, edge });
  }
  const frames = Array.from({ length: 24 }, (_, i) => pose(pixels, Math.PI * i / 12));
  animations.set(s, { frames, face: at(20, 19), eye: at(18, 19) });
  return true;
}

export function animateVisitor(c, s, time, still) {
  const animation = animations.get(s);
  if (!animation) return;
  const { frames, face, eye } = animation;
  c.drawImage(frames[still ? 0 : Math.floor(time / 165) % frames.length], s.x, s.y);
  const blink = time % 9100;
  if (!still && ((blink > 2740 && blink < 2900) || (blink > 7660 && blink < 7800))) {
    for (const x of [18, 22]) {
      R(c, s.x + x, s.y + 19, 1, 1, face);
      R(c, s.x + x, s.y + 20, 2, 1, eye);
    }
  }
}
