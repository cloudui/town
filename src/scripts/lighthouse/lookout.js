// The view from the lighthouse gallery, from behind and a little above whoever
// sits on it. Owns the scene's own canvas: the sky, the real night harbor a
// third its size across the water, the round deck and its rail, the snow, and
// where everyone sits. The town is the harbor's own drawing, never a copy.
import { mk, R, rng } from "../pixel.js";
import { P } from "../palette.js";
import { buildHarbor } from "../harbor/index.js";
import { light, pick } from "../harbor/pixels.js";

// The harbor is drawn wide enough to take in the wooded shore, then shrunk as
// one picture. Each far pixel is the average of a 3 × 3 block, pulled toward
// its brightest pixel so that lamps and windows stay crisp points.
const shrinkBy = 3;
const farView = { W: 1020, H: 408, ox: 240, oy: 60 };
const horizonRow = farView.oy / shrinkBy; // the row of the far picture that sits on the horizon
const townMiddle = 215;                   // map x that the view centers on

const clamp = k => Math.min(1, Math.max(0, k));

// How far the wooded hill behind the town rises above the horizon at each
// column of the far picture. It comes down to the water before the land ends
// on the right, and runs out along a dark headland on the left.
function hill(col) {
  const mx = col * shrinkBy - farView.ox;
  let h = mx > 322 ? 0 : mx > 190 ? (322 - mx) * 0.13 : mx > -70 ? 17 : Math.max(0, 17 - (-70 - mx) * 0.026);
  if (h > 2) h += 1.6 * Math.sin(col * 0.11) + 1.1 * Math.sin(col * 0.31 + 2);
  return Math.max(0, Math.round(h));
}
// West of the mall the real shore would run on toward the camera. Here it turns
// away instead, along the harbor's other ground axis, and reaches the horizon:
// one row up for every two columns. Past `cape` the land is only a dark shape.
const cape = 30, capeRow = 126;
const shore = col => (col < cape ? capeRow - Math.round((cape - col) / 2) : 1e9);

function shrink(map) {
  const n = shrinkBy, w = map.width / n, h = map.height / n;
  const from = map.getContext("2d").getImageData(0, 0, map.width, map.height).data;
  const small = mk(w, h), c = small.getContext("2d"), img = c.createImageData(w, h), px = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let r = 0, g = 0, b = 0, top = -1, tr = 0, tg = 0, tb = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = ((y * n + j) * map.width + x * n + i) * 4;
      const glow = 0.5 * from[k] + 0.4 * from[k + 1] + 0.1 * from[k + 2];
      r += from[k]; g += from[k + 1]; b += from[k + 2];
      if (glow > top) { top = glow; tr = from[k]; tg = from[k + 1]; tb = from[k + 2]; }
    }
    r /= n * n; g /= n * n; b /= n * n;
    const hot = 0.65 * clamp((top - 150) / 70), k = (y * w + x) * 4;
    px[k] = r + (tr - r) * hot;
    px[k + 1] = g + (tg - g) * hot;
    px[k + 2] = b + (tb - b) * hot;
    px[k + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return small;
}

