// One visit to the gallery. The harbor owns the only frame loop, including
// the crossing. The conversation plays on its own, and a press hurries it.
// The box holds my lines. The cat's sounds go on a small sign beside him.
// The last line waits for the visitor, and so does every line in reduced motion.
import { lighthouse as story } from "../../content/site.js";
import { sprite } from "../art.js";
import { prepareVisitor } from "../christmas/visitor.js";
import { christmas, isNewYear } from "../season.js";
import { P } from "../palette.js";
import { state, reduceMQ } from "../state.js";
import { currentMode, paintToggle } from "../theme.js";
import { setTrip } from "../scene.js";
import { crossing, crossingMs } from "./ride.js";
import { soundtrack } from "./sound.js";
import { lookout } from "./view.js";
import { chaseMs } from "./cast.js";
import { hearBurst, showMs } from "./fireworks.js";

// Frame the face of the pier visitor, keeping the pom-pom and a little
// scarf in December.
function portrait(c) {
  const s = sprite("visitor", "night");
  const { width, height } = c.canvas;
  c.clearRect(0, 0, width, height);
  if (christmas && prepareVisitor(s, P.night)) {
    c.drawImage(s.canvas, 1, 4, 26, 21, 0, 1, 26, 21);
    c.clearRect(0, 15, 10, 7); // Leave the trailing end of the scarf out of frame.
    c.clearRect(10, 20, 1, 2);
    c.clearRect(11, 21, 2, 1);
  } else if (!s.custom) {
    // Start at the hairline, below the old pier placeholder’s bun.
    c.drawImage(s.canvas, 11, 11, 16, 13, 5, 7, 16, 13);
    c.clearRect(5, 18, 2, 2);
    c.clearRect(7, 19, 2, 1);
    c.clearRect(17, 19, 1, 1);
  } else {
    c.drawImage(s.canvas, (width - s.w) >> 1, 0);
  }
}

// Ms before his first word, and between words. The three mews in the recording are 400 ms apart too.
const catBeat = 280, catWord = 400;

