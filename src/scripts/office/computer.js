// A portable, sea-glass ITX with an exposed GPU and a tiny aquarium display.
import { R, rng } from "../pixel.js";
import { christmas } from "../season.js";
import { reduceMQ, state } from "../state.js";
import { oval, line, poly, ink, light, spriteGrid } from "../harbor/pixels.js";

const black = "#19192f";
export const pc = { x: 295, y: 39 };

// Stair-step the corners, keeping the rims one art pixel wide.
function shell(c, x, y, w, h, color) {
  R(c, x + 3, y, w - 6, h, color);
  R(c, x + 1, y + 1, w - 2, h - 2, color);
  R(c, x, y + 3, w, h - 6, color);
}

export function fan(c, x, y, phase, sheen = 0) {
  oval(c, x, y, 6, 6, black);
  oval(c, x, y, 5, 5, "#383952");
  const point = (a, r) => [x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r)];
  for (let i = 0; i < 6; i++) {
    const a = phase + (i * Math.PI) / 3;
    poly(c, [point(a, 1), point(a + 0.32, 5), point(a + 0.9, 5), point(a + 0.6, 2)], "#63657c");
    if (sheen) {
      c.globalAlpha = sheen;
      line(c, ...point(a + 0.32, 5), ...point(a + 0.7, 4), "#dfd5c9");
      c.globalAlpha = 1;
    }
  }
  oval(c, x, y, 2, 2, black);
  R(c, x - 1, y - 1, 2, 2, "#9497a6");
  R(c, x, y - 1, 1, 1, "#dfd5c9");
}

export function graphics(c, night) {
  // Brushed metal rails cross between the twin fans.
  const silver = night ? "#b6b3c6" : "#e0dad4";
  shell(c, 3, 7, 42, 19, "#405461");
  shell(c, 4, 8, 40, 17, black);
  for (let x = 16; x < 32; x += 2) R(c, x, 10, 1, 13, "#36364a");
  for (const d of [-1, 1]) {
    const x = 24 + d * 7;
    for (const y of [9, 23]) {
      line(c, 24 + d * 17, y, x, y, y === 9 ? silver : "#a6a5bb");
      line(c, x, y, 24, 16, "#757890", 2);
      line(c, x, y, 24, 16, silver);
    }
    R(c, 24 + d * 18, 10, 1, 13, "#83859a");
  }
}

export function computer(c, night, compact) {
  c.save();
  c.translate(pc.x, pc.y);
  if (!night) shell(c, 7, 5, 69, 29, "#60234048");
  else light(c, 52, 10, 46, 40, "#6bead3", 0.11);
  oval(c, 35, 35, 36, 2, "#381a336b");
  for (const x of [7, 54]) {
    R(c, x, 31, 8, 5, ink);
    R(c, x + 1, 32, 6, 3, "#ac6855");
  }
  // Fold the leather carry handle flat when the plush sits here.
  if (!compact) {
    R(c, 21, -7, 25, 5, ink);
    for (const x of [19, 43]) {
      R(c, x, -5, 5, 6, ink);
      R(c, x + 1, -5, 3, 6, "#bf6952");
    }
    R(c, 21, -6, 25, 3, "#bf6952");
    R(c, 23, -5, 21, 1, "#ffc785");
  }
  // Rounded enamel shell with a warm ivory face and a recessed power key.
  shell(c, 0, 0, 69, 34, ink);
  shell(c, 1, 1, 67, 32, night ? "#466172" : "#4c727a");
  shell(c, 1, 1, 66, 29, night ? "#7ea79e" : "#97cbb0");
  R(c, 4, 1, 58, 1, night ? "#b5cfb8" : "#f1f6c5");
  R(c, 1, 4, 1, 21, "#b0d5bd");
  R(c, 9, 4, 13, 1, "#53777a");
  R(c, 9, 5, 13, 1, "#d1dfb5");
  shell(c, 46, 1, 21, 31, night ? "#a1746b" : "#c58965");
  shell(c, 46, 1, 21, 29, night ? "#dbbfa0" : "#ffebbe");
  R(c, 49, 1, 15, 1, "#fff0c4");
  oval(c, 60, 25, 3, 3, "#764158");
  oval(c, 60, 25, 2, 2, "#f07d60");
  R(c, 59, 23, 2, 1, "#ffd895");
  for (const x of [49, 52]) R(c, x, 24, 2, 2, "#594253");
  shell(c, 48, 4, 17, 17, ink);
  shell(c, 49, 5, 15, 15, "#23546b");
  R(c, 49, 16, 15, 2, "#458e9b");
  R(c, 51, 18, 11, 1, "#6ecec0");
  graphics(c, night);
  if (night) {
    light(c, 56, 13, 21, 19, "#72ebe6", 0.25);
    light(c, 39, 34, 28, 6, "#8af6ce", 0.16);
  }
  c.restore();
}

