// Map transitions and hearts. Ambient animation lives in harbor/weather.js.
import { spriteGrid } from "./harbor/pixels.js";
import { P } from "./palette.js";
import { sprite } from "./art.js";
import { state, reduceMQ } from "./state.js";

const fx = { hearts: [], fade: null };
const heart = ["..k.k..", ".krkrk.", "krwrrrk", ".krrrk.", "..krk..", "...k..."];
const heartDuration = 1300, heartRise = 19, heartGap = heart.length + 2;
// Leave the whole flight path clear, including the tip of the label's arrow.
export const heartClearance = heartGap + heartRise + 2;

/** A heart floats up from the cat when it's petted. */
export function addHeart() {
  if (reduceMQ.matches) return;
  const c = sprite("cat", state.mode);
  fx.hearts.push({ x: state.ox + c.x + 1 + ((Math.random() * 4) | 0), y: state.oy + c.y - heartGap, t0: performance.now() });
}

export function drawHearts(ctx, t) {
  fx.hearts = fx.hearts.filter((h) => t - h.t0 < heartDuration);
  for (const h of fx.hearts) {
    const progress = (t - h.t0) / heartDuration;
    const y = Math.round(h.y - progress * heartRise);
    ctx.globalAlpha = 1 - progress * progress;
    spriteGrid(ctx, h.x, y, heart, P[state.mode].heart);
  }
  ctx.globalAlpha = 1;
}

/** Cross-fade from a snapshot of the old scene when switching day/night. */
export function startFade(snapshot, duration = 650) {
  fx.fade = { cv: snapshot, t0: performance.now(), duration };
  fx.hearts = [];
}

/** Returns how much of the old scene still shows, so a guest can fade with it. */
export function drawFade(ctx, t) {
  if (!fx.fade) return 0;
  const a = 1 - (t - fx.fade.t0) / fx.fade.duration;
  if (a <= 0 || reduceMQ.matches) { fx.fade = null; return 0; }
  ctx.globalAlpha = Math.min(a, 1);
  ctx.drawImage(fx.fade.cv, 0, 0, state.W, state.H);
  ctx.globalAlpha = 1;
  return Math.min(a, 1);
}
