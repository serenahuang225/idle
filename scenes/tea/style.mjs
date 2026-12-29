// Which teahouse is being drawn, and what makes each one different: how big it
// is, how its side rooms are laid out, and which colors and textures it swaps.
// 0 is the tower, 1 the snow lodge, 2 the island house and 3 the spirit inn. The page sets
// `house` before this loads. Each house is wider, taller and deeper than the last.
export const house = Math.min(3, Math.max(0, +(globalThis.house ?? globalThis.process?.env?.HOUSE ?? 0) || 0));
const X = 4.6, GAP = 6.45;
export const HEIGHTS = [
  [7, 6.9, 6.6, 14, 6.4, 6.9, 6.4, 6.6, 7.6, 7.3],
  [7, 7.5, 7.1, 15.4, 7.1, 7.5, 7.1, 7.2, 8.4, 8.2],
  [7, 7.9, 7.6, 16.8, 7.6, 8, 7.6, 7.7, 9.2, 9],
  [7,8,8,17,8,8,8,8,9.5,10],
][house];
// How far the wings reach on each side, and how deep each floor is.
export const REACH = [
  [0, 6.6, 6.4, 6, 5.4, 5, 4.6, 4.2, 3.8, 3.2],
  // The lodge narrows like its roof, the island house steps back in terraces,
  // and the inn's right wing is a tower of its own.
  [0, 19, 18.6, 17.4, 15.8, 14, 12.2, 10.4, 8.6, 7],
  [0, 19.5, 19.5, 19.5, 14.4, 14.4, 14.4, 9.2, 9.2, 9.2],
  [0, 12, 12, 13.2, 11.4, 11.4, 12.8, 11.4, 12, 13.4],
][house];
export const DEEP = [
  [14, 14.6, 14.6, 14.2, 13.6, 13.1, 12.6, 12.1, 11.6, 11],
  [19, 19.8, 19.8, 19.4, 18.8, 18.3, 17.8, 17.3, 16.8, 16.2],
  [26, 27, 27, 27, 23.5, 23.5, 23.5, 20, 20, 20],
  [25,25,25,26,24,24,25,24,25,27],
][house];
// How much bigger the island and everything around it is.
export const SPREAD = [1, 1.55, 1.75, 1.78][house];
// The rock: half its width, its depth and where it ends.
export const ROCK = [{ w: 15.6, b: 18.6, end: -34 }, { w: 31, b: 27, end: -25 }, { w: 29.5, b: 31, end: -6.2 }, { w: 28.5, b: 28.5, end: -32 }][house];
// The gap between the inn's two towers.
export const APART = [0, 0, 0, 7.4][house];
// Where a wing starts.
export const start = (side) => (side < 0 ? X : GAP + APART);
// Side rooms sit in a row along each wing. A place counts outward from the
// middle: 1 is the nearest on the right, -2 the second on the left.
const rows = (i) => (house < 2 ? house + 1 : house===2 && i > 6 ? 2 : 3);
export function spans(i, side) {
  // Guests land on the left of the dock, so that side stays open.
  if (!REACH[i] || (i === 1 && side < 0)) return [];
  const n = rows(i), w = REACH[i] / n, from = side * start(side);
  return Array.from({ length: n }, (_, j) => ({ place: side * (j + 1), near: from + side * w * j, far: from + side * w * (j + 1), last: j === n - 1 }));
}
// Everything on the walls and roofs is drawn in the tower's colors, then
// swapped here, so furniture fits whichever house it is in.
const TONES = [
  {},
  {
    // Dark timber for red lacquer, camellias for cherry blossom.
    0xc2412f: 0x7d4e38, 0x8f2a2a: 0x4a3230, 0x8c3b2d: 0x5f4034, 0x8c5a3c: 0x5f4034, 0xa8322c: 0x6a4232, 0x6d1f22: 0x3e2a2a, 0x9c3a2c: 0x7d4e38,
    0x3f7468: 0x8a7a66, 0x3f7f73: 0xb39a72, 0x2c5c58: 0x8a7350, 0xe3b04e: 0xe0b464, 0x9a5a38: 0x7a5038, 0xc98545: 0xb8804e, 0x4b2a26: 0x3d2b2a,
    0xe08a9a: 0xc4465a, 0xe59a9f: 0xc4465a, 0xd9583c: 0xb84a44, 0x5d8a5b: 0x4c7a70, 0x3f7560: 0x3b6a68, 0x9fc070: 0xf2f7fc, 0x7da058: 0xe6eef6, 0x8fa870: 0xeef4fa, 0x6f9a55: 0x7fa39a,
    0xb0ca6c: 0xffffff, 0xffe3dc: 0xffffff, 0xffb25a: 0xffffff, 0xb5cf7c: 0xffffff, 0x9ec28a: 0xffffff, 0xffe6e0: 0xffffff, 0xfff1e2: 0xffffff,
    0x9a7acb: 0xbfdcee, 0xc6aae8: 0xf4fbff, 0xbeb2b0: 0xa9adbd, 0xb0a6ac: 0xa6abbc, 0x9a929c: 0x8d93a8, 0xc0b4aa: 0xb8bcc8,
    0x9c3048: 0x33507a, 0xa8384f: 0x3f6190, 0x6d2138: 0x22365a, 0xd8a0b0: 0xb8c0d0, 0xb8607a: 0xc8b8a4,
  },
  {
    // Coral white, vermilion and lagoon blue, with bright flowers.
    0xc2412f: 0xd6503a, 0x8f2a2a: 0x1f7a84, 0x8c3b2d: 0x2a8a90, 0x8c5a3c: 0xb98a5c, 0x4b2a26: 0x6a4434, 0x9a5a38: 0xb07a50, 0xc98545: 0xd9a868,
    0x3f7468: 0xf2e6d2, 0x3f7f73: 0xc65a3c, 0x2c5c58: 0xf2e6d2,
    0xe08a9a: 0xf0527a, 0xe59a9f: 0xf0527a, 0xd9583c: 0xf07a34, 0x5d8a5b: 0x3f9a62, 0x3f7560: 0x2f8a5c, 0x7da058: 0x6cb04e, 0x8fa870: 0x7fba58,
    0xffe3dc: 0xffd0c0, 0xffb25a: 0xffe07a, 0xb5cf7c: 0xd2ec84, 0x9ec28a: 0xb8e08a, 0xb0ca6c: 0xc8ec7a,
    0x9a7acb: 0xe8488a, 0xc6aae8: 0xffa0c0, 0xbeb2b0: 0xe0d2bc, 0xb0a6ac: 0xe6dac6, 0x9a929c: 0xc8baa8, 0xc0b4aa: 0xf0e6d4,
    0x9c3048: 0x1f8a96, 0xa8384f: 0x2fa0a8, 0x6d2138: 0x14606e, 0xb8607a: 0x7ac4c0,
  },
  {0xc2412f:0x67528f,0x8f2a2a:0x392c61,0x8c3b2d:0x393265,0x4b2a26:0x242043,0x9a5a38:0x68608c,0xc98545:0xaba0c9,0x3f7468:0x4a5599,0x3f7f73:0x7264ab,0x2c5c58:0x344477,0xe3b04e:0xffda81,0xe08a9a:0xb09cf8,0x7da058:0x98d7de,0x6f9a55:0x58c6cc,0x9c3048:0x6359a4,0xbeb2b0:0x908bce,0xffc877:0x9bffff},
][house];
export const tone = (c) => TONES[c] ?? c;
// Textures drawn differently here. `paint.mjs` has a picture for each.
export const SKINS = [
  {},
  { tiles: "thatch", ginkgo: "camellia", cranes: "snowcranes", wisteria: "snowbamboo", hills: "village", coffer: "beams", lacquer: "timber", noren: "snowcloth", waves: "stitched", carpet: "wool", floor: "oldfloor", pale: "knotty", dark: "logs" },
  { tiles: "clay", ginkgo: "hibiscus", cranes: "turtles", wisteria: "blooms", hills: "lagoon", coffer: "sailcloth", lacquer: "crest", noren: "seacloth", waves: "dyed", carpet: "woven", floor: "driftwood", rock: "coral", pale: "shiplap", dark: "cane" },
  {tiles:"tiles",ginkgo:"wisteria",hills:"night",rock:"rock",waves:"night",lacquer:"indigo",noren:"snowcloth",floor:"parquet",pale:"chevron",dark:"starwood"},
];
// The outside walls of each floor: a texture and a color.
export const walls = [
  [null, ["lacquer", 0xf0d0b8], ["plaster", 0xe8c9a0], ["lacquer", 0xffffff], ["plaster", 0xf6dcc0], ["pale", 0xd9a878], ["plaster", 0xc8dcc0], ["plaster", 0xb8d4dc], ["lacquer", 0xf2b8a8], ["pale", 0xe8c090]],
  [null, ["dark", 0xf0e0d4], ["plaster", 0xf6f0e6], ["lacquer", 0xffffff], ["plaster", 0xfaf4ec], ["dark", 0xf6e4d4], ["plaster", 0xeef2f4], ["plaster", 0xdfe8f0], ["dark", 0xf0dccc], ["plaster", 0xf6eee2]],
  [null, ["rock", 0xffffff], ["rock", 0xfff4e4], ["lacquer", 0xffffff], ["plaster", 0xfff6e6], ["rock", 0xffffff], ["plaster", 0xd4f0ea], ["plaster", 0xc4ecf0], ["lacquer", 0xffffff], ["plaster", 0xffeedc]],
  [null,...Array.from({length:9},(_,i)=>[i%2?"night":"indigo",0xd4c7ff])],
][house];
// How the light falls: tints for the sunny and the shaded side of things.
export const LIGHT = [[[1, 1, 1], [1, 1, 1]], [[0.96, 1.0, 1.1], [0.98, 1.08, 1.22]], [[1.06, 1.03, 0.96], [0.98, 1.16, 1.14]],[[1.04,.98,1.2],[.98,1.16,1.48]]][house];
