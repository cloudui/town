// Paint the reading room once per layout, then animate the cat, steam and weather.
import { mk, R } from "../pixel.js";
import { P } from "../palette.js";
import { reduceMQ } from "../state.js";
import { light } from "../harbor/pixels.js";
import { bind } from "./bindings.js";
import { drawNotebook } from "./objects.js";
import { room } from "./room.js";
import { furniture, lectern, reader } from "./furniture.js";
import { christmas } from "../season.js";
import { indoorTree, lightRoom, mistletoe, stockings } from "../christmas/rooms.js";
import { windowSnow } from "../christmas/windows.js";
import { countdown } from "../christmas/calendar.js";

// The next visit still gets a new line when the visitor prefers a still room.
let nextQuote = 0;
function rotateQuotes(room) {
  const board = room.querySelector("[data-quote]");
  const lines = board.querySelectorAll("a");
  if (lines.length < 2) return;
  try {
    nextQuote = Number(sessionStorage.getItem("library-quote")) || 0;
  } catch {
    // Tabs without storage can still cycle while exploring the town.
  }
  function advance() {
    const index = nextQuote % lines.length;
    lines.forEach((line, i) => line.classList.toggle("current", i === index));
    nextQuote = (index + 1) % lines.length;
    try {
      sessionStorage.setItem("library-quote", String(nextQuote));
    } catch {
      // Keep the in-memory index.
    }
  }
  advance();
  return setInterval(() => {
    if (document.hidden || reduceMQ.matches || !board.classList.contains("on")) return;
    if (!board.closest(".blurbs").matches(":hover, :focus-within")) advance();
  }, 12000);
}

function paint(c, scene) {
  const { w, h, p, compact, page, pageTop } = scene;
  const a = p.reading;
  room(c, scene);
  furniture(c, scene);
  c.save();
  c.globalCompositeOperation = "source-atop";
  R(c, 0, 0, w, h, a.dim);
  const fade = c.createRadialGradient(w / 2, h / 2, w / 5, w / 2, h / 2, Math.max(w, h) * 0.61);
  fade.addColorStop(0, "transparent");
  fade.addColorStop(1, a.vignette);
  R(c, 0, 0, w, h, fade);
  c.restore();
  if (!compact) {
    light(c, 245, 96, 95, 95, p.day ? a.glow : a.lake[2], p.day ? 0.16 : 0.11);
    light(c, 166, 127, 56, 69, a.lamp, p.day ? 0.08 : 0.36);
    if (!p.day) light(c, 306, 63, 22, 27, a.lamp, 0.38);
  }
  light(c, w / 2, pageTop + Math.floor(page / 2), 140, 93, a.lamp, 0.44);
  lectern(c, scene);
  const lamp = compact ? 109 : scene.side + 29;
  const shade = scene.floor - (compact ? 74 : 86);
  light(c, lamp, shade, 32, 36, a.lamp, p.day ? 0.21 : 0.72);
  light(c, lamp, shade, 14, 11, a.glow, p.day ? 0.12 : 0.48);
  light(c, lamp - 14, scene.floor - 41, 61, 39, a.lamp, p.day ? 0.17 : 0.37);
  light(c, scene.seat + 46, scene.floor - 39, 42, 36, a.glow, 0.12);
  if (christmas) {
    // These lights sit in front of the bookcase shadows. On phones the
    // tree fits between the card catalog and the underside of the lectern.
    for (const x of compact ? [13, w - 13] : [138, 332]) mistletoe(c, p, x, 20);
    if (!compact) stockings(c, p, 40, 219);
    indoorTree(c, p, compact ? 198 : 444, compact ? h - 61 : scene.floor, compact ? 32 : 62, scene.lights);
    if (!p.day) lightRoom(c, p, scene.lights);
  }
}

export function enterLibrary(library) {
  const quotes = rotateQuotes(library);
  const stopCountdown = christmas && countdown(library);
  const canvas = library.querySelector(".reading-room");
  const ctx = canvas.getContext("2d");
  const book = library.querySelector(".lectern");
  const title = library.querySelector("h2");
  const narrow = matchMedia("(max-width: 800px)");
  let frame, last = 0, scene;
  function draw(time) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(scene.image, 0, 0);
    if (christmas && !scene.compact) windowSnow(ctx, scene.p, time);
    reader(ctx, scene, time);
  }
  function tick(time) {
    if (time - last > 65) {
      draw(time);
      last = time;
    }
    frame = requestAnimationFrame(tick);
  }
  function layout() {
    cancelAnimationFrame(frame);
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width) return;
    const compact = narrow.matches;
    const w = compact ? 240 : 480;
    const scale = w / bounds.width;
    const h = Math.round(bounds.height * scale);
    const heading = title.getBoundingClientRect();
    const pages = book.getBoundingClientRect();
    canvas.width = w;
    canvas.height = h;
    scene = {
      w, h, compact,
      lights: [],
      replaced: new Set([...library.querySelectorAll("[data-replaces]")].map(el => el.dataset.replaces)),
      edition: book.querySelector(".frontispiece").dataset,
      p: P[document.documentElement.dataset.mode],
      image: mk(w, h),
      title: Math.round((heading.left + heading.width / 2 - bounds.left) * scale),
      pageTop: Math.round((pages.top - bounds.top) * scale),
      page: Math.round(pages.height * scale),
      seat: compact ? 12 : 22,
      side: compact ? 90 : 98,
      floor: h - 19,
    };
    for (const cover of library.querySelectorAll("[data-emblem]")) bind(cover, scene.p);
    drawNotebook(library.querySelector(".notebook canvas"), scene.p);
    paint(scene.image.getContext("2d"), scene);
    draw(0);
    if (!reduceMQ.matches) frame = requestAnimationFrame(tick);
  }
  const resize = new ResizeObserver(layout);
  resize.observe(canvas);
  const mode = new MutationObserver(layout);
  mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  reduceMQ.addEventListener("change", layout);
  narrow.addEventListener("change", layout);
  return () => {
    clearInterval(quotes);
    cancelAnimationFrame(frame);
    if (stopCountdown) stopCountdown();
    resize.disconnect();
    mode.disconnect();
    reduceMQ.removeEventListener("change", layout);
    narrow.removeEventListener("change", layout);
  };
}
