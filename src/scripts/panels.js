// The pop-up cards. Their content is rendered from src/content/site.js into
// <template id="t-<name>"> elements by Panels.astro; this file just shows them.

import { enterKiosk } from "./kiosks/index.js";
import { initPickers } from "./picker.js";
import { enterLibrary } from "./library/index.js";
import { enterOffice } from "./office/index.js";

const app = document.getElementById("app");
const panel = document.getElementById("panel");
const body = document.getElementById("panel-body");
const closeBtn = document.getElementById("panel-close");
const card = panel.querySelector(".card");
const closeText = closeBtn.textContent;
const rooms = {
  work: enterOffice, writing: enterLibrary, contact: enterKiosk, photos: enterKiosk,
  about: enterKiosk, mall: enterKiosk,
};
let returnFocus = null;
let leaveRoom;

export function openPanel(id, from) {
  const tpl = document.getElementById("t-" + id);
  if (!tpl) return;
  if (panel.hidden) returnFocus = from || document.activeElement;
  leaveRoom?.();
  body.replaceChildren(tpl.content.cloneNode(true));
  const room = body.querySelector("[data-exit]");
  panel.classList.toggle("room-open", !!room);
  closeBtn.textContent = room ? "← " + room.dataset.exit : closeText;
  panel.hidden = false;
  card.scrollTop = 0;
  panel.scrollTop = 0;
  leaveRoom = room && rooms[id](room);
  app.inert = true; // keep Tab inside the card
  closeBtn.focus();
}

export function closePanel() {
  leaveRoom?.();
  leaveRoom = null;
  panel.hidden = true;
  app.inert = false;
  if (returnFocus && returnFocus.focus) returnFocus.focus();
  returnFocus = null;
}

function copy(btn) {
  const el = document.getElementById(btn.dataset.copy), msg = body.querySelector("[data-copied]");
  const copied = () => { btn.textContent = btn.dataset.success; msg.hidden = true; };
  const fallback = () => {
    const sel = getSelection(), range = document.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
    msg.hidden = false;
  };
  try {
    navigator.clipboard.writeText(el.textContent.trim()).then(copied, fallback);
  } catch {
    fallback();
  }
}

export function initPanels() {
  // Opening a card moves focus to its Close button, and browsers ring that
  // even after a mouse click. Only show focus rings once Tab or an arrow is used.
  addEventListener("keydown", (e) => {
    if (e.key === "Tab" || e.key.startsWith("Arrow")) document.documentElement.dataset.keys = "";
  }, true);
  addEventListener("pointerdown", () => delete document.documentElement.dataset.keys, true);
  initPickers(panel);
  closeBtn.addEventListener("click", closePanel);
  panel.addEventListener("click", (e) => {
    if (e.defaultPrevented) return;
    if (e.target === panel) return closePanel();
    const open = e.target.closest("[data-open]");
    if (open) return openPanel(open.dataset.open);
    const btn = e.target.closest("[data-copy]");
    if (btn) copy(btn);
  });
  addEventListener("keydown", (e) => {
    if (panel.hidden || body.querySelector("dialog[open]")) return;
    if (e.key === "Escape") closePanel();
  });
  document.getElementById("dir-btn").addEventListener("click", (e) => openPanel("directory", e.currentTarget));
}
