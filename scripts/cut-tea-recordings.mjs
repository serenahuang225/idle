// Cuts real recordings into the rain, stream and fire loops in tea/sounds/.
// They are listed in tea/sounds/SOURCES.md. Save each as <number>.mp3 in one folder:
// node scripts/cut-tea-recordings.mjs <folder> [rain night hearth]
// Needs afconvert, which comes with macOS.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const RATE = 32000, LAP = 30, BLEND = 1.5, tau = Math.PI * 2;
const [folder, ...named] = process.argv.slice(2), out = process.env.OUT || "tea/sounds";
if (!folder) throw new Error("Name the folder that holds the recordings.");
const dir = mkdtempSync(join(tmpdir(), "tea-cuts-"));
function read(id, from) {
  const file = join(dir, id + ".wav");
  execFileSync("afconvert", ["-f", "WAVE", "-d", "LEI16@" + RATE, "-c", "1", join(folder, id + ".mp3"), file]);
  const b = readFileSync(file), at = b.indexOf("data") + 8 + from * RATE * 2;
  return Float64Array.from({ length: (LAP + BLEND) * RATE }, (_, i) => b.readInt16LE(at + i * 2) / 32768);
}
// Takes away rumble below `low` and hiss above `high`.
function clean(x, low, high) {
  const a = 1 - Math.exp((-tau * low) / RATE), b = 1 - Math.exp((-tau * high) / RATE);
  let p = 0, q = 0, r = 0;
  return x.map((v) => { p += (v - p) * a; v -= p; q += (v - q) * a; v -= q; return (r += (v - r) * b); });
}
// Turns down what lies between the drops, by at most `most`, so the drops lead.
function part(x, most) {
  const level = [...x].map(Math.abs).sort((a, b) => a - b)[Math.floor(x.length * 0.97)];
  let env = 0, gain = 1;
  return x.map((v) => { env = Math.max(Math.abs(v), env * 0.9993); gain += (Math.max(most, Math.min(1, env / level)) - gain) * 0.02; return v * gain; });
}
// The end melts into the start, so the loop has no seam.
const lap = (x) => Float64Array.from({ length: LAP * RATE }, (_, i) => { const f = i / (BLEND * RATE); return f < 1 ? x[i] * Math.sqrt(f) + x[i + LAP * RATE] * Math.sqrt(1 - f) : x[i]; });
// Sets the average loudness in decibels. Peaks are rounded off below 1 / `cap`.
const loud = (x, db, cap = 1.4) => { const now = Math.sqrt(x.reduce((n, v) => n + v * v, 0) / x.length), by = 10 ** (db / 20) / now; return x.map((v) => Math.tanh(v * by * cap) / cap); };
function save(name, x) {
  const b = Buffer.alloc(44 + x.length * 2), file = join(dir, name + "-cut.wav");
  b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
  // Players may leave a tiny gap between laps, so the very ends are faded.
  x.forEach((v, i) => b.writeInt16LE(Math.round(v * Math.min(1, Math.min(i, x.length - 1 - i) / 480) * 32000), 44 + i * 2));
  writeFileSync(file, b);
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "80000", file, join(out, name + ".m4a")]);
}
const both = (a, b) => a.map((v, i) => v + b[i]);
const cuts = {
  // Three stretches at once, for a fuller patter.
  rain: () => loud([36, 84, 126].map((from) => lap(part(clean(read(664162, from), 200, 8000), 0.3))).reduce(both), -27, 3),
  night: () => both(loud(lap(part(clean(read(363120, 0.5), 250, 5000), 0.5)), -24, 1.1), loud(lap(clean(read(175020, 10), 2000, 9000)), -34, 1.1)),
  hearth: () => loud(lap(part(clean(read(414767, 12), 120, 9000), 0.5)), -23),
};
for (const name of named.length ? named : Object.keys(cuts)) save(name, cuts[name]());
rmSync(dir, { recursive: true });
