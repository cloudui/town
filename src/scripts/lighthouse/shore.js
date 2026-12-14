// The view back across the water. Work in quay coordinates, then round the
// projected corners once, where they meet the native pixel grid.
import { mk, R, rng } from "../pixel.js";
import { cream, honey, light, line, oval, pick, poly } from "../harbor/pixels.js";
import { pierFir } from "../christmas/tree.js";

const round = Math.round;

// Undo the two 2:1 ground axes in harbor/street.js. The seawall runs along
// y = 326 - x/2. 'along' increases toward the lighthouse, 'out' toward the bay.
const ground = (x, y) => [326 + x / 2 - y, x / 2 + y - 326];

// Front corner, width, depth, eaves and rise from harbor/buildings.js.
// From this end we see the east gables. The clock faces away from us.
const street = [
  [...ground(46, 238), 90, 48, 52, 22, "slate"],
  [...ground(174, 176), 82, 56, 62, 26, "clay"],
  [...ground(302, 131), 60, 52, 49, 19, "jade"],
];

function camera({ W, horizon }) {
  // A 3:4 bearing looks back along the seawall. Pull the eye seaward to see
  // past the workshop. A level camera keeps walls vertical, with a small
  // vertical compression to fit the map's tall houses into the skyline.
  // Leave a channel for the moon's reflection on a phone.
  const scale = Math.min(0.6, W / 520);
  const center = W - round(Math.min(224 * scale, W * 0.385));
  return (along, out, up = 0) => {
    const a = along - 262, b = out + 18;
    const depth = 0.8 * a + 0.6 * b;
    const k = scale * 400 / (400 - depth);
    return [center + round((0.6 * a - 0.8 * b) * k), horizon + round((115 - up) * 0.84 * k)];
  };
}

// The street and pier share the same vanishing points. All outlines, windows,
// awnings, posts and their shadows use the same projection as their support.
function forms(c, project) {
  const edge = (a, b, color, thickness = 1) => line(c, ...project(...a), ...project(...b), color, thickness);
  const face = (color, ...points) => poly(c, points.map(pt => project(...pt)), color);
  return { c, project, edge, face };
}

// A few pixels of glass per light. Keep the cold side of each house in
// shadow and let neighboring windows share a pool on the plaster.
function glass(c, x, y, w, h, lit, p) {
  const [edge, pane, core] = p.brightGlass;
  if (!lit) {
    R(c, x, y, w, h, p.stone[1]);
    R(c, x, y + 1, w, h - 1, p.slate[1]);
    return;
  }
  R(c, x - 1, y - 1, w + 2, h + 2, p.stone[1]);
  R(c, x, y, w, h, edge);
  R(c, x, y + 1, w, h - 1, pane);
  if (lit > 1) R(c, x, y + 1, Math.max(1, w - 1), Math.max(1, h - 2), core);
  if (w > 3) R(c, x + (w >> 1), y, 1, h, p.clay[1]);
  light(c, x + (w >> 1), y + (h >> 1), w + 8, h + 7, "#ff8040", lit * 0.21);
}

