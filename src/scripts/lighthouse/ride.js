// The boat and its passenger stay on top of the day-to-night dissolve. The
// snapshot underneath has neither of them, and the pier bench is already empty.
import { R, mk } from "../pixel.js";
import { state } from "../state.js";
import { sprite } from "../art.js";
import { P } from "../palette.js";
import { boatGull, boatHull, bow, mooring } from "../harbor/bay.js";
import { line, spriteGrid } from "../harbor/pixels.js";
import { gullPlumage, ropeGull, ropeGullGrid } from "../harbor/morning.js";

const clamp = k => Math.max(0, Math.min(1, k));
const ease = k => k * k * (3 - 2 * k);
const mix = (a, b, k) => Math.round(a + (b - a) * k);
const dock = { x: 447, y: 141 };
// A rowboat drifts. The crossing is short on the map, so give it time.
const hopMs = 1300, driftMs = 4800, climbMs = 1300;
const dockMs = hopMs + driftMs;
export const crossingMs = dockMs + climbMs;

// Lift off from the actual bow, easing into the light at the left end
// of the gallery. The close view picks up the last wingbeat and landing.
const flight = [
  [
    ".k...........k.", ".gh.........hg.", "..ghh..khhhkg..", "...gwh.kwkwhyY.",
    "....gwhhwwwk...", ".kkkggwwwwk....", "...kkwwwkk.....", ".....kkk.......",
  ],
  [
    "...............", "...............", ".......khhhkhgk", "khhhhh.kwkwhyY.",
    "..gwwwhhwwwk...", ".kkkggwwwwk....", "...kkwwwkk.....", ".....kkk.......",
  ],
  [
    "...............", "...............", ".......khhhk...", ".......kwkwhyY.",
    ".....hhhwwwk...", ".kkkhwwwwwgg...", "...hwwwwkk.gk..", "..hggkkk....gk.", ".kg..........k.",
  ],
];
function flyUp(c, [x, y], age) {
  const u = clamp(age / climbMs), beat = age / 300;
  const stroke = [0, 1, 2, 1][Math.floor(beat * 4) % 4];
  const dx = mix(x, 452 - dock.x, u * u);
  const dy = mix(y, 45 - dock.y, 1 - (1 - u) ** 1.85) + Math.round(Math.sin(beat * 2 * Math.PI));
  spriteGrid(c, dx - 7, dy - 8, flight[stroke], P.night.lookout.gull);
}

// The day gull's hop from the rope. Its body without the folded wing or the
// feet, and the near wing raised and lowered, in the rope gull's own colors.
const gliding = [
  ".......ooo..", "......owwwo.", "......owokwyy", "...oooowwwo.",
  "ooowwwwwwo..", ".owwwwwwwo..", "..owwwwwo...", "...ooooo....",
];
const wingUp = [".oo...", "oddo..", "odddo.", ".odddo", "..oddo", "...dd."];
const wingDown = ["..dd", ".ddd", "oddo", "oddo", "odo.", "oo.."];

// A quadratic curve leaves along the moored bow, then bends toward the
// island. Use its tangent for the heading, undoing the bay's 2:1 projection.
const bend = { x: 437, y: 191 };
function course(k) {
  const a = 1 - k;
  const x = a * mooring.x + k * bend.x, y = a * mooring.y + k * bend.y;
  const dx = a * bend.x + k * dock.x - x, dy = a * bend.y + k * dock.y - y;
  const angle = Math.atan2(2 * dy, dx) - Math.atan2(2 * (bend.y - mooring.y), bend.x - mooring.x);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  // The rim is four pixels above the water at the boat's center.
  const turn = (u, v) => [
    Math.round(u * cos - 2 * (v + 4) * sin),
    Math.round(u * sin / 2 + (v + 4) * cos) - 4,
  ];
  return { x: Math.round(x + k * dx), y: Math.round(y + k * dy), turn };
}

