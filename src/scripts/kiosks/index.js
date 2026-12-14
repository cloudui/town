// Fit the cutaways to their HTML controls, including wrapped text.
import { mk } from "../pixel.js";
import { P } from "../palette.js";
import { reduceMQ } from "../state.js";
import { officeCat } from "../office/cat.js";
import { lightRoom } from "../christmas/rooms.js";
import { enterPhotos } from "../photobooth.js";
import { mailbox } from "./mailbox.js";
import { booth, marqueeLights, printStrip } from "./booth.js";
import { enterMenu } from "./menu.js";
import { stand } from "./stand.js";
import { mall } from "./mall.js";
import { enterClaw } from "./claw.js";

export function enterKiosk(el) {
  const canvas = el.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const kind = el.dataset.kiosk;
  const opened = performance.now();
  let scene, frame, last = 0, leave, prize = false;
  if (kind === "booth") leave = enterPhotos(el);
  if (kind === "stand") leave = enterMenu(el);
  if (kind === "mall") leave = enterClaw(el, () => {
    prize = true;
    layout();
  });

  function draw(t) {
    ctx.clearRect(0, 0, scene.w, scene.h);
    scene.drawSky?.(ctx, t);
    ctx.drawImage(scene.image, 0, 0);
    if (kind === "booth") {
      if (!scene.p.day) marqueeLights(ctx, scene, t);
      printStrip(ctx, scene, reduceMQ.matches ? Infinity : t - opened);
    }
    if (scene.drawCat) scene.drawCat(ctx, t);
    else officeCat(ctx, scene.cat.x, scene.cat.feet, scene.p, t);
  }

  function tick(t) {
    // The media query can already match before its change event arrives.
    if (reduceMQ.matches) return draw(0);
    if (t - last > 80) {
      draw(t);
      last = t;
    }
    frame = requestAnimationFrame(tick);
  }

  function layout() {
    cancelAnimationFrame(frame);
    const box = canvas.getBoundingClientRect();
    if (!box.width) return;
    const style = getComputedStyle(el);
    const w = Number(style.getPropertyValue("--grid"));
    const h = Math.round(box.height * w / box.width);
    const p = P[document.documentElement.dataset.mode];
    canvas.width = w;
    canvas.height = h;
    scene = { w, h, p, prize, image: mk(w, h), lights: [] };
    const c = scene.image.getContext("2d");
    if (kind === "stand") {
      stand(c, scene, el.querySelectorAll("[data-scoop]"));
    } else if (kind === "mall") {
      mall(c, scene, el, box);
    } else if (kind === "booth") {
      const cols = Number(style.getPropertyValue("--cols"));
      const rows = [...el.querySelectorAll(".prints li")].filter((_, i) => i % cols === 0)
        .map(item => Math.round((item.getBoundingClientRect().top - box.top) * w / box.width));
      booth(c, scene, cols, rows);
    } else {
      const write = el.querySelector(".write").getBoundingClientRect();
      scene.margin = Math.floor((write.left - box.left) * w / box.width) - 34;
      mailbox(c, scene);
    }
    if (!p.day) lightRoom(c, p, scene.lights);
    draw(reduceMQ.matches ? 0 : performance.now());
    if (!reduceMQ.matches) frame = requestAnimationFrame(tick);
  }

  const resize = new ResizeObserver(layout);
  resize.observe(canvas);
  const mode = new MutationObserver(layout);
  mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  reduceMQ.addEventListener("change", layout);
  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    mode.disconnect();
    reduceMQ.removeEventListener("change", layout);
    leave?.();
  };
}
