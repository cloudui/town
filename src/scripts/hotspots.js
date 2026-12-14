// Clickable places in town.
//
// Each place's shape comes from its sprite's alpha channel, so the clickable area,
// the hover outline, and the label position all follow the art (PNG or code-drawn).
// The <button>/<a> elements are rendered by index.astro: they sit over each place
// for keyboard focus and screen readers, but pointer input is hit-tested here
// against the pixels, so clicks on transparent corners fall through.

import { mk } from "./pixel.js";
import { sprite } from "./art.js";
import { mallSpot, harbor } from "./sprites.js";
import { state, reduceMQ } from "./state.js";
import { heartClearance } from "./effects.js";
import { christmas } from "./season.js";
import { overSteam } from "./christmas/street.js";

// Each diagonal storefront has its own link, sharing one mall sprite.
export const SPOTS = [
  // The rowboat and the lighthouse belong to the hidden December scene.
  ...(christmas ? [{ id: "lighthouse", obj: "lighthouse" }, { id: "rowboat", obj: "rowboat" }] : []),
  { id: "library", obj: "library" },
  { id: "booth",   obj: "booth" },
  { id: "shop",    obj: "shop" },
  { id: "cart",    obj: "cart" },
  ...(christmas ? [{ id: "star", obj: "tree" }] : []),
  { id: "cat",     obj: "cat" },
  { id: "mail",    obj: "mailbox" },
  { id: "mall",    obj: "mall" },
  { id: "gh",      obj: "mall" },
  { id: "x",       obj: "mall" },
  { id: "in",      obj: "mall" },
];

// These take clicks without an outline or a label, so they stay a surprise.
const quiet = new Set(["star", "rowboat"]);

const order = Object.keys(harbor);
const hitOrder = [...SPOTS].sort((a, b) => order.indexOf(b.obj) - order.indexOf(a.obj));

let stage, tagEl, els = {}, geo = {}, onActivate;
let lastPT = "mouse", armed = false;

/**
 * Work out each spot's shape for the current mode: the sprite, its tight bounds
 * (sprite-local), and a hover outline. Call after the scene is rebuilt.
 */
export function buildHotspots(outlineColor) {
  geo = {};
  // The nearest roof or storefront claims each visible pixel first. Keep
  // the source alpha intact so a resize can reveal the rest of an object.
  const claimed = new Uint8Array(state.W * state.H);
  for (const sp of hitOrder) {
    const s = sprite(sp.obj, state.mode);
    const mask = s.mask.slice();
    let tx0 = s.w, ty0 = s.h, tx1 = 0, ty1 = 0;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const i = y * s.w + x;
      if (!mask[i]) continue;
      const px = state.ox + s.x + x, py = state.oy + s.y + y;
      const index = px + py * state.W;
      const otherStore = sp.obj === "mall" && mallSpot(s.x + x, s.y + y) !== sp.id;
      if (otherStore || px < 0 || px >= state.W || py < 0 || py >= state.H || claimed[index]) {
        mask[i] = 0;
        continue;
      }
      claimed[index] = 1;
      if (x < tx0) tx0 = x; if (x >= tx1) tx1 = x + 1;
      if (y < ty0) ty0 = y; if (y >= ty1) ty1 = y + 1;
    }
    if (tx1 <= tx0) continue; // nothing to click
    const w = tx1 - tx0, h = ty1 - ty0;

    // Use the entire fir for clicks. Only regular places get an outline and a label.
    if (quiet.has(sp.id)) {
      geo[sp.id] = { s, x0: tx0, y0: ty0, x1: tx1, y1: ty1, mask };
      continue;
    }
    const crop = mk(w, h), cc = crop.getContext("2d");
    const pixels = cc.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (mask[(ty0 + y) * s.w + tx0 + x]) pixels.data[(y * w + x) * 4 + 3] = 255;
    }
    cc.putImageData(pixels, 0, 0);
    const o = mk(w + 2, h + 2), oc = o.getContext("2d");
    for (const [dx, dy] of [[0, 1], [2, 1], [1, 0], [1, 2]]) oc.drawImage(crop, dx, dy);
    oc.globalCompositeOperation = "source-in";
    oc.fillStyle = outlineColor;
    oc.fillRect(0, 0, w + 2, h + 2);

    oc.globalCompositeOperation = "destination-out";
    oc.drawImage(crop, 1, 1);
    geo[sp.id] = { s, x0: tx0, y0: ty0, x1: tx1, y1: ty1, mask, outline: o };
  }
  positionSpots();
}

/** Scene-space box for a spot (art pixels, including the wide-screen offset). */
function sceneBox(id) {
  const g = geo[id];
  if (!g) return null;
  const x = state.ox + g.s.x + g.x0, y = state.oy + g.s.y + g.y0;
  return { x, y, w: g.x1 - g.x0, h: g.y1 - g.y0 };
}

function positionSpots() {
  const S = state.S;
  for (const sp of SPOTS) {
    const el = els[sp.id], b = sceneBox(sp.id);
    if (!el) continue;
    el.hidden = !b;
    if (!b) continue;
    el.style.left = b.x * S + "px";
    el.style.top = b.y * S + "px";
    el.style.width = b.w * S + "px";
    el.style.height = b.h * S + "px";
  }
  placeTag();
}

