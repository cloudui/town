// Cuts and levels the lighthouse recordings into public/sounds/.
// Run on a Mac with `npm run sounds`. Add names to redo only those, as in `npm run sounds -- purr mouse`.
// A path among the arguments is the folder of recordings, which is ~/Downloads/sounds otherwise.
// It decodes and encodes with afconvert, which ships with macOS, so there is nothing to install.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";

// One entry per slot in `lighthouse.sounds`. Times are seconds into the recording.
//   loop:     seconds of the end blended back into the start, so the cut repeats without a seam.
//             What is left must be a whole number of seconds. The file is saved as <name>.loop.m4a
//             with a spare second of the same sound at each end, which lighthouse/sound.js skips.
//   fade:     seconds of fade in and fade out, for a sound that plays once
//   highpass: removes rumble below this many Hz
//   speed:    plays the recording this many times faster, which also raises its pitch.
//             `start` and `end` stay in seconds of the recording as it was.
//   even:     pulls quiet and loud stretches toward each other. 1 leaves them alone, 2 halves the gap.
//   rms:      average loudness of a loop in dB. Lower is quieter.
//   loud:     loudness of the loudest fifth of a second in dB, for a sound that plays once.
//             Sounds with the same number come out about equally loud, however long their tails are.
//   kbps:     size of the saved file
const cuts = {
  water: { from: "waves.mp3", start: 51.5, end: 92.5, loop: 3, even: 2.6, rms: -30, kbps: 96 },
  snow: { from: "snow.mp3", start: 12, end: 40, loop: 3, highpass: 90, rms: -36, kbps: 64 },
  // A purr is a softer thing than a meow, so it sits a little under them.
  purr: { from: "purr.mp3", start: 2.33, end: 5.2, fade: [0.06, 0.7], highpass: 30, loud: -24, kbps: 64 },
  // The last purr carries into the pause after it and fades out a few seconds before I talk again.
  purrLong: { from: "purr.mp3", start: 2.33, end: 7.9, fade: [0.06, 1.4], highpass: 30, loud: -24, kbps: 64 },
  mouse: { from: "mouse.mp3", start: 4.12, end: 4.64, fade: [0.005, 0.02], loud: -20, kbps: 64 },
  // Her answers start with the line, and her first word appears 0.28 s later, on the loud part of the call.
  meow: { from: "meow.mp3", start: 0, end: 0.84, fade: [0.005, 0.05], loud: -20, kbps: 64 },
  // Three mews 0.4 s apart, the same as `catWord` in lighthouse/index.js, so each word lands on one.
  meowThree: { from: "mewmewmew.mp3", start: 0.15, end: 1.72, fade: [0.06, 0.06], loud: -20, kbps: 64 },
  // This recording has some hiss behind it, so it eases in and out instead of stopping short.
  meowFlat: { from: "mrow.mp3", start: 0.04, end: 1.04, fade: [0.1, 0.32], highpass: 150, loud: -21, kbps: 64 },
  // "Mrrp?" rises at the end. The quiet at the front of the recording stays, so the call lands on her word.
  meowQuestion: { from: "meowquestion.mp3", start: 0, end: 0.78, fade: [0.005, 0.03], loud: -20, kbps: 64 },
  // A hiss is all noise, which sounds louder than a meow at the same number, so it sits a little under them.
  hiss: { from: "hiss.wav", start: 0.26, end: 1.22, fade: [0.1, 0.08], highpass: 300, loud: -22, kbps: 64 },
  // Her swipe is the third of seven swishes in the recording. It plays with the hiss, as her paw comes across.
  scratch: { from: "swish.mp3", start: 1.8, end: 2.28, fade: [0.005, 0.05], loud: -23, kbps: 64 },
  // The recording is a person running on boards. Sped up with the boom taken out, the steps are
  // quick and light enough for a cat: eleven of them over the second and a half of her run.
  paws: { from: "woodrun.mp3", start: 0.44, end: 3.04, speed: 1.75, fade: [0.01, 0.35], highpass: 220, loud: -24, kbps: 64 },
  // The boat creaks as it pushes off.
  drift: { from: "boat-creak.mp3", start: 0, end: 1.66, fade: [0.03, 0.04], loud: -24, kbps: 64 },
  // One big flap as the gull leaves the bow, then the smaller ones after it. The whole recording plays,
  // so the last flaps die away on their own.
  flutter: { from: "wingflap.wav", start: 0.3, end: 1.86, fade: [0.03, 0.12], loud: -21, kbps: 64 },
  // A short chatter of teeth under "Brr.", about eight clicks, with the last few dying away.
  breath: { from: "shiver.wav", start: 0.16, end: 0.86, fade: [0.005, 0.25], loud: -26, kbps: 64 },
};