function house(scene, p, [a, b, w, d, h, rise, material], distant = false) {
  const { c, project, edge, face } = scene;
  const r = rng(a * 613), roof = p[material], snow = p.winter.snow;
  const end = a + w, back = b - d, mid = b - d / 2, high = h + rise;
  const { facade, side, ink } = p.lookout.quay;
  const library = material === "clay", shop = material === "jade";
  const [left, bottom] = project(a, b), [corner] = project(end, b, h);
  const span = corner - left, small = span < 23;
  const panes = (id, floor, lit, width = 8, height = 11) => {
    const [x, y] = project(a + id, b, floor);
    const [u, v] = project(a + id + width, b, floor - height);
    glass(c, x, y, Math.max(1, u - x - 1), Math.max(2, v - y - 1), lit, p);
  };

  face(side, [end, b], [end, back], [end, back, h], [end, mid, high], [end, b, h]);
  face(facade, [a, b], [end, b], [end, b, h], [a, b, h]);
  edge([a, b, h], [end, b, h], ink, small ? 2 : 3);
  edge([end, b, h], [end, b], ink);
  edge([a, b, 1], [end, b, 1], ink, 2);
  edge([end, b, 1], [end, back, 1], ink, 2);
  if (!distant) {
    edge([a, b, 30], [end, b, 30], p.library[2]);
    edge([end, b, 30], [end, back, 30], ink);
    edge([end, b, 29], [end, back, 29], p.slate[1]);
    // Window groups follow the originals. Lose the frames first at a distance.
    if (library) {
      for (const [x, lit] of [[8, 1], [25, 2], [49, 0], [66, 1]]) panes(x, h - 11, lit, 9, 15);
      panes(6, 21, 2, 21, 15);
      panes(38, 20, 1, 8, 16);
      panes(55, 21, 2, 21, 15);
    } else if (shop) {
      for (const x of [6, 20, 36, 48]) panes(x, h - 8, x === 20 || x === 48 ? 1 : 0, 7, 9);
      panes(6, 21, 2, 24, 14);
      panes(42, 21, 1, 10, 17);
    } else {
      for (const x of [6, 36, 66]) {
        panes(x, h - 8, x === 36 ? 0 : 1, 9, 12);
        panes(x, 20, 1, 17, 13);
      }
    }
    // Deep, cool gables, with a little reflected light under the verge.
    for (const offset of [0.26, 0.67]) {
      const [x, y] = project(end, b - d * offset, h - 11);
      const [u, v] = project(end, b - d * offset - 9, h - 24);
      glass(c, x, y, Math.max(1, u - x), Math.max(2, v - y), offset > 0.5 && !library ? 1 : 0, p);
    }
    if (!small) {
      const awnings = library ? [[3, 26], [52, 26]] : shop ? [[3, 34]] : [[2, 26], [32, 26], [62, 26]];
      for (const [start, width] of awnings) {
        const u = a + start, v = u + width;
        const fabric = shop ? p.jade : library ? p.clay : p.slate;
        face(fabric[3], [u, b, 30], [v, b, 30], [v, b + 7, 24], [u, b + 7, 24]);
        edge([u, b + 7, 24], [v, b + 7, 24], fabric[4], 2);
        for (let x = u + 4; x < v; x += 8) edge([x, b, 29], [x, b + 7, 23], p.quay[7]);
      }
    }
    // A few points of the holiday garlands survive the crossing.
    for (let i = 4; i < w; i += 9) {
      const [x, y] = project(a + i, b + 4, h - 3);
      R(c, x, y, 1, 1, pick(r, p.winter.bulbs));
    }
    light(c, round((left + corner) / 2), bottom, span, 9, "#ff7941", 0.26);
  } else {
    for (let i = 6; i < w - 9; i += 18) if (r() < 0.55) {
      const [x, y] = project(a + i, b, h - 10);
      R(c, x, y, 2, 3, pick(r, [p.quay[7], honey, p.tower[5]]));
    }
  }

  // A cap of snow follows the roof plane and breaks at the dormers.
  const l = a - 4, e = end + 4;
  face(roof[2], [l, mid, high], [e, mid, high], [e, b + 4, h], [l, b + 4, h]);
  const slope = (u, k) => [u, mid + k * (d / 2 + 4), high - rise * k];
  for (let i = 0; i < span; i++) {
    const u = l + r() * (w + 2), k = r() * 0.84 + 0.1;
    edge(slope(u, k), slope(u + 4, k), pick(r, [roof[1], roof[3]]));
  }
  edge([l, b + 4, h], [e, b + 4, h], ink, 2);
  edge([e, mid, high], [e, b + 4, h], ink, 2);
  edge([e, mid, high], [e, back - 4, h], ink, 2);
  face(snow[1], slope(l, 0), slope(e, 0), slope(e, 0.33), slope(l, 0.33));
  edge([l, mid, high], [e, mid, high], snow[3]);
  for (let i = 0; i < w; i += 7) {
    const k = 0.3 + r() * 0.15;
    edge(slope(l + i, k), slope(l + i + 7, k), snow[1]);
  }
  edge([l, b + 4, h], [e, b + 4, h], snow[2]);
  edge([e, mid, high], [e, b + 4, h], snow[2]);
  edge([e, mid, high], [e, back - 4, h], snow[1]);
  if (!distant && !small) {
    const dormers = shop ? [] : library ? [37, 63] : [12, 44, 76];
    for (const id of dormers) {
      const [x, y] = project(...slope(a + id, 0.75));
      R(c, x - 2, y - 3, 5, 5, ink);
      line(c, x - 3, y - 3, x, y - 5, snow[2]);
      line(c, x, y - 5, x + 2, y - 3, snow[2]);
      glass(c, x - 1, y - 3, 2, 3, id === 63 || id === 44 ? 0 : 1, p);
    }
    const chimneys = shop ? [31, 44] : library ? [35] : [];
    for (const id of chimneys) {
      const [x, y] = project(a + id, mid, high);
      const size = shop && id === 44 ? 5 : 7;
      R(c, x, y - size, 4, size + 2, p.brick[1]);
      R(c, x, y - size, 2, size + 2, p.brick[0]);
      R(c, x - 1, y - size, 6, 2, ink);
      R(c, x - 1, y - size, 6, 1, snow[2]);
    }
  }
}