function wake(ctx, x, y, turn, k, sun) {
  const at = turn ?? ((u, v) => [u, v]);
  for (let i = 0; i < 13; i++) {
    const w = 19 - (i >> 1), d = Math.round(w * 0.4);
    const [u, v] = at(-w, -4 - d), [a, b] = at(w, -4 + d);
    ctx.globalAlpha = (0.81 - 0.04 * i) * (1 - sun * 0.64);
    line(ctx, u, v + 10 + i, a, b + 10 + i, P.night.waterShadow[2], 2);
    R(ctx, -9 + (i * 7) % 19, 6 + i, 4, 1, P.night.waterShadow[3]);
  }
  if (turn && k < 1) {
    // Let the ripples fall behind where the stern actually passed.
    for (let j = 0; j < 10; j++) {
      const age = (k * 4 + j / 10) % 1;
      const past = course(Math.max(0, k - age / 4));
      const side = j % 2 ? 1 : -1;
      const spread = side * (7 + 7 * age);
      const [u, v] = past.turn(-18 + spread, -13 - spread / 2);
      ctx.globalAlpha = Math.min(1, k * 5, (1 - k) * 5) * (1 - age) * 0.6;
      R(ctx, past.x - x + u - 2, past.y - y + v + 8, 4, 1, P.night.winter.frost);
    }
  }
  ctx.globalAlpha = 1;
}

export function crossing(scroller, sound) {
  const day = state.mode === "day";
  const left = scroller.scrollLeft;
  const nightBoat = sprite("rowboat", "night"), dayBoat = sprite("rowboat", "day");
  // Composite the daylight planks as one layer during the dissolve.
  const hull = mk(72, 48), pen = hull.getContext("2d");
  pen.translate(36, 24);
  let launched = false, airborne = false;
  sound.play(day ? "hop" : "wake");
  return (ctx, t, morning) => {
    const { W, H, S, ox, oy } = state;
    const hop = clamp(t / hopMs), k = ease(clamp((t - hopMs) / driftMs));
    // Dusk falls over the first two thirds of the drift.
    const sun = day ? 1 - ease(clamp((t - hopMs * 0.92) / (driftMs * 0.7))) : 0;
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
    const { x, y, turn } = course(k);
    ctx.translate(ox + x, oy + y);
    // A replacement PNG has a single painted heading.
    const heading = k > 0 && !nightBoat.custom && !(day && dayBoat.custom) ? turn : null;
    const perch = heading ? heading(...bow) : bow;
    wake(ctx, x, y, heading, k, sun);
    if (sun < 1) {
      if (nightBoat.custom) ctx.drawImage(nightBoat.canvas, nightBoat.x - mooring.x, nightBoat.y - mooring.y);
      else boatHull(ctx, P.night, heading);
      if (t < dockMs) boatGull(ctx, P.night, t > 180, perch);
      else {
        if (!airborne) sound.play("flutter");
        airborne = true;
        flyUp(ctx, perch, t - dockMs);
      }
    }
    if (sun > 0) {
      ctx.globalAlpha = sun;
      if (heading) {
        pen.clearRect(-36, -24, hull.width, hull.height);
        boatHull(pen, P.day, heading);
        ctx.drawImage(hull, -36, -24);
      } else ctx.drawImage(dayBoat.canvas, dayBoat.x - mooring.x, dayBoat.y - mooring.y);
      ctx.translate(
        mix(ropeGull[0] - x, perch[0], ease(hop)),
        mix(ropeGull[1] - y, perch[1], hop ** 2) - Math.round(14 * Math.sin(Math.PI * hop)),
      );
      if (hop < 0.08) ctx.scale(-1, 1);
      // In the air the feet tuck up and the near wing beats: up, level, down, level.
      const aloft = hop > 0.08 && hop < 0.94;
      const stroke = aloft ? [0, 1, 2, 1][Math.floor(t / 75) % 4] : 1;
      spriteGrid(ctx, -5, -9, stroke === 1 ? ropeGullGrid.slice(0, aloft ? -1 : undefined) : gliding, gullPlumage);
      if (stroke === 0) spriteGrid(ctx, -4, -10, wingUp, gullPlumage);
      if (stroke === 2) spriteGrid(ctx, -3, -5, wingDown, gullPlumage);
    }
    ctx.restore();
  };
}