const asked = process.argv.slice(2).filter(word => word in cuts);
const source = process.argv.slice(2).find(word => !(word in cuts)) ?? join(homedir(), "Downloads", "sounds");
const out = new URL("../public/sounds/", import.meta.url).pathname;
const work = mkdtempSync(join(tmpdir(), "sounds-"));
const gain = db => 10 ** (db / 20), toDb = x => 20 * Math.log10(Math.max(x, 1e-9));

function readWav(path) {
  const b = readFileSync(path);
  let at = 12, rate, count, data;
  while (at < b.length - 8) {
    const id = b.toString("ascii", at, at + 4), size = b.readUInt32LE(at + 4);
    if (id === "fmt ") { count = b.readUInt16LE(at + 10); rate = b.readUInt32LE(at + 12); }
    if (id === "data") { data = b.subarray(at + 8, at + 8 + size); break; }
    at += 8 + size + (size & 1);
  }
  const frames = data.length / 2 / count;
  const channels = Array.from({ length: count }, () => new Float32Array(frames));
  for (let i = 0; i < frames; i++) for (let c = 0; c < count; c++) channels[c][i] = data.readInt16LE((i * count + c) * 2) / 32768;
  return { rate, channels };
}

function writeWav(path, rate, channels) {
  const frames = channels[0].length, count = channels.length, bytes = frames * count * 2;
  const b = Buffer.alloc(44 + bytes);
  b.write("RIFF", 0); b.writeUInt32LE(36 + bytes, 4); b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(count, 22); b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * count * 2, 28); b.writeUInt16LE(count * 2, 32); b.writeUInt16LE(16, 34);
  b.write("data", 36); b.writeUInt32LE(bytes, 40);
  for (let i = 0; i < frames; i++) for (let c = 0; c < count; c++)
    b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(channels[c][i] * 32767))), 44 + (i * count + c) * 2);
  writeFileSync(path, b);
}

// A two-pole Butterworth high-pass.
function highpass(x, rate, hz) {
  const w = 2 * Math.PI * hz / rate, cos = Math.cos(w), alpha = Math.sin(w) / Math.SQRT2, a0 = 1 + alpha;
  const b0 = (1 + cos) / 2 / a0, b1 = -(1 + cos) / a0, a1 = -2 * cos / a0, a2 = (1 - alpha) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return x.map(v => {
    const y = b0 * v + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y;
    return y;
  });
}

// Reads through the samples `speed` times as fast, taking each new one from between its two neighbours.
function faster(x, speed) {
  return Float32Array.from({ length: Math.floor((x.length - 1) / speed) }, (_, i) => {
    const at = i * speed, k = Math.floor(at);
    return x[k] + (x[k + 1] - x[k]) * (at - k);
  });
}

function measure(channels) {
  let sum = 0, peak = 0;
  for (const x of channels) for (const v of x) { sum += v * v; peak = Math.max(peak, Math.abs(v)); }
  return { rms: toDb(Math.sqrt(sum / channels.length / channels[0].length)), peak: toDb(peak) };
}

// The loudest fifth of a second, which is roughly how loud a short sound seems.
function loudest(channels, rate) {
  const size = Math.round(rate / 5), hop = Math.round(rate / 100), frames = channels[0].length;
  let most = 0;
  for (let at = 0; at === 0 || at + size <= frames; at += hop) {
    let sum = 0;
    const end = Math.min(frames, at + size);
    for (const x of channels) for (let i = at; i < end; i++) sum += x[i] * x[i];
    most = Math.max(most, sum / (end - at) / channels.length);
  }
  return toDb(Math.sqrt(most));
}

