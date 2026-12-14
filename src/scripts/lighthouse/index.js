// One visit to the gallery. The harbor owns the only frame loop, including
// the crossing. No dialogue line advances until the visitor is ready.
import { lighthouse as story } from "../../content/site.js";
import { sprite } from "../art.js";
import { state, reduceMQ } from "../state.js";
import { currentMode, paintToggle } from "../theme.js";
import { setTrip } from "../scene.js";
import { crossing, crossingMs } from "./ride.js";
import { soundtrack } from "./sound.js";
import { lookout } from "./view.js";

export function startTrip(from, preview = false) {
  if (state.trip) return;
  const app = document.getElementById("app"), scroller = document.getElementById("scroller");
  const root = document.getElementById("lighthouse"), q = name => root.querySelector(".lh-" + name);
  const canvas = q("view"), veil = q("veil"), mute = q("mute"), skip = q("skip");
  const box = q("box"), said = q("said"), rest = q("rest"), live = q("live");
  const face = q("face").getContext("2d");
  const controller = new AbortController(), options = { signal: controller.signal };
  const sound = soundtrack(), left = scroller.scrollLeft;
  if (!preview) sound.start();
  const direct = preview || reduceMQ.matches;
  let ride = direct ? null : crossing(scroller, sound);
  let view, elapsed = 0, last = performance.now(), arrived, closing, fadeIn;
  let index = -1, start, step, text, shown, nextLetter, scratch, chase, breath, reply;
  const trip = { atTower: direct, draw };

  // Reserve space for the longest line, so neither wrapping nor a silent beat
  // moves the bench. Keep the complete line in flow as each letter appears.
  function fit() {
    if (!trip.atTower) return;
    const hidden = box.hidden, previous = rest.textContent;
    box.hidden = false;
    box.style.minHeight = "";
    said.hidden = true;
    let height = 0;
    for (const entry of story.script) {
      rest.textContent = entry.me ?? entry.cat ?? "";
      height = Math.max(height, box.offsetHeight);
    }
    box.style.minHeight = height + "px";
    said.hidden = false;
    rest.textContent = previous;
    view = lookout(canvas, box.offsetTop - 8);
    box.hidden = hidden;
  }

  function reveal(n) {
    shown = n;
    said.textContent = text.slice(0, n);
    rest.textContent = text.slice(n);
    box.classList.toggle("done", n === text.length);
  }

  function next() {
    step = story.script[++index];
    if (!step) return close();
    start = elapsed;
    if (step.pause || step.chase) {
      // Hiding a focused control drops focus onto the body in Chrome.
      if (document.activeElement === box) root.focus({ preventScroll: true });
      box.hidden = true;
      live.textContent = step.chase ? story.mouse : "";
      if (step.chase) {
        chase = elapsed;
        sound.play("mouse");
      }
      return;
    }
    box.hidden = false;
    const who = step.me ? "me" : "cat";
    text = step[who];
    q("name").textContent = story.names[who];
    // Show the same sprites as the pier, including Eric's seasonal drawings.
    const s = sprite(step.me ? "visitor" : "cat", "night");
    face.clearRect(0, 0, face.canvas.width, face.canvas.height);
    face.drawImage(s.canvas, (face.canvas.width - s.w) >> 1, (face.canvas.height - s.h) >> 1);
    live.textContent = story.names[who] + ": " + text + (step.scratch ? ". " + story.scratch : "");
    if (step.sound) sound.play(step.sound);
    if (step.cat) reply = elapsed;
    if (step.scratch) {
      scratch = elapsed;
      sound.play("scratch");
    }
    if (step.breath) {
      breath = elapsed;
      sound.play("breath");
    }
    nextLetter = elapsed;
    reveal(reduceMQ.matches ? text.length : 0);
  }

  function type() {
    if (shown === text.length) return;
    if (reduceMQ.matches) return reveal(text.length);
    let n = shown;
    while (n < text.length && elapsed >= nextLetter) {
      const ch = text[n++];
      nextLetter += 1000 / story.typing;
      if (ch === ",") nextLetter += 110;
      if (".?!".includes(ch)) nextLetter += text[n] === "." ? 100 : 240;
    }
    if (n === shown) return;
    if (text[n - 1] !== " " && step.me) sound.play("type");
    reveal(n);
  }

  function arrive(skipped = false) {
    ride = null;
    trip.morning = null;
    arrived = elapsed;
    fadeIn = !direct && !skipped;
    trip.atTower = true;
    if (document.activeElement === skip) root.focus({ preventScroll: true });
    skip.hidden = true;
    canvas.hidden = false;
    sound.play("land");
    next();
    fit();
  }

  function draw(now, ctx) {
    const dt = Math.max(0, Math.min(100, now - last));
    elapsed += dt;
    last = now;
    const calm = reduceMQ.matches;
    if (closing != null) {
      veil.style.opacity = (elapsed - closing) / 300;
      if (calm || elapsed - closing >= 300) return restore();
    }
    if (ride && !calm && (elapsed < crossingMs || closing != null)) {
      ride(ctx, elapsed, trip.morning);
      if (closing == null) veil.style.opacity = Math.max(0, 1 - (crossingMs - elapsed) / 410);
      return;
    }
    if (!view) arrive();
    if (closing == null) veil.style.opacity = !fadeIn || calm ? 0 : Math.max(0, 1 - (elapsed - arrived) / 460);
    if (step?.pause || step?.chase) {
      const age = elapsed - start;
      if (step.chase && age >= 470 && age - dt < 470) sound.play("paws");
      if (closing == null && age >= (step.pause ? step.pause * 1000 : 2300)) next();
    } else if (step) type();
    const since = time => time == null ? undefined : elapsed - time;
    // Hold one readable frame of the chase for visitors who prefer still art.
    const running = calm ? (step?.chase ? 720 : 2300) : since(chase);
    view(elapsed - arrived, {
      index, step, scratch: since(scratch), chase: chase == null ? null : running,
      breath: since(breath), reply: since(reply),
    }, calm);
  }

  function advance() {
    if (closing != null) return;
    if (ride) {
      arrive(true);
      return draw(performance.now());
    }
    if (!box.hidden && shown < text.length) return reveal(text.length);
    if (step.chase) chase = elapsed - 2300;
    next();
  }
  function paintMute() {
    mute.setAttribute("aria-pressed", String(sound.muted));
    mute.setAttribute("aria-label", sound.muted ? story.unmute : story.mute);
  }
  function close() {
    if (closing != null) return;
    closing = elapsed;
    box.hidden = skip.hidden = true;
    sound.stop();
    if (reduceMQ.matches) restore();
  }
  function restore() {
    controller.abort();
    root.hidden = true;
    canvas.hidden = box.hidden = true;
    live.textContent = "";
    delete document.documentElement.dataset.trip;
    app.inert = false;
    setTrip(null, currentMode());
    paintToggle(state.mode);
    if (state.scrollMode) scroller.scrollLeft = left;
    from.focus({ preventScroll: true });
  }

  root.addEventListener("click", e => {
    if (closing != null) return;
    if (e.target.closest(".lh-back")) return close();
    if (e.target.closest(".lh-mute")) {
      sound.toggle();
      paintMute();
    } else advance();
  }, options);
  addEventListener("keydown", e => {
    if (e.key === "Escape") return close();
    if (!["Enter", " ", "ArrowRight", "ArrowDown"].includes(e.key)) return;
    if (e.target.closest?.("button") && !e.key.startsWith("Arrow")) {
      if (e.repeat) e.preventDefault();
      return;
    }
    e.preventDefault();
    if (!e.repeat) advance();
  }, options);
  addEventListener("resize", fit, options);
  if (document.fonts.status === "loading") document.fonts.ready.then(() => { if (!options.signal.aborted && view) fit(); });

  app.inert = true;
  document.documentElement.dataset.trip = "";
  root.hidden = false;
  skip.hidden = direct;
  veil.style.opacity = 0;
  paintMute();
  root.focus({ preventScroll: true });
  paintToggle("night");
  setTrip(trip, "night");
}