// Garden crowns overlap the blank ends of the houses. Group light and
// shadow into clumps big enough to read from across the water.
function garden({ c, project }, p, u, v, size) {
  const [x, y] = project(u, v), [, top] = project(u, v, size);
  const s = Math.max(2, round((y - top) * 0.53));
  const r = rng(33 * u + v), { leaves } = p.lookout.quay;
  oval(c, x, y, s, Math.max(1, s >> 2), "#16152f82");
  R(c, x - 1, top, 2, y - top, p.stone[1]);
  for (let i = 0; i < 13; i++) {
    const dx = round((r() - 0.5) * 1.5 * s);
    const dy = round((r() - 0.5) * s + Math.abs(dx * 0.6));
    const w = Math.ceil(s * (0.23 + 0.35 * r()));
    oval(c, x + dx, top + dy, w, w, leaves[0]);
    oval(c, x + dx, top + dy - 2, w, w - 1, pick(r, leaves.slice(1)));
    if (dy <= 0) line(c, x + dx - (w >> 1), top + dy - w, x + dx + w - 1, top + dy - w - 1, p.winter.snow[2], 2);
  }
}

function jetty(scene, p, lamp) {
  const { c, project, face, edge } = scene;
  const [u, v] = ground(328, 281), end = u + 68, r = rng(208);
  const { ink } = p.lookout.quay;
  face(ink, [u, v], [end, v], [end, v, -13], [u, v, -13]);
  face(ink, [end, 0], [end, v], [end, v, -13], [end, 0, -13]);
  face(p.pier[2], [u, 0], [end, 0], [end, v], [u, v]);
  for (let j = 2; j < v; j += 6) {
    edge([u, j], [end, j], pick(r, [p.pier[0], p.quay[5], p.pier[3]]), 1);
  }
  for (const [a, b] of [[[u, v], [end, v]], [[end, 0], [end, v]]]) {
    edge(a, b, p.pier[0], 3);
    edge(a, b, p.winter.snow[2]);
  }
  for (let i = 0; i <= 6; i++) {
    const [x, y] = project(end, i * 20);
    R(c, x - 1, y - 3, 2, 8, ink);
    R(c, x - 1, y - 4, 2, 1, p.winter.snow[2]);
  }
  lamp(243, 235, 14);
  // The bench is empty while the two of them are up in the tower.
  const [bx, by] = project(...ground(345, 255));
  R(c, bx - 4, by - 3, 9, 3, p.pier[0]);
  R(c, bx - 4, by - 4, 9, 1, p.winter.snow[2]);
  lamp(321, 273, 14);
  lamp(388, 247, 14);
  const [x, y] = project(...ground(pierFir.x, pierFir.y));
  const h = y - project(...ground(pierFir.x, pierFir.y), pierFir.height)[1];
  oval(c, x, y, round(h * 0.36), 2, ink);
  light(c, x, y, 16, 5, honey, 0.45);
  for (let j = 0; j < 4; j++) {
    const w = round((0.12 + j * 0.06) * h), b = y - round(h * (0.61 - j * 0.2));
    poly(c, [[x, b - round(h * 0.4)], [x + w + 1, b], [x - w, b]], p.winter.fir[1]);
    poly(c, [[x, b - round(h * 0.4)], [x + 1, b - 2], [x - w, b - 1]], p.winter.fir[2]);
    line(c, x - w + 1, b - 1, x + 1, b - 3, p.winter.snow[2]);
    for (let i = 1 - w; i < w; i += 3) {
      const y = b - 1 - round(Math.abs(i) / 4);
      const color = pick(r, p.winter.bulbs);
      R(c, x + i, y, 1, 1, color);
      light(c, x + i, y, 3, 3, color, 0.45);
    }
  }
  line(c, x - 2, y - h - 1, x + 2, y - h - 1, cream);
  R(c, x, y - h - 3, 1, 5, cream);
  light(c, x, y - h - 1, 9, 9, honey, 0.89);
}

