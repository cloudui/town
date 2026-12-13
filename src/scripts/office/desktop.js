// The view through the monitor, including the bay behind the open windows.
import { R, rng } from "../pixel.js";
import { light, oval, poly, spriteGrid } from "../harbor/pixels.js";
import { P } from "../palette.js";
import { reduceMQ } from "../state.js";
import { wash } from "./furniture.js";

function headland(c, x, y, p, day) {
  const [red, white, shade, lamp] = p.tower;
  spriteGrid(c, x - 5, y - 25, [
    ".....k.....",
    "....krk....",
    "...krrrk...",
    "..krrrrrk..",
    ".kkkkkkkkk.",
    "..kwlllwk..",
    "..kwlllwk..",
    "..kwlllwk..",
    "k.kkkkkkk.k",
    "kkkkkkkkkkk",
    "..kwwwssk..",
    "..kwwwssk..",
    "..kwwwssk..",
    "..krrrrrk..",
    "..krrrrrk..",
    ".krrrrrrrk.",
    ".kwwwwsssk.",
    ".kwwkksssk.",
    ".kwwwwsssk.",
    ".kwwwwsssk.",
    "krrrrrrrrrk",
    "krrrrrrrrrk",
    "kwwwkkksssk",
    "kwwwkkksssk",
    "kwwwkkksssk",
  ], { k: p.shore, w: white, r: red, s: shade, l: lamp });
  if (!day) light(c, x, y - 19, 10, 10, lamp, .64);
  poly(c, [[0, y - 2], [x + 4, y - 2], [x + 8, y], [x + 14, y + 1], [x + 19, y + 5], [0, y + 5]], p.shore);
}

// Keep the horizon and the silhouettes in the side margins as the glass resizes.
function wallpaper(canvas) {
  const { day, desktop: p } = P[document.documentElement.dataset.mode];
  const scale = Math.max(2, canvas.clientWidth / 420);
  const w = Math.round(canvas.clientWidth / scale), h = Math.round(canvas.clientHeight / scale);
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d"), r = rng(78);
  const y = Math.round(.62 * h), x = w - 15;
  wash(c, 0, 0, w, y, ...p.sky);
  wash(c, 0, y, w, h - y, ...p.sea);
  if (!day) {
    for (let i = 0; i < 175; i++) R(c, ~~(r() * w), ~~(r() * y), 1, 1, i % 3 ? p.ripple : p.sun);
  }
  for (let i = 0; i < 15; i++) {
    const u = ~~(r() * w), v = ~~(r() * y);
    R(c, u, v, 32, 1, p.haze);
    R(c, u + 6, v - 1, 14, 2, p.haze);
    R(c, u + 12, v - 2, 5, 1, p.cloud);
  }
  for (const [u, v] of [[-9, 10], [w - 39, y - 17], [0, y - 33]]) {
    R(c, u, v, 38, 1, p.cloud);
    R(c, u + 8, v - 2, 20, 2, p.cloud);
    R(c, u + 14, v - 4, 10, 2, p.cloud);
  }
  const top = Math.round(.21 * h);
  oval(c, x, top, 7, 7, p.sun);
  light(c, x, top, 19, 19, p.sun, .28);
  poly(c, [[0, y - 15], [34, y - 4], [w - 18, y - 12], [w, y - 18], [w, y], [0, y]], p.far);
  poly(c, [[0, y - 8], [53, y], [w - 48, y], [w, y - 12], [w, y + 1], [0, y + 1]], p.hill);
  for (let i = 0; i < 430; i++) {
    const u = ~~(r() * w), v = y + 1 + ~~(r() * (h - y));
    R(c, u, v, 1 + ~~(r() * 6), 1, Math.abs(u - x) < 5 ? p.sun : i % 3 ? p.sea[1] : p.ripple);
  }
  if (w < 330 || h < 88) return;
  headland(c, 14, y, p, day);
  for (let i = 0; i < 10; i++) {
    const u = w - 3 * i, v = y + i;
    const size = 10 + ~~(r() * 8);
    R(c, u, v - 6, 1, 10, p.shore);
    for (let j = 0; j < 3; j++) {
      const a = v - size + j * 4;
      poly(c, [[u, a], [u + j + 2, a + 7], [u - j - 2, a + 7]], i % 2 ? p.pine : p.shore);
    }
  }
  poly(c, [[w - 44, y + 17], [w - 28, y + 8], [w - 4, y], [w, y], [w, y + 17]], p.shore);
}

export function setupDesktop(office) {
  const monitor = office.querySelector(".monitor");
  const dialog = office.querySelector(".projects");
  const canvas = dialog.querySelector(".wallpaper");
  const clock = dialog.querySelector("time");
  const format = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });
  let timer;
  function updateTime() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = format.format(now);
    timer = setTimeout(updateTime, 60000 - (now.getTime() % 60000));
  }
  function paint() {
    if (dialog.open) wallpaper(canvas);
  }
  const resize = new ResizeObserver(paint);
  function stop() {
    resize.disconnect();
    clearTimeout(timer);
  }
  monitor.onclick = () => {
    const start = monitor.getBoundingClientRect();
    updateTime();
    dialog.showModal();
    dialog.querySelector(".windows").scrollTop = 0;
    resize.observe(canvas);
    if (reduceMQ.matches) return;
    // Match the physical bezel before moving to the centre of the viewport.
    const end = dialog.getBoundingClientRect();
    const dx = start.x - end.x, dy = start.y - end.y;
    dialog.animate([
      { transformOrigin: "top left", transform: `translate(${dx}px,${dy}px) scale(${start.width / end.width},${start.height / end.height})` },
      { transformOrigin: "top left", transform: "none" },
    ], { duration: 280, easing: "cubic-bezier(.21,.72,.26,1)" });
  };
  dialog.onclose = stop;
  return { paint, stop };
}
