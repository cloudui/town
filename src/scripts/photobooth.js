// Keep the photos hanging in place while a visitor views a print or takes a picture.
import { panels } from "../content/site.js";
import { reduceMQ } from "./state.js";
import { feedMs, flash, printStrip } from "./kiosks/booth.js";

export function enterPhotos(booth, redraw) {
  const prints = [...booth.querySelectorAll("[data-photo]")];
  const viewer = booth.querySelector(".viewer");
  const img = viewer.querySelector("img");
  const controls = new AbortController();
  const options = { signal: controls.signal };
  let current, pending, opener;

  const status = booth.querySelector("[data-strip]");
  const dropMs = 220;
  let feed = performance.now(), ginger = false, shot, previous;
  booth.querySelector(".booth-camera").addEventListener("click", () => {
    const now = performance.now();
    if (!reduceMQ.matches && shot != null && now - shot < 500) return;
    previous = now - feed;
    ginger = !ginger;
    shot = reduceMQ.matches ? null : now;
    feed = reduceMQ.matches ? -Infinity : now + dropMs;
    status.textContent = ginger ? panels.photos.ginger : panels.photos.tuxedo;
    redraw(reduceMQ.matches ? 0 : now);
  }, options);

  function draw(c, scene, t) {
    const age = shot == null || reduceMQ.matches ? Infinity : Math.max(0, t - shot);
    flash(c, scene, age);
    if (age < dropMs) {
      // Release only as much paper as had emerged when the shutter fired.
      printStrip(c, scene, previous, !ginger, age / dropMs);
    } else printStrip(c, scene, reduceMQ.matches ? Infinity : Math.max(0, t - feed), ginger);
  }

  function show(i) {
    current = (i + prints.length) % prints.length;
    const print = prints[current], thumb = print.querySelector("img");
    // Let the thumbnail stand in while the larger print develops.
    img.src = thumb.currentSrc || thumb.src;
    img.alt = thumb.alt;
    if (pending) pending.onload = null;
    pending = new Image();
    pending.onload = () => { img.src = pending.src; };
    pending.src = print.dataset.full;
    viewer.querySelector("figcaption").textContent = print.dataset.caption;
    viewer.querySelector(".note").textContent = print.dataset.note;
    viewer.querySelector(".count").textContent = `${current + 1} / ${prints.length}`;
    if (!viewer.open) {
      opener = print;
      viewer.showModal();
    }
    viewer.scrollTop = 0;
  }

  booth.addEventListener("click", e => {
    const print = e.target.closest("[data-photo]");
    const step = e.target.closest("[data-step]");
    if (print) show(Number(print.dataset.photo));
    if (step) show(current + Number(step.dataset.step));
    if (e.target.closest("[data-back]")) viewer.close();
  }, options);
  viewer.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      show(current + (e.key === "ArrowLeft" ? -1 : 1));
    }
  }, options);
  viewer.addEventListener("close", () => opener?.focus(), options);
  function leave() {
    controls.abort();
    if (pending) pending.onload = null;
    viewer.close();
  }
  return { draw, leave, printing: t => t < feed + feedMs };
}
