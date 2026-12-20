// Keep holiday dates current even when a room stays open past local midnight.
import { december } from "../../content/site.js";
import { R } from "../pixel.js";
import { cream, ink, light, line } from "../harbor/pixels.js";

export function localDay(update) {
  let timer;
  function refresh() {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    // The decorations can stay up after December. Advent is over by then.
    update(now.getMonth() === 11 ? now.getDate() : null, now);
    timer = setTimeout(refresh, midnight - now);
  }
  refresh();
  return () => clearTimeout(timer);
}

// The header text is an HTML time element over the desk. Each shutter opens to
// the left, revealing a little gold chocolate in the dark recess.
export function adventCalendar(c, p, today) {
  const { red, gold, fir } = p.winter;
  c.save();
  c.translate(266, -4);
  R(c, 2, 2, 39, 40, p.reading.shade);
  R(c, 0, 0, 39, 40, ink);
  R(c, 1, 1, 37, 38, red[0]);
  R(c, 1, 1, 37, 1, red[3]);
  R(c, 2, 12, 35, 26, p.reading.pages[p.day ? 3 : 1]);
  for (const x of [3, 34]) R(c, x, 6, 2, 2, gold[2]);
  for (let i = 0; i < 25; i++) {
    const x = 3 + (i % 5) * 7, y = 13 + Math.floor(i / 5) * 5;
    const color = i % 2 ? fir : red;
    R(c, x, y, 5, 4, ink);
    if (today == null || i < today) {
      R(c, x - 1, y, 2, 4, color[2]);
      R(c, x - 1, y + 1, 1, 2, color[3]);
      R(c, x + 2, y + 1, 2, 2, gold[1]);
      R(c, x + 2, y + 1, 1, 1, cream);
    } else {
      R(c, x, y, 5, 3, color[2]);
      R(c, x, y, 5, 1, color[3]);
      R(c, x + 4, y + 2, 1, 1, gold[2]);
    }
    if (i + 1 === today) {
      line(c, x + 1, y - 1, x + 5, y - 1, cream);
      light(c, x + 2, y + 2, 6, 6, gold[2], 0.6);
    }
  }
  c.restore();
}

export function countdown(library) {
  const message = library.querySelector(".countdown");
  message.hidden = false;
  return localDay(day => { message.textContent = december.countdown(day); });
}
