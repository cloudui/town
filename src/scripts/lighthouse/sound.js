// Sound for the lighthouse scene, made in the browser the way Blue Shoes does it:
// a bed of water, a lamp hum, a soft blip per typed letter and the cat's voice.
// A slot in `lighthouse.sounds` (site.js) swaps any of them for a file under public/.
// Nothing plays before a click or key press, and the mute choice is remembered.
import { lighthouse } from "../../content/site.js";

const key = "echen-sound";
const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
const slots = lighthouse.sounds ?? {};

let ac = null, master = null, lastBlip = 0, bedOn = false;
let running = [];   // looping sources, stopped on the way out
const players = new Map(); // <audio> elements for file slots, by name
let muted = false;
try {
  muted = localStorage.getItem(key) === "off";
} catch {
  // Storage can be disabled. Sound stays on for this visit.
}

function context() {
  if (ac) return ac;
  const AC = window.AudioContext ?? window.webkitAudioContext;
  if (!AC) return null;
  ac = new AC();
  master = ac.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(ac.destination);
  return ac;
}

/** Call from a click or key press so the browser lets the scene be heard. */
export function unlock() {
  const c = context();
  if (c?.state === "suspended") c.resume().catch(() => {});
  for (const el of players.values()) if (el.loop && el.paused) el.play().catch(() => {});
}

export const isMuted = () => muted;
export function setMuted(off) {
  muted = off;
  try {
    localStorage.setItem(key, off ? "off" : "on");
  } catch {
    // The button still works for this visit.
  }
  if (ac) master.gain.setTargetAtTime(off ? 0 : 1, ac.currentTime, 0.05);
  else for (const el of players.values()) el.muted = off;
}

const audible = () => ac && !muted && ac.state === "running";

// A recording plays through the same output, so one mute covers everything.
// Each slot keeps one player and starts it over when the sound comes round again.
function file(name, { loop = false, level = 0.5 } = {}) {
  if (!slots[name]) return null;
  let el = players.get(name);
  if (!el) {
    el = new Audio(base + slots[name].replace(/^\//, ""));
    el.loop = loop;
    players.set(name, el);
    const c = context();
    if (c) {
      const gain = c.createGain();
      gain.gain.value = level;
      c.createMediaElementSource(el).connect(gain).connect(master);
    } else {
      el.volume = level;
      el.muted = muted;
    }
  } else if (!loop) el.currentTime = 0;
  el.play().catch(() => {}); // no such file, or not allowed yet
  return el;
}

function noise(c, seconds, white) {
  const buffer = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate);
  const d = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    if (white) { d[i] = Math.random() * 2 - 1; continue; }
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = last * 3.5;
  }
  return buffer;
}

/** Water against the rocks, the hum of the lamp and any music file, faded in. */
export function startBed() {
  const c = context();
  if (!c || bedOn) return;
  bedOn = true;
  const now = c.currentTime;
  file("music", { loop: true, level: 0.35 });
  if (!file("water", { loop: true, level: 0.5 })) {
    // Low and slow, swelling like small waves.
    const src = c.createBufferSource();
    src.buffer = noise(c, 4);
    src.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;
    const gain = c.createGain();
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(0.1, now, 1.5);
    const lfo = c.createOscillator(), depth = c.createGain();
    lfo.frequency.value = 0.17;
    depth.gain.value = 0.045;
    lfo.connect(depth).connect(gain.gain);
    src.connect(filter).connect(gain).connect(master);
    src.start();
    lfo.start();
    running.push(src, lfo);
  }
  if (!file("hum", { loop: true, level: 0.3 })) {
    // Three quiet partials over a low root, breathing a little.
    const out = c.createGain();
    out.gain.value = 0;
    out.gain.setTargetAtTime(1, now, 2.5);
    out.connect(master);
    for (const [freq, level] of [[55, 0.03], [110, 0.016], [165, 0.006]]) {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = freq;
      g.gain.value = level;
      o.connect(g).connect(out);
      o.start();
      running.push(o);
    }
    const lfo = c.createOscillator(), depth = c.createGain();
    lfo.frequency.value = 0.09;
    depth.gain.value = 0.25;
    lfo.connect(depth).connect(out.gain);
    lfo.start();
    running.push(lfo);
  }
}

/** One typed letter. A blip every 60ms or so reads as a voice; more is a buzz. */
export function blip(letter) {
  if (!audible() || !/[a-z0-9]/i.test(letter)) return;
  const now = ac.currentTime;
  if (now - lastBlip < 0.062) return;
  lastBlip = now;
  if (file("blip", { level: 0.4 })) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = "triangle";
  // A little movement from letter to letter, so it is not a single tone.
  o.frequency.value = 174 * (1 + ((letter.toLowerCase().charCodeAt(0) % 7) - 3) * 0.018);
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(0.05, now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0008, now + 0.07);
  o.connect(g).connect(master);
  o.start(now);
  o.stop(now + 0.08);
}