// The far picture twice: as bright as the harbor, for the pool of the beam, and
// a step back into the night for everything else. Both fade out at their edges
// and under the ridge of the hill, so the picture has no frame.
function farTown() {
  const full = shrink(buildHarbor(farView)), w = full.width, h = full.height;
  const fc = full.getContext("2d"), a = fc.getImageData(0, 0, w, h), px = a.data;
  const dim = mk(w, h), dc = dim.getContext("2d"), b = dc.createImageData(w, h), dx = b.data;
  // Open water well away from the town gives the tone for the rest of the bay.
  const sea = [0, 0, 0];
  let count = 0;
  for (let y = 70; y < 120; y++) for (let x = 262; x < 318; x++, count++) for (let i = 0; i < 3; i++) sea[i] += px[(y * w + x) * 4 + i];
  for (let i = 0; i < 3; i++) sea[i] /= count;
  const mist = [sea[0] * 0.8, sea[1] * 0.82, sea[2] * 0.9];
  const wood = [0, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y * w + x) * 4, top = Math.max(0, horizonRow - hill(x));
    const alpha = y >= shore(x) ? 0 : clamp((y - top) / 5) * clamp((w - 1 - x) / 24) * clamp((h - 1 - y) / 16);
    // Lamps, windows and the warm plaster beside them keep their strength.
    const lit = clamp((0.62 * px[k] + 0.38 * px[k + 1] - 104) / 70), lost = 1 - lit;
    for (let i = 0; i < 3; i++) dx[k + i] = (px[k + i] + (mist[i] - px[k + i]) * 0.3 * lost) * (1 - 0.16 * lost);
    px[k + 3] = dx[k + 3] = Math.round(alpha * 255);
  }
  // The hill and the headland take the color of the woods at the hill's foot.
  count = 0;
  for (let y = 8; y < 16; y++) for (let x = 50; x < 110; x++, count++) for (let i = 0; i < 3; i++) wood[i] += dx[(y * w + x) * 4 + i];
  for (let i = 0; i < 3; i++) wood[i] *= 0.66 / count;
  // The woods west of the town sink into that shape before the cape. Lamps
  // out there still show.
  for (let y = 0; y < h; y++) for (let x = 0; x < cape + 62; x++) {
    const k = (y * w + x) * 4, far = clamp((cape + 62 - x) / 62) ** 0.8;
    const lit = clamp((0.62 * px[k] + 0.38 * px[k + 1] - 104) / 70) * clamp((x - cape) / 26);
    const gone = far * (1 - 0.8 * lit);
    for (let i = 0; i < 3; i++) {
      px[k + i] += (wood[i] - px[k + i]) * gone;
      dx[k + i] += (wood[i] - dx[k + i]) * gone;
    }
  }
  fc.putImageData(a, 0, 0);
  dc.putImageData(b, 0, 0);
  const tone = ([r, g, bl], k = 1) => `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(bl * k)})`;
  return { full, dim, w, h, water: k => tone(sea, k), hill: tone(wood) };
}

/** Map coordinates in the harbor to a spot in the far picture. */
const across = (mx, my) => [(mx + farView.ox) / shrinkBy, (my + farView.oy) / shrinkBy];

