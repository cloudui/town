// Optional local recordings. Empty slots never create an audio context or make requests.
import { lighthouse } from "../../content/site.js";

let muted = false;
export function soundtrack() {
  const files = Object.entries(lighthouse.sounds).filter(([, path]) => path);
  const tracks = new Map();
  let context, volume;

  function start() {
    if (context || !files.length || !window.AudioContext) return;
    try { context = new AudioContext(); } catch { return; }
    context.resume().catch(() => {});
    volume = context.createGain();
    volume.gain.value = muted ? 0 : 1;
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
    if (!tracks.has(name) || context.state === "closed" || (muted && !loop)) return;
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

  return {
    start, play,
    get muted() { return muted; },
    toggle() {
      muted = !muted;
      if (!context) return;
      context.resume().catch(() => {});
      volume.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.012);
    },
    stop() { context?.close(); },
  };
}