// One mew: a reedy tone through two vowel filters, bending along `bend`
// (pitch as a multiple of `pitch` at the start, middle and end).
function mew(at, pitch, bend, length) {
  const o = ac.createOscillator();
  o.type = "sawtooth";
  o.frequency.setValueAtTime(pitch * bend[0], at);
  o.frequency.linearRampToValueAtTime(pitch * bend[1], at + length * 0.35);
  o.frequency.linearRampToValueAtTime(pitch * bend[2], at + length);
  const vibrato = ac.createOscillator(), wobble = ac.createGain();
  vibrato.frequency.value = 6.5;
  wobble.gain.value = pitch * 0.012;
  vibrato.connect(wobble).connect(o.frequency);
  const out = ac.createGain();
  out.gain.setValueAtTime(0, at);
  out.gain.linearRampToValueAtTime(0.5, at + 0.05);
  out.gain.setValueAtTime(0.5, at + length * 0.55);
  out.gain.exponentialRampToValueAtTime(0.001, at + length);
  // "Mee" opens to "ow": the vowel filters slide down as the mouth closes.
  for (const [from, to, q, level] of [[1250, 780, 5, 0.2], [2700, 1700, 7, 0.07]]) {
    const vowel = ac.createBiquadFilter(), g = ac.createGain();
    vowel.type = "bandpass";
    vowel.Q.value = q;
    vowel.frequency.setValueAtTime(from, at);
    vowel.frequency.linearRampToValueAtTime(to, at + length);
    g.gain.value = level;
    o.connect(vowel).connect(g).connect(out);
  }
  out.connect(master);
  o.start(at);
  vibrato.start(at);
  o.stop(at + length + 0.05);
  vibrato.stop(at + length + 0.05);
}

function burst(at, length, { white = true, type = "bandpass", from, to = from, q = 1, level }) {
  const src = ac.createBufferSource();
  src.buffer = noise(ac, length + 0.05, white);
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  const g = ac.createGain();
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(level, at + Math.min(0.03, length / 3));
  g.gain.exponentialRampToValueAtTime(0.001, at + length);
  src.connect(filter).connect(g).connect(master);
  src.start(at);
  src.stop(at + length + 0.05);
  return g;
}

const effects = {
  meow(word) {
    const now = ac.currentTime + 0.02;
    const count = (word.match(/meow/gi) ?? [1]).length;
    if (count > 1) {
      // A string of short complaints, each a little higher.
      for (let i = 0; i < count; i++) mew(now + i * 0.36, 560 + i * 35, [0.9, 1.25, 0.82], 0.27);
      return count * 0.36;
    }
    if (word.includes("?")) { mew(now, 540, [0.85, 1.05, 1.5], 0.46); return 0.5; }
    if (word.includes(".")) { mew(now, 500, [1.05, 1, 0.72], 0.34); return 0.38; }
    mew(now, 560, [0.88, 1.32, 0.8], 0.52);
    return 0.56;
  },
  purr() {
    // A soft rattle that rises and falls with two breaths.
    const now = ac.currentTime + 0.02, length = 1.7;
    const g = burst(now, length, { white: false, type: "lowpass", from: 260, level: 0.5 });
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(0, now);
    for (let i = 0; i < 2; i++) {
      g.gain.linearRampToValueAtTime(0.55, now + i * 0.85 + 0.3);
      g.gain.linearRampToValueAtTime(0.12, now + i * 0.85 + 0.8);
    }
    g.gain.linearRampToValueAtTime(0, now + length);
    const rattle = ac.createOscillator(), depth = ac.createGain();
    rattle.type = "sawtooth";
    rattle.frequency.value = 24;
    depth.gain.value = 0.3;
    rattle.connect(depth).connect(g.gain);
    rattle.start(now);
    rattle.stop(now + length + 0.05);
    return length;
  },
  hiss() {
    const now = ac.currentTime + 0.02;
    burst(now, 0.6, { type: "highpass", from: 3200, to: 2400, q: 0.7, level: 0.11 });
    return 0.6;
  },
  scratch() {
    const now = ac.currentTime + 0.16;
    for (let i = 0; i < 3; i++) burst(now + i * 0.07, 0.06, { from: 1500, to: 3600, q: 2.5, level: 0.16 });
    return 0.4;
  },
  squeak() {
    const now = ac.currentTime + 0.02;
    for (let i = 0; i < 3; i++) {
      const at = now + i * 0.11, o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(3100 + i * 180, at);
      o.frequency.exponentialRampToValueAtTime(4300 + i * 180, at + 0.05);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.045, at + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, at + 0.07);
      o.connect(g).connect(master);
      o.start(at);
      o.stop(at + 0.08);
    }
    return 0.4;
  },
};

/**
 * Play a named sound: meow, purr, hiss, scratch or squeak. `word` is the line as
 * written, which shapes a meow. Returns about how long it lasts in seconds, so
 * the scene can wait for it even when nothing is heard.
 */
export function play(name, word = name) {
  const make = effects[name];
  if (!make) return 0;
  if (slots[name]) {
    if (audible() || (!ac && !muted)) file(name);
    return name === "purr" ? 1.7 : 0.6;
  }
  if (!audible()) return name === "purr" ? 1.7 : name === "meow" ? Math.max(0.5, 0.36 * (word.match(/meow/gi) ?? [1]).length) : 0.5;
  return make(word);
}

/** Leaving the scene: fade everything, then let go of every node and file. */
export function stopAll() {
  for (const el of players.values()) { el.pause(); el.removeAttribute("src"); }
  players.clear();
  bedOn = false;
  const c = ac, sources = running, out = master;
  ac = master = null;
  running = [];
  if (!c) return;
  out.gain.setTargetAtTime(0, c.currentTime, 0.12);
  setTimeout(() => {
    for (const node of sources) {
      try { node.stop(); } catch { /* already stopped */ }
    }
    c.close().catch(() => {});
  }, 600);
}
