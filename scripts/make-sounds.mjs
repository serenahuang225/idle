// Writes the music loops and effects in spa/sounds/. Everything is synthesized
// here, so there is nothing to license. Needs afconvert, which comes with macOS.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const RATE = 22050,
  tau = Math.PI * 2;
const dir = mkdtempSync(join(tmpdir(), "spa-sounds-"));
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function wav(name, data) {
  const out = Buffer.alloc(44 + data.length * 2);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + data.length * 2, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(RATE, 24);
  out.writeUInt32LE(RATE * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(data.length * 2, 40);
  data.forEach((v, i) =>
    out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2),
  );
  writeFileSync(name, out);
}
const pitch = (note) => 440 * 2 ** ((note - 69) / 12);
// A plucked or struck note. `parts` are [frequency ratio, level, decay speed].
function strike(buf, at, note, level, parts, length = 3) {
  const f = pitch(note),
    start = Math.floor(at * RATE);
  for (let i = 0; i < length * RATE; i++) {
    const t = i / RATE;
    let v = 0;
    for (const [ratio, l, decay] of parts)
      v += l * Math.sin(tau * f * ratio * t) * Math.exp(-t * decay);
    // Wrapping around the end makes the loop seamless.
    buf[(start + i) % buf.length] += v * level * Math.min(1, t * 250);
  }
}
const marimba = [[1, 1, 4], [4, 0.25, 12], [10, 0.06, 25]],
  harp = [[1, 1, 1.8], [2, 0.4, 3], [3, 0.15, 5]],
  bell = [[1, 1, 1.4], [2.76, 0.35, 3], [5.4, 0.12, 6]],
  koto = [[1, 1, 2.6], [2, 0.6, 4], [3, 0.35, 6], [5, 0.12, 9]],
  soft = [[1, 1, 1.1], [2, 0.12, 2]];
// Instrument, scale, bass notes, seconds a beat, and how loud the water is.
const tunes = [
  [marimba, [60, 62, 64, 67, 69, 72, 74], [36, 41, 43, 41], 0.5, 0.05],
  [marimba, [65, 67, 69, 72, 74, 77, 79], [41, 46, 48, 46], 0.42, 0.08],
  [bell, [62, 66, 69, 71, 74, 78, 81], [38, 43, 45, 43], 0.62, 0.025],
  [koto, [62, 63, 67, 69, 70, 74, 75], [38, 43, 39, 45], 0.66, 0.05],
  [koto, [62, 63, 66, 67, 69, 70, 74], [38, 38, 43, 39], 0.52, 0.03],
  [harp, [60, 64, 66, 67, 71, 72, 76], [36, 43, 42, 43], 0.62, 0.11],
  [harp, [65, 69, 72, 74, 76, 77, 81], [41, 48, 46, 48], 0.58, 0.02],
  [soft, [59, 62, 66, 69, 71, 74, 78], [35, 40, 42, 40], 0.7, 0.02],
];
tunes.forEach(([voice, scale, bass, beat, water], j) => {
  seed = 91 + j * 1013;
  const beats = 32,
    buf = new Float64Array(Math.round(beats * beat * RATE));
  let step = 3;
  for (let b = 0; b < beats; b++) {
    if (b % 8 === 0) {
      const root = bass[(b / 8) % 4];
      strike(buf, b * beat, root + 12, 0.17, soft, 5);
      strike(buf, b * beat, root + 19, 0.09, soft, 5);
    }
    // A wandering melody that repeats its first half, with rests.
    if (b === 16) seed = 91 + j * 1013;
    const move = rand(),
      rest = rand();
    step = Math.max(0, Math.min(6, step + Math.round(move * 2.4)));
    if (rest > -0.35) strike(buf, b * beat, scale[step], 0.16, voice);
    if (rest > 0.55)
      strike(buf, (b + 0.5) * beat, scale[Math.max(0, step - 2)], 0.09, voice);
  }
  // Water: filtered noise that swells gently a whole number of times a loop.
  let low = 0,
    lower = 0;
  for (let i = 0; i < buf.length; i++) {
    low += (rand() - low) * 0.16;
    lower += (low - lower) * 0.02;
    const swell = 0.65 + 0.35 * Math.sin((tau * 3 * i) / buf.length);
    buf[i] += (low - lower) * water * swell * 2.2;
  }
  const file = join(dir, j + ".wav");
  wav(file, buf);
  execFileSync("afconvert", [
    ...["-f", "m4af", "-d", "aac", "-b", "56000"],
    file,
    "spa/sounds/music-" + j + ".m4a",
  ]);
});
const effect = (seconds, fn) =>
  Float64Array.from({ length: Math.round(seconds * RATE) }, (_, i) => {
    const t = i / RATE;
    return fn(t) * Math.min(1, t * 200, (seconds - t) * 60);
  });
