// Writes the music and effects in tea/sounds/, all synthesized, so there is nothing
// to license. Rain, stream and fire are recordings: see cut-tea-recordings.mjs. Needs afconvert, which comes with macOS.
// Name some to make only those: node scripts/make-tea-sounds.mjs spirits snow
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const RATE = 32000, tau = Math.PI * 2;
let seed = 5;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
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
  data.forEach((v, i) => out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 31000), 44 + i * 2));
  writeFileSync(name, out);
}
const named = process.argv.slice(2), wanted = (name) => !named.length || named.includes(name);
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const add = (buf, at, seconds, fn) => {
  const start = Math.floor(at * RATE);
  // Wrapping around the end makes the loop seamless.
  for (let i = 0; i < seconds * RATE; i++) buf[(start + i) % buf.length] += fn(i / RATE);
};
// A real plucked string: a burst of noise runs round a loop and softens.
// `press` bends the note up and lets it fall, like a hand behind the koto bridge.
const string = (buf, at, note, level, o = {}) => {
  const { hold = 0.996, soft = 0.5, spot = 0.17, press = 0, late = 0.12, length = 3.6, snap = 0 } = o;
  const base = RATE / hz(note), size = Math.ceil(base), n = Math.round(length * RATE), y = new Float64Array(n), burst = new Float64Array(size);
  let low = 0;
  for (let i = 0; i < size; i++) burst[i] = low += (rand() * 2 - 1 - low) * (1 - soft);
  const mean = burst.reduce((a, b) => a + b, 0) / size, gap = Math.round(size * spot);
  for (let i = 0; i < n; i++) {
    const t = i / RATE, bend = press * Math.max(0, Math.min(1, (t - late) * 14)) * Math.exp(-Math.max(0, t - late - 0.16) * 7);
    const back = i - (base / 2 ** (bend / 12) - 0.5), j = Math.floor(back), f = back - j;
    const read = (k) => (k < 0 ? 0 : y[k]), one = read(j) * (1 - f) + read(j + 1) * f, two = read(j - 1) * (1 - f) + read(j) * f;
    y[i] = (i < size ? burst[i] - mean - (i >= gap ? burst[i - gap] - mean : 0) : 0) + hold * 0.5 * (one + two);
  }
  const peak = y.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9);
  add(buf, at, length, (t) => {
    const v = y[Math.round(t * RATE)] || 0;
    return level * (v / peak + (snap ? snap * (rand() * 2 - 1) * Math.exp(-t * 130) : 0)) * Math.min(1, (length - t) * 8);
  });
};
const koto = (buf, at, note, level, o) => string(buf, at, note, level, { soft: 0.45, ...o });
// Three strings over skin: short, bright, with the slap of the pick.
const shamisen = (buf, at, note, level) => string(buf, at, note, level, { hold: 0.982, soft: 0.12, spot: 0.08, length: 1.1, snap: 0.5 });
// Bamboo flute. Notes start low and breathy, and the shake arrives late.
const bamboo = (buf, at, note, length, level, o = {}) => {
  const { scoop = 0.9, air = 0.3, shake = 0.35, rate = 4.6, fall = 0.5 } = o, f = hz(note), total = length + 0.25;
  let p = 0, a = 0, b = 0;
  add(buf, at, total, (t) => {
    const end = total - t, wide = shake * Math.min(1, Math.max(0, t - 0.45) * 1.4);
    const slide = -scoop * Math.exp(-t * 11) - fall * Math.max(0, 1 - end / 0.22) + wide * Math.sin(tau * rate * t);
    p += (tau * f * 2 ** (slide / 12)) / RATE;
    // Breath is noise tuned near the note.
    a += (rand() * 2 - 1 - a) * Math.min(0.9, (f * 5) / RATE);
    b += (a - b) * Math.min(0.9, (f * 2) / RATE);
    const env = Math.min(1, t * 9) * Math.min(1, Math.max(0, end * 5)) * (1 + 0.16 * Math.sin(tau * rate * t) * Math.min(1, t));
    return level * env * (Math.sin(p) + 0.22 * Math.sin(2 * p + 0.4) + 0.1 * Math.sin(3 * p) + (a - b) * (air + 1.6 * Math.exp(-t * 16)));
  });
};
// Mouth organ: a still, high cluster that swells and fades.
const reeds = (buf, at, notes, length, level) => {
  for (const n of notes) {
    const f = hz(n);
    add(buf, at, length, (t) => level * Math.sin((Math.PI * t) / length) ** 1.3 * (Math.sin(tau * f * t) + 0.5 * Math.sin(tau * 2 * f * t) + 0.3 * Math.sin(tau * 3 * f * t)));
  }
};
// Taiko: "don" on the skin, "ka" on the wooden rim.
const don = (buf, at, level, f = 68) => {
  let p = 0, n = 0;
  add(buf, at, 1.3, (t) => {
    p += (tau * f * (1 + 0.7 * Math.exp(-t * 32))) / RATE;
    n += (rand() * 2 - 1 - n) * 0.12;
    return level * (Math.sin(p) * Math.exp(-t * 4.6) + 0.35 * Math.sin(1.59 * p) * Math.exp(-t * 11) + 1.3 * n * Math.exp(-t * 55));
  });
};
const ka = (buf, at, level) => add(buf, at, 0.12, (t) => level * (Math.sin(tau * 820 * t) + 0.6 * Math.sin(tau * 1930 * t) + 0.4 * (rand() * 2 - 1)) * Math.exp(-t * 60));
// Metal: a hand gong for festivals, a temple bowl for quiet nights.
const kane = (buf, at, level, d) => add(buf, at, 0.5, (t) => level * [2090, 3170, 4480, 5630].reduce((v, f, i) => v + (Math.sin(tau * f * t) * Math.exp(-t * d * (1 + i * 0.3))) / (1 + i), 0));
const bowl = (buf, at, level) => add(buf, at, 6, (t) => level * Math.min(1, t * 200, (6 - t) * 2) * (Math.sin(tau * 587 * t) * Math.exp(-t * 0.8) + 0.5 * Math.sin(tau * 589.4 * t) * Math.exp(-t * 0.8) + 0.4 * Math.sin(tau * 1620 * t) * Math.exp(-t * 1.6) + 0.2 * Math.sin(tau * 3110 * t) * Math.exp(-t * 3)));
// A wooden hall. The second pass carries the tail over the loop point.
function hall(buf, wet) {
  const out = new Float64Array(buf.length);
  for (const [ms, back] of [[43.7, 0.74], [52.3, 0.71], [61.1, 0.68], [71.9, 0.65]]) {
    const line = new Float64Array(Math.round((ms * RATE) / 1000));
    let at = 0, low = 0;
    for (const keep of [0, 1]) for (let i = 0; i < buf.length; i++) {
      const v = line[at];
      low += (v - low) * 0.4;
      line[at] = buf[i] + low * back;
      at = (at + 1) % line.length;
      if (keep) out[i] += v;
    }
  }
  return buf.map((v, i) => v + out[i] * wet);
}
mkdirSync("tea/sounds", { recursive: true });
const dir = mkdtempSync(join(tmpdir(), "tea-sounds-"));
function save(name, buf) {
  const peak = buf.reduce((m, v) => Math.max(m, Math.abs(v)), 0), file = join(dir, name + ".wav");
  wav(file, buf.map((v) => (v / peak) * 0.85));
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "80000", file, "tea/sounds/" + name + ".m4a"]);
}
// Quiet nights: koto and bamboo flute in the "in" scale (D, E flat, G, A, B flat),
// with plenty of silence between phrases. Notes are [beat, pitch, length].
function evening() {
  const beat = 0.78, laps = 3, buf = new Float64Array(Math.round(32 * laps * beat * RATE));
  const tune = [[0, 69, 1.5], [1.5, 70, 0.5], [2, 74, 2], [4.5, 75, 0.5], [5, 74, 1], [6, 70, 2], [8, 69, 1], [9, 67, 0.5], [9.5, 69, 1.5], [12, 63, 1], [13, 62, 2.5], [16, 74, 1], [17, 75, 0.5], [17.5, 79, 1.5], [19, 81, 1], [20, 79, 0.5], [20.5, 75, 0.5], [21, 74, 2.5], [24, 70, 1], [25, 69, 0.5], [25.5, 67, 0.5], [26, 69, 2], [28.5, 63, 0.5], [29, 62, 2.5]];
  // Broken figures under the tune, one per bar. A null is a rest.
  const under = [[50, null, 57, 62, null, 57, null, null], [50, null, 58, 62, null, 63, 62, null], [55, null, 62, 67, null, 62, null, 57], [50, null, 57, null, 62, null, null, null], [50, null, 57, 62, 67, null, 62, null], [55, null, 63, 67, null, 62, null, null], [57, null, 63, 69, null, 63, null, 62], [50, null, 57, null, 50, null, null, null]];
  for (let lap = 0; lap < laps; lap++) {
    const t0 = lap * 32;
    under.forEach((bar, b) => bar.forEach((n, i) => n && koto(buf, (t0 + b * 4 + i / 2) * beat + rand() * 0.018, n, i ? 0.16 : 0.24)));
    for (const [at, n, len] of tune) {
      const t = (t0 + at) * beat;
      if (lap !== 1) koto(buf, t, n, lap ? 0.2 : 0.34, { press: len >= 1.5 ? 1 : 0, late: 0.35 });
      // Long koto notes are struck again, quickening like a bouncing ball.
      if (lap === 0 && len >= 2) for (let k = 0, d = 0.95; k < 4; k++, d += 0.3 / (k + 1)) koto(buf, t + d * beat, n, 0.15 - k * 0.025);
      if (lap > 0) bamboo(buf, t, n, len * beat, 0.075);
    }
    // A sweep down the strings opens each verse.
    if (lap !== 1) [86, 82, 81, 79, 75, 74, 70, 69].forEach((n, k) => koto(buf, (t0 + 30.6) * beat + k * 0.07, n, 0.1 + k * 0.008));
    bowl(buf, t0 * beat, 0.09);
    don(buf, t0 * beat, 0.16, 58);
    don(buf, (t0 + 16) * beat, 0.12, 58);
    reeds(buf, t0 * beat, [81, 82, 86], 15 * beat, 0.009);
    reeds(buf, (t0 + 16) * beat, [79, 81, 86], 15 * beat, 0.009);
  }
  save("evening", hall(buf, 0.13));
}
// Festival nights: shrill flute, shamisen, taiko and hand gong in the brighter
// "yo" scale (D, E, G, A, B), with a skipping beat.
function festival() {
  const beat = 0.43, laps = 3, buf = new Float64Array(Math.round(32 * laps * beat * RATE));
  const tune = [[0, 81, 1], [1, 83, 0.6], [1.67, 81, 0.33], [2, 79, 1], [3, 76, 1], [4, 79, 0.6], [4.67, 81, 0.33], [5, 79, 1], [6, 74, 1.7], [8, 76, 0.6], [8.67, 79, 0.33], [9, 81, 1], [10, 83, 0.6], [10.67, 86, 0.33], [11, 83, 1], [12, 81, 2.7], [16, 86, 1], [17, 83, 0.6], [17.67, 86, 0.33], [18, 88, 1], [19, 86, 1], [20, 83, 0.6], [20.67, 81, 0.33], [21, 79, 1], [22, 81, 1.7], [24, 79, 0.6], [24.67, 76, 0.33], [25, 74, 1], [26, 76, 0.6], [26.67, 79, 0.33], [27, 76, 1], [28, 74, 2.7]];
  const roots = [50, 55, 52, 57, 50, 55, 52, 50];
  for (let lap = 0; lap < laps; lap++) for (let b = 0; b < 8; b++) {
    const t = (n) => (lap * 32 + b * 4 + n) * beat;
    // don, don, doko don, with rim clicks between.
    for (const [n, v] of [[0, 0.5], [1, 0.3], [2, 0.42], [2.67, 0.26], [3, 0.36]]) don(buf, t(n), v, n ? 82 : 66);
    for (const n of b % 2 ? [0.67, 1.67, 3.67] : [0.67, 1.67]) ka(buf, t(n), 0.09);
    if (b === 7) for (let k = 0; k < 6; k++) don(buf, t(2 + k / 3), 0.16 + k * 0.05, 92);
    for (let n = 0; n < 4; n++) { kane(buf, t(n), 0.035, 9); kane(buf, t(n + 0.67), 0.02, 40); }
    const r = roots[b];
    for (const [n, up, v] of [[0, 0, 0.22], [0.67, 12, 0.13], [1, 7, 0.17], [2, 0, 0.2], [2.67, 12, 0.13], [3, 7, 0.17], [3.67, 12, 0.11]]) shamisen(buf, t(n), r + (up === 7 && r === 52 ? 5 : up), v);
  }
  for (let lap = 0; lap < laps; lap++) for (const [at, n, len] of tune) {
    const t = (lap * 32 + at) * beat;
    if (lap !== 1) {
      // A quick finger flick before the strong notes.
      if (at % 2 === 0) bamboo(buf, t - (t > 0.05 ? 0.05 : 0), n + ([2, 7, 9].includes(n % 12) ? 2 : 3), 0.02, 0.05, { scoop: 0, shake: 0, fall: 0 });
      bamboo(buf, t, n, len * beat * 0.9, 0.15, { scoop: 0.4, air: 0.14, shake: 0.25, rate: 6, fall: 0.2 });
    }
    if (lap > 0) shamisen(buf, t, n - 12, 0.3);
    if (lap === 1 && len > 1) koto(buf, t, n, 0.14);
  }
  save("festival", hall(buf, 0.07));
}
if (wanted("evening")) evening();
if (wanted("festival")) festival();
const effect = (name, seconds, fn) => wanted(name) && wav("tea/sounds/" + name + ".wav", Float64Array.from({ length: Math.round(seconds * RATE) }, (_, i) => fn(i / RATE) * Math.min(1, (seconds - i / RATE) * 50)));
const ping = (t, f, d) => (t < 0 ? 0 : Math.sin(tau * f * t) * Math.exp(-t * d) * Math.min(1, t * 600));
effect("tap", 0.16, (t) => 0.5 * ping(t, 520, 38) + 0.3 * ping(t, 1040, 60));
effect("coin", 0.5, (t) => 0.28 * ping(t, 1760, 12) + 0.28 * ping(t - 0.07, 2349, 9) + 0.1 * ping(t - 0.07, 4710, 14));
effect("bell", 3, (t) => 0.42 * ping(t, 392, 1.3) + 0.24 * ping(t, 1048, 2.2) + 0.14 * ping(t, 2110, 4) + 0.18 * ping(t, 394.5, 1.2));
effect("cheer", 1.8, (t) => [74, 78, 81, 86, 90].reduce((n, x, k) => n + 0.17 * ping(t - k * 0.09, hz(x), 3), 0));
effect("build", 1.4, (t) => [0, 0.16, 0.32].reduce((n, d) => n + 0.4 * ping(t - d, 210, 24) + 0.16 * ping(t - d, 760, 40), 0) + [74, 81, 86].reduce((n, x, k) => n + 0.16 * ping(t - 0.5 - k * 0.07, hz(x), 4), 0));
let air = 0, low = 0;
effect("pour", 1.1, (t) => { air += (rand() * 2 - 1 - air) * (0.14 + 0.16 * t); low += (air - low) * 0.05; return (air - low) * 0.9 * Math.min(1, t * 9) * (0.7 + 0.3 * Math.sin(t * 43)) + 0.09 * Math.sin(tau * (420 + 420 * t) * t) * Math.min(1, t * 5); });
// Small high bells, like snow sliding off a wire.
const chime = (buf, at, note, level) => add(buf, at, 2.4, (t) => level * Math.min(1, t * 400) * (Math.sin(tau * hz(note) * t) * Math.exp(-t * 2.4) + 0.4 * Math.sin(tau * hz(note) * 2.76 * t) * Math.exp(-t * 6)));
// Wind or surf: soft noise that swells and falls `waves` times over the loop.
const weather = (buf, waves, level, dark) => {
  let a = 0, b = 0;
  const all = buf.length / RATE;
  add(buf, 0, all, (t) => {
    a += (rand() * 2 - 1 - a) * dark;
    b += (a - b) * dark;
    // It fades to nothing at the loop point, so the seam cannot be heard.
    return level * b * (0.12 + Math.sin((Math.PI * waves * t) / all) ** 4) * Math.min(1, t * 2, (all - t) * 2);
  });
};
// The snow lodge: a lone low flute over few koto notes, in another old scale
// (A, B, C, E, F), with bells far away and wind around the eaves.
function winter() {
  const beat = 0.92, laps = 2, buf = new Float64Array(Math.round(32 * laps * beat * RATE));
  const tune = [[0, 76, 2.5], [3, 77, 0.5], [3.5, 76, 1], [5, 72, 2.2], [8, 71, 1], [9, 72, 0.5], [9.5, 71, 1.2], [11, 69, 3.4], [16, 64, 1], [17, 65, 0.5], [17.5, 69, 1.6], [19.5, 71, 0.5], [20, 72, 2.4], [24, 76, 1], [25, 77, 0.5], [25.5, 81, 1.6], [27.5, 77, 0.5], [28, 76, 3.2]];
  const under = [[45, 0, 52, 0, 57], [45, 0, 53, 0, 60], [47, 0, 52, 0, 59], [45, 0, 52, 57, 0], [41, 0, 53, 0, 57], [45, 0, 52, 0, 60], [40, 0, 52, 0, 59], [45, 52, 57, 60, 64]];
  for (let lap = 0; lap < laps; lap++) {
    const t0 = lap * 32;
    under.forEach((bar, b) => bar.forEach((n, i) => n && koto(buf, (t0 + b * 4 + i * 0.75) * beat + rand() * 0.02, n, i ? 0.13 : 0.2, { hold: 0.9975, length: 4.5 })));
    for (const [at, n, len] of tune) {
      const t = (t0 + at) * beat;
      if (!lap) bamboo(buf, t, n - 12, len * beat, 0.13, { air: 0.42, shake: 0.42, rate: 4.1, scoop: 1.3 });
      else koto(buf, t, n, 0.26, { press: len > 1.5 ? 1 : 0, late: 0.4, hold: 0.9975, length: 4.5 });
      if (lap && len > 2) bamboo(buf, t + 0.4, n - 12, len * beat * 0.8, 0.07, { air: 0.5 });
    }
    for (const [at, n] of [[2, 88], [6.5, 95], [10.5, 88], [14, 93], [14.35, 96], [18.5, 89], [22.5, 95], [23, 88], [29.5, 93], [30, 88]]) chime(buf, (t0 + at) * beat, n, 0.035);
    reeds(buf, t0 * beat, [69, 76, 81], 15 * beat, 0.008);
    reeds(buf, (t0 + 16) * beat, [65, 72, 76], 15 * beat, 0.008);
    don(buf, t0 * beat, 0.13, 52);
    bowl(buf, (t0 + 15.5) * beat, 0.05);
  }
  weather(buf, 5, 0.85, 0.035);
  save("winter", hall(buf, 0.16));
}
// The island house: a lilting tune in the southern islands' own scale (C, E, F,
// G, B) for three-string lute and flute, with hand drum, clappers and surf.
function islands() {
  const beat = 0.5, laps = 4, buf = new Float64Array(Math.round(32 * laps * beat * RATE));
  const lute = (at, n, level) => string(buf, at, n, level, { hold: 0.989, soft: 0.26, spot: 0.13, length: 1.7, snap: 0.22 });
  const tune = [[0, 72, 1], [1, 76, 0.67], [1.67, 77, 0.33], [2, 79, 1.7], [4, 83, 1], [5, 84, 0.67], [5.67, 83, 0.33], [6, 79, 1.7], [8, 77, 1], [9, 79, 0.67], [9.67, 77, 0.33], [10, 76, 1], [11, 72, 1], [12, 71, 0.67], [12.67, 72, 0.33], [13, 76, 1], [14, 72, 1.8], [16, 79, 1], [17, 83, 0.67], [17.67, 84, 0.33], [18, 88, 1.7], [20, 84, 0.67], [20.67, 83, 0.33], [21, 79, 1], [22, 77, 1.7], [24, 76, 0.67], [24.67, 77, 0.33], [25, 79, 1], [26, 83, 0.67], [26.67, 79, 0.33], [27, 77, 1], [28, 76, 0.67], [28.67, 72, 0.33], [29, 71, 1], [30, 72, 1.8]];
  const roots = [48, 53, 48, 55, 48, 53, 55, 48];
  for (let lap = 0; lap < laps; lap++) {
    const t = (n) => (lap * 32 + n) * beat;
    for (let b = 0; b < 8; b++) {
      const r = roots[b], third = r === 48 ? 52 : r === 53 ? 57 : 59;
      for (const [n, note, v] of [[0, r, 0.24], [1, third, 0.13], [1.67, r + 12, 0.11], [2, r + 7, 0.17], [3, third, 0.13], [3.67, r + 12, 0.1]]) koto(buf, t(b * 4 + n), note, v, { hold: 0.994, length: 2.6 });
      if (lap) for (const [n, v] of [[0, 0.2], [2, 0.13], [2.67, 0.1], [3, 0.14]]) don(buf, t(b * 4 + n), v, n ? 150 : 112);
      if (lap % 2) for (const n of [0.67, 1, 1.67, 2.67, 3.67]) ka(buf, t(b * 4 + n), n === 1 ? 0.05 : 0.03);
    }
    for (const [at, n, len] of tune) {
      if (lap !== 2) lute(t(at), n - 12, lap ? 0.3 : 0.38);
      if (lap === 1 && len > 1.5) lute(t(at + 1), n - 12, 0.16);
      if (lap > 1) bamboo(buf, t(at), n, len * beat * 0.95, lap === 2 ? 0.12 : 0.08, { scoop: 0.5, air: 0.16, shake: 0.28, rate: 5.4, fall: 0.25 });
    }
  }
  weather(buf, 9, 0.6, 0.09);
  save("islands", hall(buf, 0.09));
}
if (wanted("winter")) winter();
if (wanted("islands")) islands();
// The spirit inn: slow bells and a glassy hum in a scale with no half steps
// (C sharp, D sharp, F sharp, G sharp, B), so nothing ever quite lands.
function spirits() {
  const beat = 0.88, laps = 2, buf = new Float64Array(Math.round(32 * laps * beat * RATE));
  // Glass: a pure note that arrives slowly and wavers against its own double.
  const glass = (at, note, length, level) => { const f = hz(note); add(buf, at, length, (t) => level * Math.sin((Math.PI * t) / length) ** 1.6 * (Math.sin(tau * f * t) + 0.8 * Math.sin(tau * f * 1.0035 * t) + 0.25 * Math.sin(tau * 2 * f * t))); };
  const tune = [[0, 78, 2], [2.5, 80, 1], [3.5, 83, 2.5], [7, 80, 1], [8, 78, 1.5], [9.5, 75, 0.5], [10, 73, 3], [14, 75, 1], [15, 78, 1], [16, 80, 2], [18.5, 83, 1], [19.5, 85, 2.5], [23, 83, 1], [24, 80, 1.5], [25.5, 78, 0.5], [26, 75, 2], [28.5, 73, 0.5], [29, 71, 3]];
  const under = [[54, 61, 66], [56, 63, 68], [51, 58, 66], [49, 56, 63], [52, 59, 68], [47, 59, 66], [49, 56, 68], [47, 54, 63]];
  for (let lap = 0; lap < laps; lap++) {
    const t = (n) => (lap * 32 + n) * beat;
    under.forEach((bar, b) => {
      bar.forEach((n, i) => koto(buf, t(b * 4 + [0, 1.5, 2.5][i]) + rand() * 0.03, n, i ? 0.1 : 0.15, { hold: 0.998, soft: 0.62, length: 5 }));
      glass(t(b * 4), bar[1], 5.2 * beat, 0.03);
      glass(t(b * 4 + 0.5), bar[2], 4.8 * beat, 0.022);
    });
    for (const [at, n, len] of tune) {
      if (!lap) { chime(buf, t(at), n, 0.11); if (len >= 2) chime(buf, t(at) + 0.34, n + 12, 0.028); }
      else { glass(t(at), n, len * beat + 0.9, 0.07); if (at % 2 === 0) chime(buf, t(at), n + 12, 0.035); }
    }
    for (const [at, n] of [[1.3, 95], [5.6, 99], [12.4, 97], [12.8, 102], [17.2, 95], [21.7, 99], [27.3, 104], [31, 97]]) chime(buf, t(at), n, 0.018);
    bowl(buf, t(0), 0.05);
    don(buf, t(16), 0.1, 48);
  }
  save("spirits", hall(buf, 0.2));
}
if (wanted("spirits")) spirits();
// What each place sounds like under its music. `lull` dips to almost nothing at
// the loop point, so the seam sounds like a breath.
const SCENE = 26, lull = (t) => Math.min(1, 0.06 + t / 1.6, 0.06 + (SCENE - t) / 1.6);
const place = (name, fn) => { if (!wanted(name)) return; const buf = new Float64Array(SCENE * RATE); fn(buf); save(name, buf); };
// Noise between two brightnesses, shaped over time.
const hiss = (buf, level, bright, dull, shape = () => 1) => {
  let a = 0, b = 0;
  add(buf, 0, SCENE, (t) => { a += (rand() * 2 - 1 - a) * bright; b += (a - b) * dull; return level * (a - b) * shape(t) * lull(t); });
};
const drops = (buf, n, low, high, level, d) => { for (let i = 0; i < n; i++) { const at = 1 + rand() * (SCENE - 2.2), f = low + rand() * (high - low), v = level * (0.3 + rand()); add(buf, at, 0.16, (t) => v * Math.sin(tau * f * (1 + t * 2.4) * t) * Math.exp(-t * d) * Math.min(1, t * 900)); } };
// Slow waves on sand, and a gull far away.
place("waves", (buf) => {
  for (const [n, v] of [[4, 0.8], [3, 0.4]]) hiss(buf, v, 0.3, 0.04, (t) => { const u = ((t * n) / SCENE + (n === 3 ? 0.5 : 0)) % 1; return u < 0.35 ? (u / 0.35) ** 2 : ((1 - u) / 0.65) ** 1.6; });
  for (const at of [8.2, 8.9, 19.4]) { let p = 0; add(buf, at, 0.5, (t) => { p += (tau * (1500 - 900 * t + 260 * Math.sin(t * 9))) / RATE; return 0.028 * Math.sin(p) * Math.sin((Math.PI * t) / 0.5); }); }
});
// The stars hum. Now and then one of them rings.
place("hum", (buf) => {
  for (const [n, v, w] of [[49, 0.16, 0.31], [56, 0.1, 0.23], [61, 0.05, 0.17], [68, 0.03, 0.29]]) add(buf, 0, SCENE, (t) => v * lull(t) * (0.65 + 0.35 * Math.sin(w * tau * t)) * (Math.sin(tau * hz(n) * t) + 0.5 * Math.sin(tau * hz(n) * 1.004 * t)));
  for (let i = 0; i < 11; i++) chime(buf, 1 + i * 2.05 + rand(), [87, 90, 92, 95, 97][Math.floor(rand() * 5)], 0.03);
});
// A blizzard heard from indoors: low wind, and snow ticking on paper screens.
place("snow", (buf) => {
  hiss(buf, 2.4, 0.045, 0.01, (t) => 0.4 + 0.6 * Math.sin((Math.PI * 4 * t) / SCENE) ** 2);
  hiss(buf, 0.5, 0.16, 0.09, (t) => 0.2 + 0.8 * Math.sin((Math.PI * 2 * t) / SCENE + 0.6) ** 4);
  drops(buf, 160, 2600, 5200, 0.018, 160);
});
effect("chime", 2.2, (t) => 0.3 * ping(t, hz(86), 2.4) + 0.12 * ping(t, hz(86) * 2.76, 6) + 0.22 * ping(t - 0.19, hz(93), 2.6) + 0.07 * ping(t - 0.19, hz(93) * 2.76, 7));
// A kettle: breath first, then a note that climbs and thins out.
let kettle = 0, breath = 0;
effect("whistle", 1.9, (t) => { kettle += (tau * (1180 + 720 * (1 - Math.exp(-t * 2.2)) + 14 * Math.sin(tau * 11 * t))) / RATE; breath += (rand() * 2 - 1 - breath) * 0.5; return Math.min(1, t * 5) * Math.min(1, (1.9 - t) * 1.6) * (0.2 * Math.sin(kettle) + 0.05 * Math.sin(2 * kettle) + 0.09 * breath); });
let rub = 0, dull = 0;
effect("whisk", 0.34, (t) => { rub += (rand() * 2 - 1 - rub) * 0.42; dull += (rub - dull) * 0.12; return 0.6 * (rub - dull) * Math.sin((Math.PI * t) / 0.34) ** 1.4 * (0.75 + 0.25 * Math.sin(tau * 46 * t)); });
// A match, a breath of flame, then the lantern glass settles.
let match = 0, flame = 0;
effect("lamp", 2.4, (t) => { match += (rand() * 2 - 1 - match) * 0.6; flame += (rand() * 2 - 1 - flame) * 0.03; return 0.5 * match * Math.min(1, t * 60) * Math.exp(-t * 11) + 2.2 * flame * Math.min(1, Math.max(0, t - 0.12) * 6) * Math.exp(-Math.max(0, t - 0.3) * 3) + [62, 69, 74, 81].reduce((n, x, k) => n + 0.12 * ping(t - 0.55 - k * 0.13, hz(x), 1.9), 0); });
effect("wonder", 3, (t) => [69, 74, 76, 81, 86, 88].reduce((n, x, k) => n + 0.13 * ping(t - k * 0.13, hz(x), 1.7) + 0.04 * ping(t - k * 0.13, hz(x) * 2.76, 5), 0));
rmSync(dir, { recursive: true });
