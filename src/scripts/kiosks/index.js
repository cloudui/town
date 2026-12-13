// Both cutaways use the dimensions of the actual paper, including wrapped text.
import { mk } from "../pixel.js";
import { P } from "../palette.js";
import { reduceMQ } from "../state.js";
import { officeCat } from "../office/cat.js";
import { lightRoom } from "../christmas/rooms.js";
import { enterPhotos } from "../photobooth.js";
import { mailbox } from "./mailbox.js";
import { booth, marqueeLights, printStrip } from "./booth.js";

export function enterKiosk(el) {
  const canvas = el.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const photos = el.dataset.kiosk === "booth";
  const closePhotos = photos ? enterPhotos(el) : null;
  const opened = performance.now();
  let scene, frame, last = 0;

  function draw(t) {
    ctx.clearRect(0, 0, scene.w, scene.h);
    ctx.drawImage(scene.image, 0, 0);
    if (photos) {
      if (!scene.p.day) marqueeLights(ctx, scene, t);
      printStrip(ctx, scene, reduceMQ.matches ? Infinity : t - opened);
    }
    officeCat(ctx, scene.cat.x, scene.cat.feet, scene.p, t);
  }

  function tick(t) {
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
    scene = { w, h, p, image: mk(w, h), lights: [] };
    const c = scene.image.getContext("2d");
    if (photos) {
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
    closePhotos?.();
  };
}
