// The lamp's beam, seen from underneath. The lamp is overhead and out of frame,
// so the beam comes in over the top edge as a broad soft wedge and narrows
// toward wherever it lands. It crosses the bay slowly, and eases to rest on a
// named place while a line about it shows. The far town sits a step back in the
// night, and the pool at the end of the beam shows it at its usual brightness.
import { mk, rgba } from "../pixel.js";
import { light, poly } from "../harbor/pixels.js";
import { P } from "../palette.js";

// Where the pool lands in the harbor's map for each place a line can name, and
// how wide it spreads there.
export const places = {
  mall: { x: 92, y: 192, rx: 50, ry: 30 },
  library: { x: 196, y: 112, rx: 50, ry: 36 },
  shop: { x: 314, y: 84, rx: 46, ry: 36 },
  cart: { x: 268, y: 150, rx: 32, ry: 28 },
  pier: { x: 346, y: 246, rx: 42, ry: 22 },
};

const crossing = 23000; // ms for the pool to cross the view while the lamp turns
const clamp = k => Math.min(1, Math.max(0, k));

export function createBeam() {
  const { beam, pool } = P.night.lookout;
  let geo = null, far = null, sweep = 0.34, goal = null, last = 0, strength = 0;
  const at = { x: 0, y: 0, rx: 15, ry: 7 };
  const wedge = { x: 0, top: 0, foot: 0 };
  let patch = mk(2, 2);

  // The lamp turns at an even pace, so the pool rides an arc across the water
  // and the next beam of the lens follows it in from the left.
  const turning = u => ({ x: -70 + u * (geo.W + 140), y: geo.hz + 66 - 18 * Math.sin(Math.PI * u), rx: 15, ry: 7 });
  function resting(name) {
    const place = places[name];
    if (!place) return null;
    const { x, y } = geo.spot(place.x, place.y);
    return { x, y, rx: Math.max(10, place.rx / 3 + 2), ry: Math.max(7, place.ry / 3 + 2) };
  }
  function shape() {
    wedge.x = geo.cx + (at.x - geo.cx) * 0.38;
    wedge.top = Math.min(66, Math.max(22, geo.W * 0.13));
    wedge.foot = Math.max(3, at.rx * 0.55);
  }

  let named = null;
  return {
    at,
    /** Take the measure of the view, at the start and whenever it is laid out again. */
    fit(view, town) {
      geo = view;
      far = town;
      Object.assign(at, resting(named) ?? turning(sweep));
      shape();
    },
    /** Rest on a place by name, or pass null to go back to turning. */
    rest(name) {
      const next = resting(name);
      // Pick the turn up from wherever the beam was resting.
      if (goal && !next) sweep = clamp((at.x + 70) / (geo.W + 140));
      goal = next;
      named = next ? name : null;
    },
    /** `still` holds the beam on the pier for reduced motion. */
    update(now, still) {
      const dt = Math.min(100, last ? now - last : 0);
      last = now;
      if (still) {
        Object.assign(at, resting("pier"));
        strength = 1;
        return shape();
      }
      if (!goal) sweep = (sweep + dt / crossing) % 1;
      const to = goal ?? turning(sweep);
      // Ease toward the target. A named place is approached a little faster.
      const pull = 1 - Math.exp(-dt / (goal ? 850 : 1300));
      for (const key of ["x", "y", "rx", "ry"]) at[key] += (to[key] - at[key]) * pull;
      // The beam thins out as it swings past either side of the view.
      const want = goal ? 1 : clamp(Math.min(sweep, 1 - sweep) / 0.13);
      strength += (want - strength) * (1 - Math.exp(-dt / 700));
      shape();
    },
    /** Where the beam lands: the town at full strength through a soft mask, and a warm pool. */
    pool(ctx) {
      if (strength < 0.01) return;
      const rx = Math.round(at.rx), ry = Math.round(at.ry);
      const x = Math.round(at.x) - rx, y = Math.round(at.y) - ry, w = rx * 2, h = ry * 2;
      if (patch.width !== w || patch.height !== h) patch = mk(w, h);
      const c = patch.getContext("2d");
      c.globalCompositeOperation = "source-over";
      c.clearRect(0, 0, w, h);
      c.save();
      c.scale(rx, ry);
      const fall = c.createRadialGradient(1, 1, 0, 1, 1, 1);
      fall.addColorStop(0, "#000f");
      fall.addColorStop(0.55, "#000d");
      fall.addColorStop(1, "#0000");
      c.fillStyle = fall;
      c.fillRect(0, 0, 2, 2);
      c.restore();
      c.globalCompositeOperation = "source-in";
      c.drawImage(far.full, geo.far.x - x, geo.far.y - y);
      ctx.save();
      ctx.globalAlpha = strength;
      ctx.drawImage(patch, x, y);
      // Lamplight lifts every surface in its own color, the way the lanterns do.
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.4 * strength;
      ctx.drawImage(patch, x, y);
      ctx.restore();
      light(ctx, Math.round(at.x), Math.round(at.y), at.rx * 1.25, at.ry * 1.25, pool, 0.2 * strength);
    },
    /** The light in the air, brightest overhead and nearly gone where it lands. */
    shaft(c) {
      if (strength < 0.01) return;
      const x = Math.round(at.x), y = Math.round(at.y);
      c.save();
      c.globalCompositeOperation = "lighter";
      // Narrower layers stack toward the middle, so the edges stay soft.
      for (let i = 0; i < 9; i++) {
        const wide = 1.3 - i * 0.13;
        const glow = c.createLinearGradient(0, 0, 0, y);
        glow.addColorStop(0, rgba(beam, 0.03 * strength));
        glow.addColorStop(1, rgba(beam, 0.006 * strength));
        const a = wedge.top * wide, b = wedge.foot * wide, top = Math.round(wedge.x);
        poly(c, [[top - a, -1], [top + a, -1], [x + b, y], [x - b, y]].map(([u, v]) => [Math.round(u), v]), glow);
      }
      c.restore();
    },
    /** How much of the beam's light reaches a point in the air, from 0 to 1. */
    inside(x, y) {
      if (y >= at.y || strength < 0.01) return 0;
      const k = Math.max(0, y) / at.y;
      const middle = wedge.x + (at.x - wedge.x) * k, half = wedge.top + (wedge.foot - wedge.top) * k;
      return clamp(1 - Math.abs(x - middle) / half) * strength * (1 - 0.6 * k);
    },
  };
}
