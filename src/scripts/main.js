// Boot: load any PNG art, then start the town.

import { loadArt } from "./art.js";
import { state } from "./state.js";
import { initScene, setMode } from "./scene.js";
import { initHotspots, setHover } from "./hotspots.js";
import { initPanels, openPanel } from "./panels.js";
import { initTheme, currentMode, paintToggle } from "./theme.js";
import { addHeart } from "./effects.js";
import { christmas } from "./season.js";
import { christmasSigns } from "./christmas/signs.js";
import { twinkle } from "./christmas/lights.js";
import { startTrip } from "./lighthouse/index.js";

const $ = (id) => document.getElementById(id);
const data = JSON.parse($("town-data").textContent);

function activate(id, el) {
  if (id === "star") {
    setHover(null);
    twinkle();
    return;
  }
  if (id === "rowboat") {
    setHover(null);
    startTrip(el);
    return;
  }
  // The lighthouse only has a hint to give.
  if (id === "lighthouse") return setHover(id);
  if (el.dataset.pet !== undefined) {
    state.pets++;
    addHeart();
    setHover(id);
    return;
  }
  if (el.dataset.panel) openPanel(el.dataset.panel, el);
}

async function boot() {
  if (christmas) christmasSigns();
  // The tab's cat wears a Santa hat for the month.
  if (christmas) for (const icon of document.querySelectorAll('link[rel="icon"]')) {
    icon.href = icon.href.replace("favicon", "favicon-christmas");
  }
  await loadArt(data.art, data.artBase);

  state.mode = currentMode();
  paintToggle(state.mode);
  initTheme(() => state.mode, (animate) => {
    if (setMode(currentMode(), animate)) paintToggle(state.mode);
  });

  initPanels();
  initHotspots($("stage"), $("tag"), activate);
  initScene({ scroller: $("scroller"), stage: $("stage"), canvas: $("town"), hint: $("hint") });

  // A preview URL can lead straight inside a building. Only internal doors
  // participate, so a link can never activate an external destination.
  const panel = new URLSearchParams(location.search).get("panel");
  if (panel === "lighthouse" || panel === "fireworks") {
    startTrip($("stage").querySelector('[data-spot="rowboat"]'), panel);
  } else if (panel) {
    const door = panel === "directory" ? $("dir-btn")
      : [...document.querySelectorAll(".spot[data-panel]")].find(el => el.dataset.panel === panel);
    if (door) openPanel(panel, door);
  }
}

boot();
