// The lighthouse sounds: local recordings, and the soft blip under my lines, which is made here.
// Empty slots make no requests. Nothing plays before the boat gesture.
import { lighthouse } from "../../content/site.js";
import { state } from "../state.js";

export function soundtrack() {
  const files = Object.entries(lighthouse.sounds).filter(([, path]) => path);
  const tracks = new Map();
  let context, volume, spoke = 0;

  function start() {
    if (context || !(files.length || lighthouse.voice) || !window.AudioContext) return;
    try { context = new AudioContext(); } catch { return; }
    context.resume().catch(() => {});
    volume = context.createGain();
    volume.gain.value = state.muted ? 0 : 1;
    volume.connect(context.destination);
    for (const [id, path] of files) {
      const url = import.meta.env.BASE_URL.replace(/\/?$/, "/") + path;
      tracks.set(id, fetch(url).then(response => {
        if (!response.ok) throw Error(path);
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(() => null));
    }
    for (const loop of ["music", "water", "snow", "lamp"]) play(loop, true);
  }

  async function play(name, loop = false) {
    if (!tracks.has(name) || context.state === "closed" || (state.muted && !loop)) return;
    const at = context.currentTime;
    const buffer = await tracks.get(name);
    if (!buffer || context.state === "closed" || (!loop && context.currentTime - at > 0.35)) return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    source.connect(volume);
    // A file named *.loop.* was cut by scripts/sounds.mjs. It repeats a whole number of seconds and
    // carries a spare second of the same sound at each end. Looping between those keeps the join
    // off the file's edges, where some browsers leave codec padding that plays as a gap.
    const spare = loop && /\.loop\.\w+$/.test(lighthouse.sounds[name]) ? 1 : 0;
    if (spare) {
      source.loopStart = spare;
      source.loopEnd = spare + Math.round(buffer.duration - 2 * spare);
    }
    source.start(0, spare);
  }

  // One letter of my lines. A recording in the `type` slot plays on every letter. Otherwise a short
  // triangle-wave blip stands in for my voice, spaced out so fast typing does not turn into a buzz.
  function tick() {
    if (tracks.has("type")) return play("type");
    const voice = lighthouse.voice;
    if (!voice || context?.state !== "running" || state.muted) return;
    const now = context.currentTime;
    if (now - spoke < voice.gap / 1000) return;
    spoke = now;
    const tone = context.createOscillator(), shape = context.createGain();
    tone.type = "triangle";
    tone.frequency.value = voice.pitch * 2 ** ((Math.random() * 2 - 1) * voice.wander / 12);
    // A quick rise and a longer fall, like a soft tap.
    shape.gain.setValueAtTime(0, now);
    shape.gain.linearRampToValueAtTime(voice.volume, now + 0.006);
    shape.gain.exponentialRampToValueAtTime(voice.volume / 100, now + 0.065);
    shape.gain.linearRampToValueAtTime(0, now + 0.07);
    tone.connect(shape).connect(volume);
    tone.start(now);
    tone.stop(now + 0.075);
  }

  return {
    start, play, tick,
    get muted() { return state.muted; },
    toggle() {
      state.muted = !state.muted;
      if (!context) return;
      context.resume().catch(() => {});
      volume.gain.setTargetAtTime(state.muted ? 0 : 1, context.currentTime, 0.012);
    },
    stop() { context?.close(); },
  };
}
