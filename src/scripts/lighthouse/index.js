// The lighthouse scene, hidden in the December harbor. Click the rowboat and it
// drifts out to the lighthouse. Then the view cuts to the gallery, where the
// cat and I talk with our backs to you while a gull listens. This module owns
// the whole trip: the ride over the harbor, the cut, the timeline, input and
// putting everything back.
import { lighthouse as words } from "../../content/site.js";
import { P } from "../palette.js";
import { sprite } from "../art.js";
import { state, reduceMQ } from "../state.js";
import { christmas } from "../season.js";
import { lendStage, restage, still } from "../scene.js";
import { currentMode, paintToggle } from "../theme.js";
import { spriteGrid } from "../harbor/pixels.js";
import { berth, mooring } from "../harbor/bay.js";
import { gullPlumage, ropeGull, ropeGullGrid } from "../harbor/morning.js";
import { createLookout } from "./lookout.js";
import { createBeam } from "./beam.js";
import * as cast from "./cast.js";
import { createTalk } from "./talk.js";
import * as sound from "./sound.js";

const rideMs = 3000;
const flightMs = 1300;                  // the gull's last stretch down to the rail
const bow = { x: 15, y: -2 };           // where the gull stands, from the middle of the boat
const lampTop = { x: 462, y: 40 };      // the harbor lighthouse's lamp room
const ease = k => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const mix = (a, b, k) => a + (b - a) * k;

let leave = null; // set while the scene plays

// The veil is faded by hand so it keeps time with the canvas, and so a fade
// that is still running when the scene ends can finish by itself.
let veilFrame = 0;
function fadeVeil(veil, to, ms, then) {
  cancelAnimationFrame(veilFrame);
  const from = Number(veil.style.opacity) || 0, began = performance.now();
  const step = now => {
    const k = Math.min(1, Math.max(0, now - began) / ms);
    veil.style.opacity = from + (to - from) * k;
    if (k < 1) veilFrame = requestAnimationFrame(step);
    else then?.();
  };
  veilFrame = requestAnimationFrame(step);
}

export const tripOpen = () => !!leave;

/**
 * Start from the rowboat (`from` gets focus back afterwards). `direct` skips the
 * ride, for the preview address.
 */