export function startTrip(from, preview = "") {
  if (state.trip) return;
  const app = document.getElementById("app"), scroller = document.getElementById("scroller");
  const root = document.getElementById("lighthouse"), q = name => root.querySelector(".lh-" + name);
  const canvas = q("view"), veil = q("veil"), mute = q("mute"), skip = q("skip");
  const box = q("box"), said = q("said"), rest = q("rest"), live = q("live");
  const meow = q("meow"), call = q("call"), tail = q("tail");
  const face = q("face").getContext("2d");
  const controller = new AbortController(), options = { signal: controller.signal };
  const sound = soundtrack(), left = scroller.scrollLeft;
  if (!preview) sound.start();
  const direct = !!preview || reduceMQ.matches;
  let ride = direct ? null : crossing(scroller, sound);
  let view, elapsed = 0, last = performance.now(), arrived, closing, fadeIn;
  let index = -1, start, step, text, shown, nextLetter, finished, scratch, chase, breath, reply, fireworks;
  const waits = () => reduceMQ.matches || index === story.script.length - 1;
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
      rest.textContent = entry.me ?? "";
      height = Math.max(height, box.offsetHeight);
    }
    box.style.minHeight = height + "px";
    said.hidden = false;
    rest.textContent = previous;
    view = lookout(canvas, box.offsetTop - 8);
    box.hidden = hidden;
    place();
  }

  // His bubble sits over his ears, clear of my hat, with its tail on his head.
  // Measure the whole reply, so it stays on screen as its words arrive.
  function place() {
    if (!view) return;
    const hidden = meow.hidden, words = call.textContent;
    meow.hidden = false;
    call.textContent = step?.cat ?? "";
    const { x, y, clear } = view.cat, width = meow.offsetWidth;
    const at = Math.round(Math.max(clear + 8, Math.min(x - width / 2, root.clientWidth - width - 14)));
    meow.style.left = at + "px";
    meow.style.bottom = Math.round(root.clientHeight - y + 18) + "px";
    tail.style.left = Math.round(Math.max(2, Math.min(width - 24, x - at - 11))) + "px";
    call.textContent = words;
    meow.hidden = hidden;
  }

  function reveal(n) {
    shown = n;
    if (step.cat) {
      call.textContent = text.slice(0, n);
      meow.hidden = !n;
    } else {
      said.textContent = text.slice(0, n);
      rest.textContent = text.slice(n);
    }
    if (n === text.length) finished ??= elapsed;
    // The arrow asks for a press, so it only shows where the line waits for one.
    box.classList.toggle("done", n === text.length && waits());
  }

  function next() {
    step = story.script[++index];
    if (!step) return close();
    start = elapsed;
    fireworks = step.newYear && (preview === "fireworks" || isNewYear());
    if (step.pause || step.chase) {
      // Hiding a focused control drops focus onto the body in Chrome.
      if (document.activeElement === box) root.focus({ preventScroll: true });
      box.hidden = meow.hidden = true;
      live.textContent = step.chase ? story.mouse : fireworks ? story.fireworks : "";
      if (step.chase) {
        chase = elapsed;
        sound.play("mouse");
      }
      return;
    }
    const who = step.me ? "me" : "cat";
    text = step[who];
    meow.hidden = true;
    // My last line stays in the box while he answers.
    if (step.me) {
      box.hidden = false;
      q("name").textContent = story.names.me;
      portrait(face);
    } else place();
    live.textContent = story.names[who] + ": " + text + (step.scratch ? " " + story.scratch : "");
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
    // Let the opening portrait settle before the first letter and voice blip.
    nextLetter = elapsed + (step.cat ? catBeat : step.delayMs ?? 0);
    finished = null;
    reveal(reduceMQ.matches ? text.length : 0);
  }

  function type() {
    if (shown === text.length) return;
    if (reduceMQ.matches) return reveal(text.length);
    let n = shown;
    // A meow is one sound, so each of the cat's words arrives whole.
    while (step.cat && n < text.length && elapsed >= nextLetter) {
      const gap = text.indexOf(" ", n + 1);
      n = gap < 0 ? text.length : gap;
      nextLetter += catWord;
    }
    while (n < text.length && elapsed >= nextLetter) {
      const ch = text[n++];
      nextLetter += 1000 / story.typing;
      if (ch === ",") nextLetter += 110;
      if (".?!".includes(ch)) nextLetter += text[n] === "." ? 100 : 240;
    }
    if (n === shown) return;
    // Letters and digits speak. Spaces and punctuation are the breaths between.
    if (step.me && /[a-z0-9]/i.test(text[n - 1])) sound.tick();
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
    if (preview === "fireworks") {
      index = Math.max(0, story.script.findIndex(entry => entry.newYear)) - 1;
      chase = elapsed - chaseMs.end;
    }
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
      if (step.chase && age >= chaseMs.leap && age - dt < chaseMs.leap) sound.play("paws");
      const show = fireworks && !calm;
      if (show && hearBurst(age - dt, age)) sound.play("firework");
      const duration = step.chase ? chaseMs.end : show ? showMs : step.pause * 1000;
      if (closing == null && age >= duration) next();
    } else if (step) {
      type();
      // A finished line stays up long enough to read, longer for a longer one.
      const [base, perLetter] = step.cat ? story.catLinger : story.linger;
      if (closing == null && finished != null && !waits() && elapsed - finished >= base + perLetter * text.length) next();
    }
    const since = time => time == null ? undefined : elapsed - time;
    // Hold one readable frame of the chase for visitors who prefer still art.
    const running = calm ? (step?.chase ? chaseMs.still : chaseMs.end) : since(chase);
    view(elapsed - arrived, {
      index, step, landing: fadeIn, scratch: since(scratch), chase: chase == null ? null : running,
      fireworks: fireworks ? elapsed - start : null,
      shiver: step?.shiver ? elapsed - start : null, breath: since(breath), reply: since(reply),
    }, calm);
  }

  function advance() {
    if (closing != null) return;
    if (ride) {
      arrive(true);
      return draw(performance.now());
    }
    if ((step.me || step.cat) && shown < text.length) return reveal(text.length);
    if (step.chase) chase = elapsed - chaseMs.end;
    next();
  }
  function paintMute() {
    mute.setAttribute("aria-pressed", String(sound.muted));
    mute.setAttribute("aria-label", sound.muted ? story.unmute : story.mute);
  }
  function close() {
    if (closing != null) return;
    closing = elapsed;
    box.hidden = meow.hidden = skip.hidden = true;
    sound.stop();
    if (reduceMQ.matches) restore();
  }
  function restore() {
    controller.abort();
    root.hidden = true;
    canvas.hidden = box.hidden = meow.hidden = true;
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