// Rides the level slowly, so a lull between waves does not drop to silence and a big one does not jump out.
function even(channels, rate, ratio) {
  const hop = Math.round(rate / 4), frames = channels[0].length, steps = Math.ceil(frames / hop);
  const loud = new Float64Array(steps);
  for (let k = 0; k < steps; k++) {
    let sum = 0, n = 0;
    for (let i = Math.max(0, (k - 2) * hop); i < Math.min(frames, (k + 3) * hop); i++, n++) for (const x of channels) sum += x[i] * x[i];
    loud[k] = toDb(Math.sqrt(sum / n / channels.length));
  }
  const middle = measure(channels).rms;
  const lift = Array.from(loud, (_, k) => {
    let sum = 0, n = 0;
    for (let j = Math.max(0, k - 4); j <= Math.min(steps - 1, k + 4); j++, n++) sum += loud[j];
    return Math.max(-9, Math.min(9, (middle - sum / n) * (1 - 1 / ratio)));
  });
  return channels.map(x => x.map((v, i) => {
    const at = Math.min(i / hop, steps - 1), k = Math.floor(at), next = Math.min(k + 1, steps - 1);
    return v * gain(lift[k] + (lift[next] - lift[k]) * (at - k));
  }));
}

// Blends the last `seconds` into the first, at equal power, and drops them from the end.
function seamless(x, rate, seconds) {
  const blend = Math.round(seconds * rate), length = x.length - blend, y = x.slice(0, length);
  for (let i = 0; i < blend; i++) {
    const turn = i / blend * Math.PI / 2;
    y[i] = x[i] * Math.sin(turn) + x[length + i] * Math.cos(turn);
  }
  return y;
}

function fade(x, rate, [rise, fall]) {
  const up = Math.round(rise * rate), down = Math.round(fall * rate);
  return x.map((v, i) => v * Math.min(1, i / up, (x.length - 1 - i) / down) ** 2);
}

mkdirSync(out, { recursive: true });
for (const [name, cut] of Object.entries(cuts)) {
  if (asked.length && !asked.includes(name)) continue;
  const raw = join(work, name + "-raw.wav"), cooked = join(work, name + ".wav");
  const file = join(out, name + (cut.loop ? ".loop.m4a" : ".m4a"));
  execFileSync("afconvert", ["-f", "WAVE", "-d", "LEI16", join(source, cut.from), raw]);
  // A recording made above 48 kHz is brought down to it, which is plenty and plays in every browser.
  if (readWav(raw).rate > 48000) execFileSync("afconvert", ["-f", "WAVE", "-d", "LEI16@48000", join(source, cut.from), raw]);
  const { rate, channels: heard } = readWav(raw);
  const speed = cut.speed ?? 1, whole = cut.speed ? heard.map(x => faster(x, speed)) : heard;
  const first = Math.round(cut.start / speed * rate), last = Math.round(cut.end / speed * rate);
  let channels = whole.map(x => x.slice(first, last));
  if (cut.highpass) {
    // Filter from two seconds early, so the filter has settled by the first sample kept.
    const lead = Math.min(first, 2 * rate);
    channels = whole.map(x => highpass(x.slice(first - lead, last), rate, cut.highpass).slice(lead));
  }
  if (cut.even) channels = even(channels, rate, cut.even);
  if (cut.loop) channels = channels.map(x => seamless(x, rate, cut.loop));
  if (cut.fade) channels = channels.map(x => fade(x, rate, cut.fade));
  const before = measure(channels);
  let lift = cut.loud != null ? cut.loud - loudest(channels, rate) : cut.rms - before.rms;
  // Never let the loudest point clip.
  lift = Math.min(lift, -1 - before.peak);
  channels = channels.map(x => x.map(v => v * gain(lift)));
  if (cut.loop && channels[0].length % rate) throw Error(`${name}: end - start - loop must be a whole number of seconds`);
  // The spare second at each end is the loop carried on, so the join never falls at the edge of the file.
  const saved = !cut.loop ? channels : channels.map(x => {
    const padded = new Float32Array(x.length + 2 * rate);
    padded.set(x.subarray(x.length - rate), 0);
    padded.set(x, rate);
    padded.set(x.subarray(0, rate), rate + x.length);
    return padded;
  });
  writeWav(cooked, rate, saved);
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", String(cut.kbps * 1000), cooked, file]);
  const after = measure(channels), seconds = channels[0].length / rate;
  console.log(`${name.padEnd(9)} ${seconds.toFixed(2).padStart(6)} s  ${(lift >= 0 ? "+" : "") + lift.toFixed(1)} dB  average ${after.rms.toFixed(1)} dB  loudest ${loudest(channels, rate).toFixed(1)} dB  peak ${after.peak.toFixed(1)} dB  ${Math.round(statSync(file).size / 1024)} KB`);
}
rmSync(work, { recursive: true });