// The cruiser sits between the tower and the jetty, bow toward open water.
function cruiser({ c, project, face, edge }, p) {
  const hull = [[304, 101, -7], [288, 87, -7], [288, 26, -7], [317, 26, -7], [317, 86, -7], [313, 96, -7]];
  face(p.cruiser[1], ...hull.map(([a, b, h]) => [a, b, h - 7]));
  face(p.winter.snow[2], ...hull);
  edge(hull[1], hull[0], p.cruiser[3]);
  for (let i = 3; i < hull.length; i++) {
    const next = hull[(i + 1) % hull.length];
    edge(hull[i], next, p.cruiser[2], 3);
    edge(hull[i], next, p.cruiser[3]);
  }
  // Dark windscreen across the bow and a lit cabin window astern.
  face(p.cruiser[4], [293, 81, -6], [317, 81, -6], [314, 73, 9], [293, 73, 9]);
  face(p.cruiser[6], [317, 81, -6], [317, 42, -6], [314, 42, 9], [314, 73, 9]);
  face(p.cruiser[1], [295, 79, -3], [315, 79, -3], [313, 73, 7], [295, 73, 7]);
  edge([304, 74, 8], [304, 79, -3], p.cruiser[6]);
  face(p.cruiser[1], [317, 76, -2], [317, 44, -2], [314, 44, 7], [314, 71, 7]);
  face(honey, [317, 54, -2], [317, 45, -2], [314, 45, 7], [314, 54, 7]);
  for (const n of [55, 65]) edge([314, n, 7], [317, n, -2], p.cruiser[6]);
  face(p.winter.snow[3], [292, 77, 9], [316, 77, 9], [316, 41, 9], [292, 41, 9]);
  edge([316, 77, 9], [316, 41, 9], p.cruiser[3]);
  const [x, y] = project(315, 51, 10);
  R(c, x, y - 4, 1, 5, p.stone[2]);
  R(c, x, y - 5, 1, 1, cream);
  light(c, x, y + 5, 9, 9, honey, 0.38);
}

