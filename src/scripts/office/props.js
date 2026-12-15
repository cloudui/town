// The cube on the sign, the shelf camera and the present under the tree.
import { logos } from "../../content/logos.js";
import { december, panels } from "../../content/site.js";
import { R } from "../pixel.js";
import { pick, spriteGrid } from "../harbor/pixels.js";
import { reduceMQ } from "../state.js";
import { christmas } from "../season.js";
import { gpuRibbon } from "../christmas/rooms.js";
import { snapshot } from "./snapshot.js";

function setupCube(office) {
  const button = office.querySelector(".office-cube");
  const status = office.querySelector("[data-solve]");
  const c = button.querySelector("canvas").getContext("2d");
  const { rows, colors } = logos.kernel;
  const stickers = Object.values(colors).filter(color => color !== colors.k);
  spriteGrid(c, 0, 0, rows, colors);
  const face = [1, 5, 9].flatMap(y => [1, 5, 9].map(x => colors[rows[y][x]]));
  // Outer columns scramble first, then each row slides in from an opposite side.
  const strips = [[0, 3, 6], [8, 5, 2], [0, 1, 2], [8, 7, 6], [3, 4, 5]];
  let solved, start, step;
  button.onclick = () => {
    if (start != null) return;
    status.textContent = "";
    solved = pick(Math.random, stickers.filter(color => color !== solved));
    start = performance.now();
    step = 0;
    if (reduceMQ.matches) turn(start);
  };

  function turn(now) {
    if (start == null) return;
    const end = strips.length * 3;
    const target = reduceMQ.matches ? end : Math.min(end, Math.floor((now - start) / 65));
    while (step < target) {
      const strip = Math.floor(step / 3);
      const [first, middle, last] = strips[strip];
      face[last] = face[middle];
      face[middle] = face[first];
      face[first] = strip < 2 ? pick(Math.random, stickers) : solved;
      step++;
    }
    face.forEach((color, i) => R(c, 1 + (i % 3) * 4, 1 + Math.floor(i / 3) * 4, 3, 3, color));
    if (step === end) {
      status.textContent = panels.work.solved;
      start = null;
    }
  }
  return turn;
}

export function setupProps(office, redraw) {
  const turn = setupCube(office);
  const camera = office.querySelector(".office-camera");
  const photo = office.querySelector(".snapshot");
  const copy = christmas ? december : panels.work;
  photo.querySelector("#snapshot-caption").textContent = copy.caption;
  photo.querySelector("#snapshot-description").textContent = copy.snapshot;
  camera.onclick = () => {
    camera.focus({ preventScroll: true });
    snapshot(photo.querySelector("canvas"));
    photo.showModal();
  };
  photo.onclick = () => photo.close();

  const gift = office.querySelector(".gpu-gift");
  const note = office.querySelector(".gift-note");
  let ready = false, opened;
  function showNote(show) {
    gift.setAttribute("aria-expanded", String(show));
    note.hidden = !show;
  }
  gift.onclick = () => {
    gift.focus({ preventScroll: true });
    const unwrap = ready && opened == null;
    note.classList.toggle("unwrap", unwrap);
    if (unwrap) {
      opened = performance.now();
      if (reduceMQ.matches) redraw();
    }
    showNote(note.hidden);
  };
  gift.onblur = () => showNote(false);
  gift.onkeydown = e => {
    if (e.key === "Escape" && !note.hidden) {
      e.stopPropagation();
      showNote(false);
    }
  };
  return {
    setDay(day) {
      gift.hidden = false;
      if (ready !== (day >= 25)) {
        showNote(false);
        ready = day >= 25;
        note.firstElementChild.hidden = ready;
        note.lastElementChild.hidden = !ready;
        if (!ready) opened = null;
      }
    },
    draw(c, compact, p) {
      const now = performance.now();
      turn(now);
      if (christmas) {
        const progress = opened == null ? 0 : reduceMQ.matches ? 1 : Math.min(1, (now - opened) / 640);
        gpuRibbon(c, p, compact, progress);
      }
    },
    stop() {
      photo.close();
    },
  };
}
