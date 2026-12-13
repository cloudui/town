// Map transitions and hearts. Ambient animation lives in harbor/weather.js.
import { R, HEART } from "./pixel.js";
import { sprite } from "./art.js";
import { state, reduceMQ } from "./state.js";

const fx = { hearts: [], fade: null };

/** A heart floats up from the cat when it's petted. */
export function addHeart() {
  if (reduceMQ.matches) return;
  const c = sprite("cat", state.mode);
  fx.hearts.push({ x: state.ox + c.x + 2 + ((Math.random() * 4) | 0), y: state.oy + c.y - 4, t0: performance.now() });
}

export function drawHearts(ctx, t) {
  fx.hearts = fx.hearts.filter((h) => t - h.t0 < 1300);
  const col = state.mode === "night" ? "#ff8474" : "#e9737f";
  for (const h of fx.hearts) {
    const y = Math.round(h.y - (t - h.t0) / 70);
    ctx.globalAlpha = 1 - (t - h.t0) / 1300;
    HEART.forEach((row, ry) => { for (let rx = 0; rx < 5; rx++) if (row[rx] === "1") R(ctx, h.x + rx, y + ry, 1, 1, col); });
  }
  ctx.globalAlpha = 1;
}

/** Cross-fade from a snapshot of the old scene when switching day/night. */
export function startFade(snapshot) {
  fx.fade = { cv: snapshot, t0: performance.now() };
  fx.hearts = [];
}

export function drawFade(ctx, t) {
  if (!fx.fade) return;
  const a = 1 - (t - fx.fade.t0) / 650;
  if (a <= 0 || reduceMQ.matches) { fx.fade = null; return; }
  ctx.globalAlpha = Math.min(a, 1);
  ctx.drawImage(fx.fade.cv, 0, 0, state.W, state.H);
  ctx.globalAlpha = 1;
}