// At this scale the phone booth, stall and snowman are patches of color.
function streetDetails({ c: ctx, project }, p) {
  const { ink } = p.lookout.quay;
  const [bx, by] = project(...ground(156, 225));
  const [, bt] = project(...ground(156, 225), 42);
  const bw = round((by - bt) / 3);
  oval(ctx, bx, by, bw + 2, 2, ink);
  R(ctx, bx - bw, bt, bw * 2, by - bt, p.winter.red[0]);
  R(ctx, bx - bw, bt, bw, by - bt, p.winter.red[1]);
  R(ctx, bx - bw, bt, bw * 2, 1, p.winter.snow[2]);
  R(ctx, bx - bw + 1, bt + 3, bw - 1, round((by - bt) * 0.5), p.brightGlass[0]);
  R(ctx, bx + 1, bt + 4, 1, by - bt - 6, p.winter.red[1]);
  light(ctx, bx - bw, bt + 6, 7, 10, honey, 0.31);

  const [tx, ty] = project(...ground(265, 171)), [, tt] = project(...ground(265, 171), 40);
  const width = round((ty - tt) * 0.53);
  oval(ctx, tx, ty, width, 2, "#14142b9d");
  R(ctx, tx, tt, 1, ty - tt, ink);
  R(ctx, tx - width + 2, ty - 5, 2 * width - 4, 6, ink);
  R(ctx, tx - width + 3, ty - 5, 2 * width - 6, 5, p.canvas[2]);
  R(ctx, tx - width + 4, ty - 4, width - 4, 4, p.canvas[0]);
  R(ctx, tx - width + 5, ty - 4, 2, 2, p.brightGlass[1]);
  R(ctx, tx - width + 2, ty - 6, 2 * width - 4, 1, p.canvas[3]);
  R(ctx, tx + 1, ty - 8, 3, 2, p.winter.fir[4]);
  R(ctx, tx, tt - 3, 1, 3, p.canvas[1]);
  for (let i = -width; i <= width; i++) {
    const h = round(2 + width * 0.48 * Math.cos(i / width * 1.57));
    R(ctx, tx + i, tt + 5 - h, 1, h, Math.floor(i / 3) % 2 ? p.canvas[0] : p.brightGlass[1]);
  }
  light(ctx, tx, tt + 3, width + 3, 8, honey, 0.42);

  const [sx, sy] = project(...ground(364, 133));
  const snow = p.winter.snow;
  if (ctx.canvas.width < 277) {
    oval(ctx, sx, sy - 2, 3, 3, snow[1]);
    oval(ctx, sx, sy - 7, 2, 2, snow[2]);
    R(ctx, sx - 2, sy - 6, 5, 1, p.winter.red[2]);
    R(ctx, sx - 3, sy - 10, 6, 2, ink);
    return;
  }
  oval(ctx, sx, sy, 6, 2, ink);
  oval(ctx, sx, sy - 4, 4, 4, snow[1]);
  oval(ctx, sx - 1, sy - 5, 3, 3, snow[2]);
  oval(ctx, sx, sy - 10, 3, 3, snow[2]);
  R(ctx, sx - 3, sy - 8, 7, 1, p.winter.red[2]);
  R(ctx, sx - 3, sy - 13, 7, 1, ink);
  R(ctx, sx - 2, sy - 11, 1, 1, p.slate[1]);
  R(ctx, sx - 2, sy - 15, 4, 2, ink);
  R(ctx, sx - 1, sy - 5, 1, 1, p.slate[0]);
  light(ctx, sx + 2, sy - 8, 9, 10, honey, 0.22);
}

