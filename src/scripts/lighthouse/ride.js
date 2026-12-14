// The boat and its passenger stay on top of the day-to-night dissolve. The
// snapshot underneath has neither of them, and the pier bench is already empty.
import { R, mk } from "../pixel.js";
import { state } from "../state.js";
import { sprite } from "../art.js";
import { P } from "../palette.js";
import { boatGull, bow, mooring, rowboat } from "../harbor/bay.js";
import { line, spriteGrid } from "../harbor/pixels.js";
import { gullPlumage, ropeGull, ropeGullGrid } from "../harbor/morning.js";

const clamp = k => Math.max(0, Math.min(1, k));
const ease = k => k * k * (3 - 2 * k);
const mix = (a, b, k) => Math.round(a + (b - a) * k);
const dock = { x: 447, y: 141 };
export const crossingMs = 3200;

export function crossing(scroller, sound) {
  const day = state.mode === "day";
  const left = scroller.scrollLeft;
  const boat = sprite("rowboat", "night");
  const hull = mk(boat.w, boat.h), pen = hull.getContext("2d");
  pen.translate(-boat.x, -boat.y);
  rowboat(pen, P.night, true);
  let launched = false;
  sound.play(day ? "hop" : "wake");
  return (ctx, t, morning) => {
    const { W, H, S, ox, oy } = state;
    const hop = clamp(t / 660), k = ease(clamp((t - 620) / 2210));
    const sun = day ? 1 - ease(clamp((t - 610) / 1550)) : 0;
    if (!launched && k > 0) {
      launched = true;
      sound.play("drift");
    }
    if (state.scrollMode) {
      const goal = Math.max(left, (ox + 494) * S - scroller.clientWidth);
      scroller.scrollLeft = mix(left, goal, k);
    }
    if (sun) {
      ctx.globalAlpha = sun;
      ctx.drawImage(morning, 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(ox, oy);
    const dx = mix(0, dock.x - mooring.x, k) + Math.round(5 * Math.sin(k * Math.PI));
    const dy = mix(0, dock.y - mooring.y, k) + Math.round(Math.sin(k * Math.PI * 3));
    ctx.translate(dx, dy);
    const x = mooring.x, y = mooring.y;
    for (let i = 0; i < 13; i++) {
      const width = 19 - (i >> 1), v = y + 6 + i, d = Math.round(width * 0.4);
      ctx.globalAlpha = (0.81 - 0.04 * i) * (1 - sun * 0.64);
      line(ctx, x - width, v - d, x + width, v + d, P.night.waterShadow[2], 2);
      R(ctx, x - 9 + (i * 7) % 19, v, 4, 1, P.night.waterShadow[3]);
    }
    if (k > 0 && k < 1) {
      for (let j = 0; j < 8; j++) {
        const a = (k * 3 + j / 8) % 1;
        ctx.globalAlpha = (1 - a) * 0.55;
        R(ctx, x - 12 + j * 3 - Math.round(12 * a), y + 10 + Math.round(16 * a), 4, 1, P.night.winter.frost);
      }
    }
    ctx.globalAlpha = 1;
    if (sun < 1) {
      ctx.drawImage(boat.custom ? boat.canvas : hull, boat.x, boat.y);
      boatGull(ctx, P.night, t > 180);
    }
    if (sun > 0) {
      const s = sprite("rowboat", "day");
      ctx.globalAlpha = sun;
      ctx.drawImage(s.canvas, s.x, s.y);
      ctx.translate(mix(ropeGull[0], x + bow.x, ease(hop)), mix(ropeGull[1], y + bow.y, hop ** 2) - Math.round(14 * Math.sin(Math.PI * hop)));
      if (hop < 0.08) ctx.scale(-1, 1);
      spriteGrid(ctx, -5, -9, ropeGullGrid, gullPlumage);
    }
    ctx.restore();
  };
}