export function startTrip(from, direct = false) {
  if (leave || !christmas) return;
  const root = document.getElementById("lighthouse"), app = document.getElementById("app");
  const scroller = document.getElementById("scroller");
  const q = s => root.querySelector(s);
  const els = { box: q(".lh-box"), name: q(".lh-name"), said: q(".lh-said"), rest: q(".lh-rest"), live: q(".lh-live") };
  const face = q(".lh-face").getContext("2d"), veil = q(".lh-veil");
  const mute = q(".lh-mute"), home = q(".lh-home"), canvas = q(".lh-view");
  const calm = reduceMQ.matches, p = P.night;
  const startMode = state.mode;
  const saved = { left: scroller.scrollLeft, focus: from ?? document.activeElement };
  const lookout = createLookout(canvas), beam = createBeam();

  let raf = 0, last = 0, clock = 0, phase = "", phaseAt = 0, closing = false;
  let arrived = false, painted = 0, rode = 0;
  const cam = { x: saved.left, from: 0, to: null, at: 0, ms: 0 };
  let gullHome = false, chase = -1, breath = -1e9, flinch = -1e9;

  // --- the ride: the harbor's own scroller follows the boat on a narrow screen ----------
  function aim(x, ms) {
    if (calm || !ms) { cam.x = x; cam.to = null; return; }
    cam.from = cam.x;
    cam.to = x;
    cam.at = clock;
    cam.ms = ms;
  }
  function moveCamera() {
    if (arrived) return;
    if (cam.to != null) {
      const k = Math.min(1, (clock - cam.at) / cam.ms);
      cam.x = mix(cam.from, cam.to, ease(k));
      if (k >= 1) cam.to = null;
    }
    scroller.scrollLeft = cam.x;
  }
  // Stay put when the lighthouse and the mooring are both in view. Otherwise
  // bring the lighthouse to the right of the middle.
  function landfall() {
    const view = scroller.clientWidth / state.S, left = scroller.scrollLeft / state.S - state.ox;
    if (left <= mooring.x - 30 && left + view >= berth.x + 50) return scroller.scrollLeft;
    const most = state.W - view - state.ox;
    return (Math.max(-state.ox, Math.min(most, Math.round(berth.x + 18 - 0.62 * view))) + state.ox) * state.S;
  }

  // --- what the harbor's frame loop asks of its guest -----------------------------------
  const guest = {
    get covers() { return arrived; },
    staged() {
      // A new layout mid-ride: carry on toward the lighthouse from here.
      cam.to = null;
      cam.x = scroller.scrollLeft;
      if (phase === "ride") aim(landfall(), Math.max(1, rideMs - (clock - phaseAt)));
      moveCamera();
    },
    // The boat and the gull travel above the day-to-night fade, so they never ghost.
    over(ctx, t, fading) {
      if (!state.trip?.boat) return;
      const age = clock - phaseAt;
      if (phase === "ride") rode = ease(Math.min(1, age / rideMs));
      const k = phase === "hop" || phase === "wake" ? 0 : rode;
      const bob = k > 0 && k < 1 ? Math.round(Math.sin(clock / 420)) : 0;
      const dx = Math.round(mix(0, berth.x - mooring.x, k)), dy = Math.round(mix(0, berth.y - mooring.y, k)) + bob;
      const day = startMode === "day" ? (state.mode === "day" ? 1 : fading) : 0;
      ctx.save();
      ctx.translate(state.ox, state.oy);
      const boat = mode => {
        const s = sprite("rowboat", mode);
        ctx.drawImage(s.canvas, s.x + dx, s.y + dy);
      };
      const at = { x: mooring.x + dx + bow.x, y: mooring.y + dy + bow.y };
      const dayGull = (x, y) => {
        ctx.save();
        ctx.translate(Math.round(x), Math.round(y));
        spriteGrid(ctx, -5, -9, ropeGullGrid, gullPlumage);
        ctx.restore();
      };
      if (day < 1) {
        boat("night");
        if (phase === "wake") cast.drawBoatGull(ctx, p, at.x, at.y, t, age > 160);
        else if (phase === "cut") {
          // Up toward the lamp as the view closes.
          const u = Math.min(1, age / 900), e = ease(u);
          cast.drawFlight(ctx, p, Math.round(mix(at.x, lampTop.x, e)), Math.round(mix(at.y - 4, lampTop.y, e) - 8 * Math.sin(Math.PI * u)), clock, 1);
        } else cast.drawBoatGull(ctx, p, at.x, at.y, t, true, -1);
      }
      if (day > 0) {
        ctx.globalAlpha = day;
        boat("day");
        if (phase === "hop") {
          // The gull on the mooring rope hops down into the boat.
          const u = Math.min(1, age / 700), e = ease(u);
          dayGull(mix(ropeGull[0], at.x, e), mix(ropeGull[1], at.y, e) - 14 * Math.sin(Math.PI * u));
        } else dayGull(at.x, at.y);
      }
      ctx.restore();
    },
  };

  // --- the view from the gallery ----------------------------------------------------------
  function paint() {
    const c = lookout.ctx, { W, cx, rx, ry, yc, seats } = lookout.geo, t = clock;
    lookout.distance(t, calm);
    beam.pool(c);
    beam.shaft(c);
    lookout.deck();
    cast.drawKeeper(c, sprite("keeper", "night"), seats.keeper);
    // Along the boards just inside the rail, round the gallery and out of sight.
    const along = (a, inset) => [Math.round(cx + (rx - inset) * Math.sin(a)), Math.round(yc - (ry - inset) * Math.cos(a))];
    const from = Math.asin((seats.keepercat.x - cx) / rx), since = clock - chase;
    if (chase < 0 || since < 420) {
      const start = clock - flinch < 260 ? -1 : 0;
      cast.drawCat(c, p, sprite("keepercat", "night"), seats.keepercat, t, calm, start);
    } else if (since < 2000 && !calm) {
      const [x, y] = along(mix(from + 0.09, 1.5, ((since - 420) / 1580) ** 1.5), 9);
      if (x < W + 30) cast.drawDash(c, p, x, y, clock);
    }
    if (chase >= 0 && since < 1500 && !calm) {
      const [x, y] = along(mix(from + 0.16, 1.5, (since / 1500) ** 1.25), 5);
      cast.drawMouse(c, p, x, y);
    }
    if (gullHome) cast.drawGull(c, p, sprite("gull", "night"), seats.gull, t, calm);
    else if (phase === "land") {
      // In from the open sea, down onto the rail.
      const u = Math.min(1, (clock - phaseAt) / flightMs), e = 1 - (1 - u) ** 2;
      cast.drawWings(c, p, Math.round(mix(W + 12, seats.gull.x, e)), Math.round(mix(seats.gull.y - 44, seats.gull.y - 7, e) - 9 * Math.sin(Math.PI * u)), clock);
    }
    // Two puffs of breath, or one that holds still.
    const puff = (clock - breath) / 1900;
    if (puff >= 0 && puff < 1) cast.drawBreath(c, p, seats.keeper, calm ? 0.25 : puff);
    if (puff >= 1.3 && puff < 2.3 && !calm) cast.drawBreath(c, p, seats.keeper, puff - 1.3);
    lookout.snow(t, calm, beam.inside);
  }
  // The box is always as tall as its longest line needs, so it never moves and
  // never grows over anyone. Returns the room it takes at the foot of the frame.
  function settleBox() {
    const { box, said, rest } = els, line = said.parentElement;
    const was = { hidden: box.hidden, said: said.textContent, rest: rest.textContent };
    line.style.minHeight = "";
    box.hidden = false;
    said.textContent = "";
    let tall = 0;
    for (const step of words.script) {
      if (!step.me) continue;
      rest.textContent = step.me;
      tall = Math.max(tall, line.offsetHeight);
    }
    said.textContent = was.said;
    rest.textContent = was.rest;
    line.style.minHeight = tall + "px";
    const room = root.clientHeight - box.offsetTop;
    box.hidden = was.hidden;
    return room + 10;
  }
  function fit() {
    if (!arrived) return;
    lookout.layout(settleBox());
    beam.fit(lookout.geo, lookout.far);
    beam.update(clock, calm);
    paint();
  }

  // --- the timeline -------------------------------------------------------------------
  function setPhase(name) {
    phase = name;
    phaseAt = clock;
  }
  function embark() {
    const from = calm ? null : still();
    state.trip = { boat: true, out: true };
    state.mode = "night";
    paintToggle("night");
    restage(from, startMode === "day" ? 1600 : 800);
    setPhase("ride");
    aim(landfall(), rideMs);
  }
  // The boat is under the rocks. Close the view, then open it on the gallery.
  function cut(ms) {
    setPhase("cut");
    fadeVeil(veil, 1, ms, arrive);
  }
  function arrive() {
    if (arrived || closing) return;
    arrived = true;
    canvas.hidden = false;
    fit();
    setPhase("land");
    if (calm) veil.style.opacity = 0;
    else fadeVeil(veil, 0, 700);
  }
  function speak() {
    gullHome = true;
    setPhase("talk");
    talk.begin();
  }
  // A tap during the ride goes straight to the gallery.
  function skip() {
    if (phase === "cut") return;
    if (arrived) return speak();
    gullHome = true;
    cut(220);
  }
  const talk = createTalk(els, {
    speaker: who => cast.paintFace(face, who, sprite("visitor", "night"), p),
    beam: name => beam.rest(name),
    breath() { breath = clock + 500; },
    cat(step) {
      const word = step.cat.toLowerCase().match(/[a-z]+/)?.[0];
      const name = ["meow", "purr", "hiss"].includes(word) ? word : "meow";
      let seconds = sound.play(name, step.cat);
      if (step.also) seconds = Math.max(seconds, 0.16 + sound.play(step.also));
      if (name === "hiss") flinch = clock;
      return seconds;
    },
    action(step) {
      if (step.action !== "mouse") return 1200;
      sound.play("squeak");
      chase = clock;
      return calm ? 1500 : 2600;
    },
    done() {
      talk.stop();
      setPhase("end");
    },
  }, calm);

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(100, last ? now - last : 0);
    last = now;
    clock += dt;
    const age = clock - phaseAt;
    if (phase === "hop" && age >= 800) embark();
    else if (phase === "wake" && age >= 560) embark();
    else if (phase === "ride" && age >= rideMs) cut(900);
    else if (phase === "land" && age >= (gullHome ? 500 : flightMs + 300)) speak();
    else if (phase === "talk") talk.update(dt);
    else if (phase === "end" && age >= 4000 && home.hidden) {
      // Hold on the view, then offer the way back.
      home.hidden = false;
      home.focus({ preventScroll: true });
    }
    moveCamera();
    if (!arrived) return;
    beam.update(clock, calm);
    // The same pace as the harbor's own loop.
    if (now - painted >= 33) {
      painted = now;
      paint();
    }
  }

  // --- input ------------------------------------------------------------------------------
  function advance() {
    sound.unlock();
    if (phase === "talk") talk.next();
    else if (phase !== "end") skip();
  }
  function paintMute() {
    const off = sound.isMuted();
    mute.setAttribute("aria-pressed", String(off));
    mute.setAttribute("aria-label", off ? words.unmute : words.mute);
    mute.classList.toggle("off", off);
  }
  function onClick(e) {
    if (closing) return;
    if (e.target.closest(".lh-back, .lh-home")) return close();
    if (e.target.closest(".lh-mute")) {
      sound.unlock();
      sound.setMuted(!sound.isMuted());
      return paintMute();
    }
    advance();
  }
  function onKey(e) {
    if (closing) return;
    if (e.key === "Escape") return close();
    const onButton = e.target.closest?.("button");
    if (e.key === " " || e.key === "Enter") {
      if (onButton) return; // the button's own click handles it
      e.preventDefault();
      advance();
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      advance();
    }
  }

  // --- leaving: put the harbor back exactly as it was -------------------------------------
  function restore() {
    cancelAnimationFrame(raf);
    root.removeEventListener("click", onClick);
    removeEventListener("keydown", onKey);
    removeEventListener("resize", fit);
    talk.stop();
    sound.stopAll();
    arrived = false;
    canvas.hidden = true;
    els.said.parentElement.style.minHeight = "";
    state.trip = null;
    state.mode = currentMode();
    lendStage(null);
    paintToggle(state.mode);
    scroller.scrollLeft = state.scrollMode ? saved.left : 0;
    delete document.documentElement.dataset.trip;
    app.inert = false;
    home.hidden = true;
    leave = null;
    if (saved.focus?.isConnected) saved.focus.focus({ preventScroll: true });
  }
  function close() {
    if (closing) return;
    closing = true;
    if (calm) {
      restore();
      root.hidden = true;
      return;
    }
    fadeVeil(veil, 1, 360, () => {
      restore();
      fadeVeil(veil, 0, 420, () => { if (!leave) root.hidden = true; });
    });
  }

  // --- begin ------------------------------------------------------------------------------
  leave = close;
  root.hidden = false;
  document.documentElement.dataset.trip = "";
  app.inert = true;
  root.addEventListener("click", onClick);
  addEventListener("keydown", onKey);
  addEventListener("resize", fit);
  paintMute();
  root.focus({ preventScroll: true });
  sound.unlock();
  sound.startBed();

  if (direct || calm) {
    // Straight to the gallery, from behind the veil unless motion is reduced.
    if (!calm) veil.style.opacity = 1;
    state.trip = { boat: true, out: true };
    state.mode = "night";
    paintToggle("night");
    lendStage(guest);
    gullHome = true;
    arrive();
  } else {
    state.trip = { boat: true };
    lendStage(guest);
    setPhase(startMode === "day" ? "hop" : "wake");
  }
  raf = requestAnimationFrame(tick);
}

/** Close the scene from outside, if it is playing. */
export function endTrip() {
  leave?.();
}