// A guest's happy squeak: two quick rising notes.
let phase = 0;
wav("spa/sounds/chirp.wav", effect(0.34, (t) => {
  const u = t % 0.17,
    f = 620 + (t > 0.17 ? 260 : 0) + 1500 * u;
  phase += (tau * f) / RATE;
  return 0.42 * Math.sin(phase + 0.5 * Math.sin(phase * 2)) * Math.sin((Math.PI * u) / 0.17);
}));
const chord = (seconds, notes, gap) => {
  const buf = new Float64Array(Math.round(seconds * RATE));
  notes.forEach((n, k) => strike(buf, k * gap, n, 0.2, bell, seconds - k * gap));
  return effect(seconds, (t) => buf[Math.round(t * RATE)] || 0);
};
wav("spa/sounds/sparkle.wav", chord(1.1, [84, 88, 91, 96], 0.07));
wav("spa/sounds/cheer.wav", chord(2.2, [72, 76, 79, 84, 88, 91], 0.11));
// The sounds of the place. Each loops, and the map sets how loud each one is
// from what is on screen: water, wind, birds by day, crickets by night, steam.
const loop = (name, seconds, fn) => {
  const buf = new Float64Array(Math.round(seconds * RATE));
  fn(buf);
  // Fade the end into the start so the loop has no seam.
  const n = Math.round(RATE * 0.8);
  const out = buf.slice(0, buf.length - n);
  for (let i = 0; i < n; i++) {
    const k = i / n;
    out[i] = buf[i] * Math.sqrt(k) + buf[out.length + i] * Math.sqrt(1 - k);
  }
  const file = join(dir, name + ".wav");
  wav(file, out);
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "48000", file, "spa/sounds/" + name + ".m4a"]);
};
const noise = (buf, fast, slow, level) => {
  let a = 0,
    b = 0;
  for (let i = 0; i < buf.length; i++) {
    a += (rand() - a) * fast;
    b += (a - b) * slow;
    buf[i] += (a - b) * level(i / RATE);
  }
};
// A short tone that bends, for drops, birds and crickets.
const peep = (buf, at, length, from, to, level) => {
  let ph = 0;
  const start = Math.floor(at * RATE);
  for (let i = 0; i < length * RATE && start + i < buf.length; i++) {
    const u = i / (length * RATE);
    ph += (tau * (from + (to - from) * u)) / RATE;
    buf[start + i] += Math.sin(ph) * Math.sin(Math.PI * u) ** 1.5 * level;
  }
};
const some = () => (rand() + 1) / 2;
seed = 4001;
loop("water", 14.8, (buf) => {
  noise(buf, 0.22, 0.03, (t) => 0.42 + 0.12 * Math.sin(t * 1.7) * Math.sin(t * 0.61));
  for (let k = 0; k < 150; k++) {
    const f = 380 + some() * 900;
    peep(buf, some() * 14.6, 0.05 + some() * 0.07, f, f * (1.3 + some() * 0.5), 0.05 + some() * 0.07);
  }
});
loop("wind", 16.8, (buf) => noise(buf, 0.035, 0.004, (t) => 1.5 * (0.55 + 0.3 * Math.sin(t * 0.75) + 0.15 * Math.sin(t * 1.9))));
loop("birds", 18.8, (buf) => {
  for (let k = 0; k < 11; k++) {
    const at = k * 1.65 + some() * 0.9,
      f = 2100 + some() * 1500,
      n = 2 + Math.floor(some() * 4),
      far = 0.05 + some() * 0.1;
    for (let j = 0; j < n; j++) peep(buf, at + j * 0.13, 0.09, f * (1 + 0.08 * (j % 2)), f * (1.22 - 0.1 * (j % 3)), far);
  }
});
loop("crickets", 12.8, (buf) => {
  for (const [f, gap, level] of [[4100, 0.62, 0.075], [3700, 0.81, 0.05], [4500, 1.07, 0.035]])
    for (let at = 0; at < 12.5; at += gap) for (let j = 0; j < 4; j++) peep(buf, at + j * 0.048, 0.04, f, f * 1.01, level);
});
loop("steam", 10.8, (buf) => noise(buf, 0.85, 0.35, (t) => 0.2 + 0.09 * Math.sin(t * 1.16)));
rmSync(dir, { recursive: true });