export function shoreline(p, geo, lights) {
  const { W, H, horizon } = geo, project = camera(geo);
  const shore = mk(W, H), ctx = shore.getContext("2d"), scene = forms(ctx, project);
  const { edge, face } = scene, { ink } = p.lookout.quay, r = rng(908);
  const lamp = (u, v, h) => {
    const [a, b] = ground(u, v);
    const [x, y] = project(a, b), [, top] = project(a, b, h);
    const size = y - top > 13 ? 3 : 2;
    // Dim the lamp behind the star so the star stays legible.
    ctx.globalAlpha = (u === 95 ? 0.33 : 1) * Math.min(1, W / 275);
    R(ctx, x, top, 1, y - top, ink);
    R(ctx, x - 2, top - 3, 5, 6, p.post[0]);
    R(ctx, x - 2, top - 3, 5, 1, p.winter.snow[2]);
    R(ctx, x - 1, top - 2, 3, 4, honey);
    R(ctx, x - 1, top - 1, size, 3, cream);
    light(ctx, x, top, 14, 14, "#ff8047", 0.5);
    light(ctx, x, top, 6, 6, "#ffb26a", 0.42);
    light(ctx, x, y, 17, 6, "#ff944a", 0.56);
    if (h < 20) R(ctx, x, top + 2, 1, y - top - 2, ink);
    ctx.globalAlpha = 1;
    lights.push([x, y, h > 15 ? 28 : 36, honey]);
  };

  // Trees on the headland rise behind the row of roofs. Let the distant
  // coastline disappear into the same violet haze as the hills.
  const start = -88;
  const [toe, foot] = project(start, 0);
  let hill = 0;
  for (let x = toe; x < W; x++) {
    const t = (x - toe) / (W - toe);
    hill = hill * 0.91 + (r() - 0.5) * 2;
    const rise = (foot - horizon + 15) * Math.min(1, 1.85 * t ** 0.77);
    const y = foot - round(rise + 3 * Math.sin((x - toe) / 11) + hill);
    R(ctx, x, y, 1, foot - y, p.lookout.haze[3]);
    if (r() < 0.06) R(ctx, x, y + 11, 1, 1, pick(r, [honey, p.quay[7]]));
  }
  // The far end tapers into the park. The nearer end turns away behind
  // the workshop, exposing the short return wall above the water.
  face(ink, [start, 0, -15], [410, 0, -15], [410, -380, -15], [start, -380, -15]);
  face(p.paving[0], [start, 0], [410, 0], [410, -380], [start, -380]);
  edge([start, 0], [410, 0], p.winter.snow[2]);
  edge([410, 0], [410, -360], p.slate[1]);
  edge([410, 0, -4], [410, -360, -4], p.slate[0]);
  edge([start, 0, -4], [410, 0, -4], p.stone[3]);
  edge([start, 0, -11], [410, 0, -11], p.stone[2]);
  for (let i = 37; i < 409; i += 17) {
    if (i >= 209 && i < 277) continue;
    const [x, y] = project(i, 0);
    R(ctx, x, y - 3, 1, 5, ink);
    R(ctx, x, y - 4, 1, 1, p.winter.snow[3]);
  }
  for (let i = start; i < 410; i += 11) edge([i, 0, -4], [i + 8, 0, -4], pick(r, [p.quay[1], p.stone[2]]));
  for (let u = start; u < 421; u += 18) garden(scene, p, u, -178, 45 + round(r() * 36));
  for (const [x, y, w] of [[25, 97, 52], [82, 68, 54], [130, 48, 70]]) {
    house(scene, p, [...ground(x, y), w, 52, 54, 20, "slate"], true);
  }
  ctx.globalCompositeOperation = "source-atop";
  R(ctx, 0, 0, W, H, "#25294e69");
  ctx.globalCompositeOperation = "source-over";
  for (const u of [start, -60, -29, 1, 33, 55, 82, 102]) garden(scene, p, u, -35, 34 + round(r() * 22));
  garden(scene, p, start + 9, -7, 21);
  garden(scene, p, ...ground(117, 143), 44);
  garden(scene, p, 381, -142, 41);
  garden(scene, p, 402, -117, 38);
  for (const item of street) house(scene, p, item);
  for (const [u, v, s] of [[273, 125, 14], [382, 107, 26]]) garden(scene, p, ...ground(u, v), s);
  streetDetails(scene, p);
  for (const [u, v] of [[95, 262], [181, 232], [321, 157], [391, 120]]) lamp(u, v, 35);

  // Haze recedes along the street. The pier projects in front of the
  // farthest shop, so paint the pier and boat in the clearer air last.
  ctx.globalCompositeOperation = "source-atop";
  const mist = ctx.createLinearGradient(project(0, 0)[0], 0, project(410, 0)[0], 0);
  mist.addColorStop(0, "#30395f53");
  mist.addColorStop(1, "#1b224500");
  R(ctx, 0, 0, W, H, mist);
  ctx.globalCompositeOperation = "source-over";
  jetty(scene, p, lamp);
  cruiser(scene, p);

  ctx.globalCompositeOperation = "source-atop";
  R(ctx, 0, 0, W, H, "#1b224516");
  return shore;
}
