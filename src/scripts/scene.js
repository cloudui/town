// Shared harbor viewport and frame loop. Switching the light leaves the camera in place.
import { BW, BH, mk } from "./pixel.js";
import { buildHarbor, animateHarbor } from "./harbor/index.js";
import { state, reduceMQ, touchMQ } from "./state.js";
import { drawHearts, drawFade, startFade } from "./effects.js";
import { buildHotspots, drawHover, setHover } from "./hotspots.js";

let scroller, stage, cv, ctx, hintEl, background;
// The lighthouse scene borrows this stage for its boat ride. The harbor is
// drawn exactly as usual. The guest pans the scroller, paints its boat over
// each frame, and says when its own view covers the harbor.
let guest = null;

function build() {
  background = buildHarbor();
  buildHotspots(state.mode === "night" ? "#fff1ad" : "#fffde5");
}

function draw(t) {
  if (!background || guest?.covers) return;
  ctx.drawImage(background, 0, 0);
  animateHarbor(ctx, t);
  drawHover(ctx);
  drawHearts(ctx, t);
  const fading = drawFade(ctx, t);
  guest?.over?.(ctx, t, fading);
}

let last = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (t - last < 33) return;
  last = t;
  draw(t);
}

function layout() {
  const vw = scroller.clientWidth, vh = scroller.clientHeight;
  if (!vw || !vh) return;
  // Preserve the point being explored when a mobile browser hides its toolbar.
  const center = background && state.scrollMode
    ? (scroller.scrollLeft + vw / 2) / state.S - state.ox : 308;
  state.S = Math.max(vh / 374, Math.min(vh / BH, vw / 512));
  state.W = Math.max(512, Math.ceil(vw / state.S));
  state.H = Math.ceil(vh / state.S);
  state.scrollMode = vw / state.S < 511;
  state.ox = Math.floor((state.W - BW) / 2);
  state.oy = Math.floor((state.H - BH) / 2);

  cv.width = state.W; cv.height = state.H;
  ctx.imageSmoothingEnabled = false;
  const cw = state.W * state.S, ch = state.H * state.S;
  cv.style.width = stage.style.width = cw + "px";
  cv.style.height = stage.style.height = ch + "px";
  scroller.style.overflowX = state.scrollMode && !guest ? "auto" : "hidden";
  scroller.scrollLeft = state.scrollMode ? (state.ox + center) * state.S - vw / 2 : 0;
  build();
  guest?.staged?.();
  draw(performance.now());
  hintEl.textContent = state.scrollMode ? "‹  Swipe to explore  ›" : touchMQ.matches ? "Tap a place twice to enter" : "Click a place to explore";
}

export function setMode(mode, animate) {
  if (guest) return false; // the lighthouse scene keeps its own night
  if (mode === state.mode && background) return false;
  state.mode = mode;
  if (!background) return true;
  setHover(null);
  let snapshot;
  if (animate && !reduceMQ.matches) {
    snapshot = mk(state.W, state.H);
    snapshot.getContext("2d").drawImage(cv, 0, 0);
  }
  build();
  if (snapshot) startFade(snapshot);
  draw(performance.now());
  return true;
}

/** Lend the stage to a guest scene, or take it back with null. Lays the map out again. */
export function lendStage(scene) {
  guest = scene;
  setHover(null);
  layout();
}

/** Paint the map again after the guest changes what is on it, fading from `from` if given. */
export function restage(from, duration) {
  build();
  if (from) startFade(from, duration);
  draw(performance.now());
}

/** The harbor as it stands this instant, without anything a guest paints over it. */
export function still() {
  const copy = mk(state.W, state.H), c = copy.getContext("2d");
  c.drawImage(background, 0, 0);
  animateHarbor(c, performance.now());
  return copy;
}

export function initScene(els) {
  ({ scroller, stage, canvas: cv, hint: hintEl } = els);
  ctx = cv.getContext("2d");
  let rt = 0;
  let width = scroller.clientWidth, height = scroller.clientHeight;
  new ResizeObserver(() => {
    if (width === scroller.clientWidth && height === scroller.clientHeight) return;
    width = scroller.clientWidth;
    height = scroller.clientHeight;
    clearTimeout(rt);
    rt = setTimeout(layout, 120);
  }).observe(scroller);
  layout();
  requestAnimationFrame(loop);
}