const duck = [
  "...yyyy.....",
  "..ywwyyy....",
  "..yykyyy....",
  "ooyyyyyy...y",
  ".ooyyyyyyyyw",
  "...yyyywwyyy",
  "...yyyaayyy.",
  "....aaaaaa..",
];

const spinMs = 1700;
// Reach full speed a third of the way through, then coast back to idle.
const speed = t => 6.75 * t * (1 - t) ** 2;

// A little filtered air and the rising pitch of the motor. Only the GPU
// button starts audio, and closing the room cuts the sound short.
function whirr() {
  if (state.muted || !window.AudioContext) return;
  let audio;
  try { audio = new AudioContext(); } catch { return; }
  const rate = 22050, random = rng(315);
  const buffer = audio.createBuffer(1, Math.round(rate * spinMs / 1000), rate);
  const samples = buffer.getChannelData(0);
  let air = 0, angle = 0;
  for (let i = 0; i < samples.length; i++) {
    const power = speed(i / samples.length);
    air += (random() * 2 - 1 - air) * (0.09 + 0.18 * power);
    angle += 2 * Math.PI * (95 + 115 * power) / rate;
    samples[i] = power * (0.085 * air + 0.014 * Math.sin(angle));
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  source.start();
  source.onended = () => { if (audio.state !== "closed") audio.close(); };
  return audio;
}

export function setupComputer(office, redraw) {
  const button = office.querySelector(".gpu-fans");
  let start = -Infinity, still = 0, audio;
  const spinning = time => time - start < spinMs;
  button.onclick = () => {
    const now = performance.now();
    if (spinning(now)) return;
    start = now;
    audio = whirr();
    if (reduceMQ.matches) {
      still = still ? 0 : Math.PI / 6;
      redraw();
    }
  };
  return {
    spinning,
    draw(c, time, p) {
      const calm = reduceMQ.matches;
      const t = calm ? 1 : Math.min(1, Math.max(0, (time - start) / spinMs));
      // Integrate the speed curve for one whole extra turn, with no jump at either end.
      const turn = t * t * (6 - 8 * t + 3 * t * t);
      const phase = calm ? still : -time * 0.0005 - 2 * Math.PI * turn;
      animateComputer(c, time, p, phase, speed(t));
    },
    stop() {
      button.onclick = null;
      if (audio && audio.state !== "closed") audio.close();
    },
  };
}

function animateComputer(c, time, p, phase, sheen) {
  c.save();
  c.translate(pc.x, pc.y);
  for (const x of [13, 35]) fan(c, x, 16, phase, sheen);
  // A single-pixel bob with two ripples on the water.
  const wave = Math.sin(time / 480) > 0 ? 1 : 0;
  spriteGrid(c, 50, 8 + wave, duck, { y: "#ffda51", w: "#fff8b5", a: "#ffab39", o: "#ff743b", k: ink });
  if (christmas) spriteGrid(c, 52, 5 + wave, ["...rrr..", "..rr.rr.", ".rrrr.ww", "wwwwww.w"], {
    r: p.winter.red[2], w: p.reading.pages[5],
  });
  R(c, 50 + wave, 16, 3, 1, "#8cfff4");
  R(c, 59 - wave, 17, 4, 1, "#8cfff4");
  c.restore();
}