/** Which spot is under the pointer? Tolerance widens the test for fingers. */
function hitTest(e, tolerance) {
  const r = stage.getBoundingClientRect();
  const px = Math.floor((e.clientX - r.left) / state.S), py = Math.floor((e.clientY - r.top) / state.S);
  for (const sp of hitOrder) {
    const tol = tolerance + (sp.id === "star" ? 2 : 0);
    const g = geo[sp.id];
    if (!g) continue;
    const lx = px - (state.ox + g.s.x), ly = py - (state.oy + g.s.y);
    if (lx < g.x0 - tol || lx >= g.x1 + tol || ly < g.y0 - tol || ly >= g.y1 + tol) continue;
    // Animated steam lives outside the static alpha mask of the stand.
    if (christmas && sp.id === "cart" && !g.s.custom && overSteam(px - state.ox, py - state.oy)) return sp.id;
    for (let dy = -tol; dy <= tol; dy++) for (let dx = -tol; dx <= tol; dx++) {
      const x = lx + dx, y = ly + dy;
      if (x < g.x0 || x >= g.x1 || y < g.y0 || y >= g.y1) continue;
      if (g.mask[y * g.s.w + x]) return sp.id;
    }
  }
  return null;
}

/** Draw the hovered place with its outline. */
export function drawHover(ctx) {
  const b = state.hover && sceneBox(state.hover);
  if (!b) return;
  const g = geo[state.hover];
  ctx.drawImage(g.outline, b.x - 1, b.y - 1);
}

export function setHover(id) {
  state.hover = id;
  placeTag();
}

/** The little sign that floats above the hovered place. */
export function placeTag() {
  const el = state.hover && els[state.hover], b = state.hover && sceneBox(state.hover);
  if (!el || !b) { tagEl.hidden = true; return; }
  const name = el.dataset.name, p = state.pets;
  const sub = el.dataset.pet !== undefined && p ? `Petted ${p} ${p === 1 ? "time" : "times"}` : el.dataset.blurb;
  tagEl.replaceChildren(name, Object.assign(document.createElement("small"), { textContent: sub }));
  tagEl.hidden = false;
  const scroller = stage.parentElement;
  const center = (b.x + b.w / 2) * state.S;
  const pad = tagEl.offsetWidth / 2 + 12;
  const left = scroller.scrollLeft;
  if ((b.x + b.w) * state.S < left || b.x * state.S > left + scroller.clientWidth) {
    tagEl.hidden = true;
    return;
  }
  const minY = scroller.clientWidth < 720 ? 146 : 82;
  const pet = el.dataset.pet !== undefined && !reduceMQ.matches;
  const top = pet ? state.oy + geo[state.hover].s.y - heartClearance : b.y;
  const y = Math.max(minY, top * state.S);
  // Up beside the mode button, the sign stops short of it. The lighthouse needs this.
  const view = scroller.getBoundingClientRect(), mode = document.getElementById("mode")?.getBoundingClientRect();
  const beside = mode && y - 25 - tagEl.offsetHeight < mode.bottom - view.top + 10;
  const most = beside ? mode.left - view.left - 14 - tagEl.offsetWidth / 2 : scroller.clientWidth - pad;
  const tagCenter = Math.max(left + pad, Math.min(left + most, center));
  tagEl.style.left = tagCenter + "px";
  tagEl.style.setProperty("--tip-offset", (center - tagCenter) + "px");
  tagEl.style.top = y + "px";
}

/**
 * Wire up the rendered spot elements.
 * activate(id, el): open a panel or pet the cat. Links navigate on their own.
 */
export function initHotspots(stageEl, tag, activate) {
  stage = stageEl;
  tagEl = tag;
  onActivate = activate;
  stage.parentElement.addEventListener("scroll", () => {
    if (state.hover && (lastPT === "touch" || !els[state.hover]?.matches(":focus"))) setHover(null);
    else if (state.hover) placeTag();
  });

  for (const el of stage.querySelectorAll("[data-spot]")) {
    const id = el.dataset.spot;
    els[id] = el;
    el.addEventListener("focus", () => setHover(quiet.has(id) ? null : id));
    el.addEventListener("blur", () => { if (state.hover === id && lastPT !== "touch") setHover(null); });
    // Keyboard, screen readers, and the forwarded pointer clicks below all land here.
    el.addEventListener("click", () => onActivate(id, el));
  }

  stage.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const id = hitTest(e, 0);
    const hover = quiet.has(id) ? null : id;
    if (hover !== state.hover) setHover(hover);
    stage.style.cursor = id ? "pointer" : "";
  });
  stage.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse" && state.hover && !els[state.hover]?.matches(":focus")) setHover(null);
  });
  stage.addEventListener("pointerdown", (e) => {
    lastPT = e.pointerType;
    const id = hitTest(e, lastPT === "touch" ? 2 : 0);
    armed = !!id && state.hover === id;
    if (!id) setHover(null);
  });
  stage.addEventListener("click", (e) => {
    if (e.target.closest("[data-spot]")) return; // already handled by the element itself
    const id = hitTest(e, lastPT === "touch" ? 2 : 0);
    if (!id) return;
    const el = els[id];
    // On touch, the first tap shows the label and the second tap goes in.
    if (lastPT === "touch" && !armed && el.dataset.pet === undefined && !quiet.has(id)) {
      setHover(id);
      armed = true;
      return;
    }
    lastPT = "mouse";
    el.click(); // follows the link or runs activate()
  });
}