export function createLookout(canvas) {
  const ctx = canvas.getContext("2d"), p = P.night, tones = p.lookout;
  let far = null, back = null, front = null, geo = null, flakes = [], sparks = [], stars = [];

  /**
   * Fit the canvas to the window at the harbor's own pixel size and paint the
   * still layers. `clear` is how many CSS pixels the dialogue box takes up at
   * the foot of the frame. Everyone sits above it.
   */
  function layout(clear) {
    const { clientWidth: vw, clientHeight: vh } = canvas.parentElement;
    const S = Math.max(vh / 374, Math.min(vh / 306, vw / 512));
    const W = Math.ceil(vw / S), H = Math.ceil(vh / S);
    canvas.width = W; canvas.height = H;
    canvas.style.width = W * S + "px";
    canvas.style.height = H * S + "px";
    ctx.imageSmoothingEnabled = false;
    far ??= farTown();

    const cx = W >> 1;
    const box = Math.ceil(clear / S);
    const hz = 36 + Math.round((H - 306) * 0.42);
    const rx = Math.round(Math.min(228, Math.max(116, W * 0.42))), ry = rx >> 1;
    // On a very short window the town comes first and the box overlaps the boards.
    const yE = Math.max(H - box - 22, Math.min(H - 30, hz + 118)), yc = yE + ry;
    // The far edge of the round deck, seen from the harbor's own height: twice as wide as deep.
    const edge = x => yE + Math.round(ry * (1 - Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2))));
    const railHeight = 13;
    const fx = cx - 8 - Math.round(across(townMiddle, 0)[0]), fy = hz - horizonRow;
    geo = {
      W, H, S, cx, hz, rx, ry, yE, yc, edge, railHeight, far: { x: fx, y: fy },
      /** A spot in the harbor's map, as it appears across the water. */
      spot(mx, my) {
        const [x, y] = across(mx, my);
        return { x: fx + x, y: fy + y };
      },
      seats: {
        keeper: { x: cx - 16, y: yE + 5 },
        keepercat: { x: cx + 15, y: yE + 6 },
        gull: { x: cx + Math.min(84, Math.round(W * 0.36)), y: 0 },
      },
    };
    geo.seats.gull.y = edge(geo.seats.gull.x) - railHeight;
    paintBack();
    paintFront();
    seed();
  }

  function paintBack() {
    const { W, H, cx, hz, far: at } = geo;
    back = mk(W, H);
    const c = back.getContext("2d"), r = rng(611);
    const [high, low, glow] = tones.sky;
    const sky = c.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, high);
    sky.addColorStop(0.6, low);
    sky.addColorStop(1, glow);
    R(c, 0, 0, W, hz, sky);
    stars = [];
    for (let i = 0; i < (W * hz) / 330; i++) {
      const x = (r() * W) | 0, y = (r() * (hz - 4)) | 0, bright = r() > 0.86;
      c.globalAlpha = bright ? 0.9 : 0.25 + r() * 0.35;
      R(c, x, y, 1, 1, tones.star[bright ? 1 : 0]);
      if (bright && r() > 0.5) stars.push({ x, y, phase: r() * 6.28 });
    }
    c.globalAlpha = 1;
    // A waning moon out over the open sea.
    const mx = cx + Math.round(Math.min(W * 0.33, 168)), my = Math.max(11, hz - 24);
    light(c, mx, my, 19, 19, tones.moon[1], 0.2);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      // A disc with a second disc bitten out of its left side.
      if (i * i + j * j < 20.5 && (i + 3) ** 2 + (j + 1) ** 2 >= 15) R(c, mx + i, my + j, 1, 1, tones.moon[0]);
    }

    // Water to the foot of the frame, a shade deeper toward the lighthouse.
    const sea = c.createLinearGradient(0, hz, 0, H);
    sea.addColorStop(0, far.water(1.06));
    sea.addColorStop(0.3, far.water(1));
    sea.addColorStop(1, far.water(0.74));
    R(c, 0, hz, W, H - hz, sea);
    // Wavelets grow longer as they come nearer. Most of the bay stays empty.
    for (let i = 0; i < (W * (H - hz)) / 210; i++) {
      const depth = r() ** 0.8, y = hz + 2 + Math.floor(depth * (H - hz - 2));
      R(c, (r() * W) | 0, y, 1 + Math.floor(r() * (1 + depth * 7)), 1, pick(r, tones.wakes));
    }
    // The moon's road is a handful of cold dashes.
    for (let i = 0; i < 16; i++) {
      const depth = r(), y = hz + 3 + Math.floor(depth * 64), wide = 1 + Math.floor(depth * 4 * r());
      c.globalAlpha = 0.5 * (1 - depth) + 0.12;
      R(c, mx - 5 + Math.round((r() - 0.5) * (4 + depth * 12)), y, wide, 1, tones.moon[1]);
    }
    c.globalAlpha = 1;

    // The hill behind the town and the headland beside it, the town itself,
    // then a low far shore.
    c.fillStyle = far.hill;
    for (let x = 0; x < W; x++) {
      const col = x - at.x, h = hill(col), foot = col < 0 ? Math.max(0, shore(col) - horizonRow) : 0;
      if (h + foot) c.fillRect(x, hz - h, 1, h + foot);
    }
    c.drawImage(far.dim, at.x, at.y);
    for (let x = 0; x < W; x++) {
      const h = hill(x - at.x), low = 2 + Math.round(1.2 * Math.sin(x * 0.045 + 1) + 0.8 * Math.sin(x * 0.13));
      if (h < low) R(c, x, hz - low, 1, low, tones.shore);
    }
    // The lamp is overhead and out of sight. Its light spills in from the top.
    light(c, cx, -46, W * 0.5, 96, tones.beam, 0.16);
  }

  function paintFront() {
    const { W, H, cx, rx, ry, yE, yc, edge, railHeight } = geo;
    front = mk(W, H);
    const c = front.getContext("2d"), r = rng(89);
    // Boards run out from the lamp room to the edge, so their seams fan apart.
    const img = c.createImageData(W, H), px = img.data;
    const boards = tones.planks.map(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
    const seam = boards.pop();
    // Near the middle the boards are twice as wide, so the seams never crowd.
    const plank = (x, y, wide) => Math.floor((Math.atan2((x - cx) / rx, (yc - y) / ry) + 4) / (wide ? 0.17 : 0.085));
    const inner = 0.34, hub = 0.1;
    for (let x = 0; x < W; x++) {
      if (Math.abs(x - cx) > rx) continue;
      for (let y = edge(x); y < H; y++) {
        const far = Math.hypot((x - cx) / rx, (yc - y) / ry);
        if (y > yc && far > 1) continue; // past the side of the gallery
        const wide = far < inner, n = plank(x, y, wide);
        const joint = Math.abs(far - (wide ? inner : n % 3 === 0 ? 0.6 : n % 3 === 1 ? 0.82 : 0.71)) < 0.008;
        const tone = far < hub || n !== plank(x + 1, y, wide) || joint ? seam
          : boards[(n * 7 + (far > 0.71 ? 1 : 0)) % boards.length];
        px.set([...tone, 255], (y * W + x) * 4);
      }
    }
    c.putImageData(img, 0, 0);
    // How strongly the lamp reaches a point on the rim.
    const lit = x => clamp(1 - Math.abs(x - cx) / (rx * 0.8)) ** 1.4;
    const ramp = (colors, k) => colors[Math.min(colors.length - 1, Math.floor(k * colors.length))];
    // Shade the whole deck, then let the lamp pool on the boards around the two of them.
    c.globalCompositeOperation = "source-atop";
    R(c, 0, 0, W, H, tones.shade);
    light(c, cx, yE + Math.round(ry * 0.25), rx * 0.86, ry * 0.9, tones.pool, 0.42);
    light(c, cx, yE + 9, rx * 0.46, 30, tones.pool, 0.4);
    // The boards behind them fall back into the dark under the lamp room.
    const dusk = c.createLinearGradient(0, yE + Math.round(ry * 0.5), 0, yc + Math.round(ry * 0.2));
    dusk.addColorStop(0, "#0c092000");
    dusk.addColorStop(1, "#0c0920d0");
    c.fillStyle = dusk;
    c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "source-over";

    // The rim, column by column. Where the deck turns away each column covers
    // several rows, so the rail stays whole.
    const rim = [];
    for (let x = Math.max(0, cx - rx); x <= Math.min(W - 1, cx + rx); x++) {
      const y = edge(x), next = edge(x + (x < cx ? -1 : 1));
      if (y < H + railHeight) rim.push([x, y, Math.max(1, Math.min(next, H + railHeight) - y)]);
    }
    // Drifts are a few pixels long, so the snow reads as snow and not as noise.
    const drifted = (x, k) => Math.sin(x * 0.19 + k) + Math.sin(x * 0.071 + k * 2) > 0.25;
    // The toe board at the edge, with snow blown against it.
    for (const [x, y, run] of rim) {
      R(c, x, y - 1, 1, run + 2, tones.iron[0]);
      R(c, x, y - 1, 1, 1, ramp(tones.edge, lit(x)));
      if (drifted(x, 4)) R(c, x, y + run + 1, 1, 1, ramp(tones.drift, lit(x) * 0.8));
    }
    // A post every eleven degrees or so around the gallery, then the two bars.
    const posts = [];
    for (let k = -8; k <= 8; k++) {
      const x = Math.round(cx + rx * Math.sin((k * Math.PI) / 16));
      if (x >= 0 && x < W && edge(x) < H + railHeight) posts.push([x, edge(x), k]);
    }
    for (const [x, y, run] of rim) R(c, x, y - 7, 1, run, tones.iron[1]);
    for (const [x, y] of posts) {
      R(c, x, y - railHeight, 2, railHeight, tones.iron[0]);
      R(c, x, y - railHeight + 3, 1, railHeight - 5, tones.iron[1]);
    }
    for (const [x, y, run] of rim) {
      R(c, x, y - railHeight, 1, run + 1, tones.iron[0]);
      R(c, x, y - railHeight - 1, 1, 1, ramp(tones.edge, lit(x)));
      if (drifted(x, 1)) R(c, x, y - railHeight - 2, 1, 1, ramp(tones.drift, lit(x)));
    }
    // Fir swags and a few bulbs along the rail, clear of where everyone sits.
    const { fir, bulbs } = p.winter;
    for (let i = 0; i + 1 < posts.length; i++) {
      const [x0, y0, k] = posts[i], [x1, y1] = posts[i + 1];
      if (k > -4 && k < 2 || x1 - x0 < 9) continue;
      for (let x = x0 + 2; x < x1; x++) {
        const u = (x - x0) / (x1 - x0), y = Math.round(y0 + (y1 - y0) * u) - railHeight + 3 + Math.round(18 * u * (1 - u));
        R(c, x, y, 1, 3, fir[0]);
        R(c, x, y - (x % 3 === 0 ? 1 : 0), 1, 2, fir[2 + (x % 3)]);
        if ((x - x0) % 9 === 5) {
          const color = bulbs[(x0 + x) % 6];
          R(c, x - 1, y + 2, 3, 3, tones.iron[0]);
          R(c, x - 1, y + 2, 2, 2, color);
          R(c, x, y + 2, 1, 1, tones.moon[0]);
          light(c, x, y + 3, 7, 7, color, 0.34);
        }
      }
    }
  }

  // Snow, a few stars that breathe and the long reflections under the town's lamps.
  function seed() {
    const { W, H, hz } = geo, r = rng(733);
    flakes = Array.from({ length: Math.floor((W * H) / 640) }, () => ({ x: r() * W, y: r() * H, phase: r() * 6.28, depth: r() }));
    sparks = [];
    // The harbor paints a rippled pool under each waterfront lamp. From out
    // here each one trails a little further toward us, and shimmers.
    for (const [mx, my, tall] of [[391, 140, 37], [244, 250, 57], [320, 288, 40], [388, 260, 46], [179, 250, 39], [96, 294, 43]]) {
      const foot = geo.spot(mx, my + tall * 0.5), reach = tall * 0.45;
      for (let i = 0; i < reach / 3; i++) {
        const depth = (i + r()) / (reach / 3);
        sparks.push({
          x: Math.round(foot.x + (r() - 0.5) * (3 + depth * 5)), y: Math.round(foot.y + depth * reach),
          w: 1 + Math.floor(r() * (1 + depth * 2.4)), a: 0.42 * (1 - depth) + 0.08, phase: r() * 6.28, speed: 0.0011 + r() * 0.0014,
        });
      }
    }
    sparks = sparks.filter(s => s.y > hz);
  }

  return {
    ctx,
    layout,
    get geo() { return geo; },
    get far() { return far; },
    /** Everything beyond the rail. */
    distance(t, still) {
      ctx.globalAlpha = 1;
      ctx.drawImage(back, 0, 0);
      for (const { x, y, phase } of stars) {
        const k = still ? 1 : 0.5 + 0.5 * Math.sin(phase + t / 1700);
        if (k < 0.35) R(ctx, x, y, 1, 1, tones.sky[0]);
      }
      for (const s of sparks) {
        const k = still ? 0.8 : 0.55 + 0.45 * Math.sin(s.phase + t * s.speed);
        ctx.globalAlpha = s.a * k;
        R(ctx, s.x + (!still && k > 0.9 ? 1 : 0), s.y, s.w, 1, tones.pool);
      }
      ctx.globalAlpha = 1;
    },
    /** The deck and its rail. */
    deck() {
      ctx.drawImage(front, 0, 0);
    },
    /** Flakes fall past the camera. Those inside the beam catch its light. */
    snow(t, still, inBeam) {
      const { W, H } = geo, time = still ? 0 : t;
      for (const { x, y, phase, depth } of flakes) {
        const u = Math.floor((x + Math.sin(phase + time / 1500) * 6 + W - ((time * 0.004) % W)) % W);
        const v = Math.floor((y + time * (0.009 + depth * 0.018)) % H);
        const warm = inBeam(u, v);
        ctx.globalAlpha = Math.min(1, 0.2 + depth * 0.55 + warm * 0.5);
        R(ctx, u, v, depth > 0.86 ? 2 : 1, 1, warm > 0.3 ? tones.moon[0] : p.winter.frost);
      }
      ctx.globalAlpha = 1;
    },
  };
}
