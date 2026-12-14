// The dialogue box. My lines type out a letter at a time with a soft blip, the
// cat answers in sounds, and a pause puts the box away. A click or key finishes
// the line being typed, then moves on. Left alone, the scene plays by itself.
import { lighthouse } from "../../content/site.js";
import * as sound from "./sound.js";

const sentence = /[.!?]/, breathMark = /[,;:]/;

/**
 * els: { box, name, said, rest, live }. hooks: speaker(who), beam(name | null),
 * action(step) -> ms, breath(), cat(step), done(). `whole` shows lines at once.
 */
export function createTalk(els, hooks, whole) {
  const script = lighthouse.script, rate = lighthouse.typing || 21;
  let index = -1, step = null, began = 0, clock = 0;
  let text = "", due = [], shown = 0, complete = false, hold = 0, since = 0, stops = [];

  function show(who, line, quiet) {
    els.box.hidden = false;
    els.box.dataset.who = who ?? "";
    els.box.classList.toggle("sound", !!quiet);
    els.name.textContent = who ? lighthouse.names[who] : "";
    els.live.textContent = who ? `${lighthouse.names[who]}: ${line}` : line;
    if (who) hooks.speaker(who);
  }

  function reveal(count) {
    shown = count;
    els.said.textContent = text.slice(0, count);
    els.rest.textContent = text.slice(count);
  }

  function finish() {
    complete = true;
    since = clock;
    els.box.classList.add("done");
  }

  function enter(i) {
    index = i;
    step = script[i];
    began = clock;
    complete = false;
    els.box.classList.remove("done");
    if (!step) return hooks.done();
    stops = [].concat(step.beam ?? []);
    hooks.beam(stops[0] ?? null);
    if (step.pause != null) {
      els.box.hidden = true;
      hold = step.pause * 1000;
      return finish();
    }
    if (step.action) {
      hold = hooks.action(step);
      if (step.word) {
        text = step.word;
        show(null, text, true);
        reveal(text.length);
      } else els.box.hidden = true;
      return finish();
    }
    if (step.cat != null) {
      text = step.cat;
      show("cat", text, true);
      reveal(text.length);
      hold = hooks.cat(step) * 1000 + 1500;
      return finish();
    }
    text = step.me;
    show("me", text);
    // When each letter lands. Sentences and commas take a breath.
    due = [];
    let at = 250;
    for (let k = 0; k < text.length; k++) {
      due.push(at);
      const ch = text[k], next = text[k + 1];
      at += 1000 / rate;
      if (sentence.test(ch) && next === " ") at += 330;
      else if (ch === "." && next === ".") at += 110;
      else if (breathMark.test(ch)) at += 150;
    }
    // Long enough to read it once more, then the quiet after it.
    hold = Math.max(1700, text.split(" ").length * 340) + 900;
    if (step.breath) hooks.breath();
    reveal(0);
    if (whole) {
      reveal(text.length);
      hold += text.length * 45;
      finish();
    }
  }

  return {
    begin() {
      enter(0);
    },
    /** dt is the time since the last frame, in ms. */
    update(dt) {
      if (!step) return;
      clock += dt;
      if (!complete) {
        const elapsed = clock - began;
        let count = shown;
        while (count < text.length && due[count] <= elapsed) count++;
        if (count !== shown) {
          sound.blip(text[count - 1]);
          reveal(count);
          // A list of places shares the line evenly, in order.
          if (stops.length > 1) hooks.beam(stops[Math.min(stops.length - 1, Math.floor((count / text.length) * stops.length))]);
        }
        if (count >= text.length) finish();
      } else if (clock - since >= hold) enter(index + 1);
    },
    /** Finish the line being typed, or move on. Returns false once the script is over. */
    next() {
      if (!step) return false;
      if (!complete) {
        reveal(text.length);
        if (stops.length > 1) hooks.beam(stops.at(-1));
        finish();
      } else enter(index + 1);
      return true;
    },
    stop() {
      step = null;
      els.box.hidden = true;
      els.live.textContent = "";
    },
  };
}
