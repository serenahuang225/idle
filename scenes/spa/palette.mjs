import { Color } from "three";
// Colors for each resort: the ground's gradient, the water, and the short list
// that scenery is pulled toward.
export const palettes = [
  { land: 0xd3e8a8, far: 0x9ccfa4, water: 0x55b9bd, path: [0xfff1d0, 0xdcbf90], tones: [0x2f7a66, 0x58a273, 0x9cca7c, 0xd9e59a, 0xfbe9c6, 0xf6b27f, 0xe07b5a, 0x7a4f3f, 0xfff8ea, 0x6fc6c4] },
  { land: 0xffe6b0, far: 0xffc79e, water: 0x3cbfc6, path: [0xfff6e0, 0xeeb987], tones: [0x2f8f7f, 0x63b98b, 0xa9d68a, 0xfff0cc, 0xffc27a, 0xf58f68, 0xd96a5c, 0x8a5340, 0xfffaf0, 0x59cfd0] },
  { land: 0xeef2fd, far: 0xc9cdf2, water: 0x7ea9e0, path: [0xfff8f2, 0xb4bee6], tones: [0x4d5f98, 0x7f97cc, 0xb5c9ee, 0xe2eafb, 0xffffff, 0xf7cfc4, 0xe99a86, 0x7a5262, 0xffdf9f, 0x8fd2e4] },
  { land: 0xfbded3, far: 0xe9b9d4, water: 0x7cc2ba, path: [0xfff5ea, 0xdc9fa6], tones: [0x9a4a6b, 0xdc7490, 0xf4a5ae, 0xfcd0c8, 0xfff1e4, 0xc9443f, 0x45375f, 0xffc46b, 0x86bfa4, 0xb07a9e] },
  { land: 0xffd9a0, far: 0xf2a184, water: 0x35b3aa, path: [0xfff1d2, 0xdd9a68], tones: [0x3f8573, 0x7cb087, 0xc6cf90, 0xffe9bd, 0xf9bd78, 0xe98658, 0xb9543f, 0x7a3f4a, 0xfff6e4, 0x3fc0b4] },
  { land: 0x5fb4c4, far: 0x3f6fae, water: 0x2b4f93, path: [0xdcf4ec, 0x3f86a8], tones: [0x34508f, 0x4c8bbd, 0x7fd0d2, 0xc9f2ea, 0xf58fa8, 0xff8a63, 0xb18af2, 0x6b4aa8, 0xfff2e0, 0xffd08a] },
  { land: 0xf1e3fb, far: 0xbfb6ee, water: 0x9fa6e8, path: [0xfffbf2, 0xc6b4ea], tones: [0x8f86d6, 0xbdb2f0, 0xe2d8fb, 0xffffff, 0xffdbe8, 0xffb7cf, 0xffe0a3, 0xffc27a, 0xa9d3f5, 0x7f9fe0] },
  { land: 0x463a86, far: 0x2a2358, water: 0x8a63dc, path: [0xa597f0, 0x5fd6d2], tones: [0x2a2358, 0x4a3f94, 0x7b66c9, 0xb79af0, 0xf0a6c8, 0xffd0a8, 0xfff0e2, 0x5fd6d2, 0xffb45c, 0x3b7fc4] },
];
// A resort reopened by moonlight keeps its shapes but turns toward violet.
const turned = new Map();
export function paletteOf(place, moons = 0) {
  if (!moons) return palettes[place];
  const key = place * 10 + moons;
  if (!turned.has(key)) {
    const c = new Color(),
      shift = (hex) => c.setHex(hex).offsetHSL([0, 0.42, 0.62, 0.86, 0.5][moons] * 0.35, 0.04, -0.03).getHex();
    const { land, far, water, path, tones } = palettes[place];
    turned.set(key, { land: shift(land), far: shift(far), water: shift(water), path: path.map(shift), tones: tones.map(shift) });
  }
  return turned.get(key);
}
// The light from each hour on, as [sun, sky and shadow] settings.
const night = { sun: 0x9db4ff, power: 1.2, sky: 0xaab4f2, ground: 0x6458a8, fill: 1.6, shade: 0.24, wash: 0x6a86ea, dim: 0.86, glow: 0.8 },
  dawn = { sun: 0xffc9a0, power: 2.2, sky: 0xfff0e6, ground: 0xc7a6dc, fill: 1.8, shade: 0.27, wash: 0xffe3dc, dim: 0.8, glow: 0 },
  day = { sun: 0xffe3bd, power: 2.55, sky: 0xfffbeb, ground: 0xb9a5e0, fill: 1.9, shade: 0.3, wash: 0xffffff, dim: 0, glow: 0 },
  dusk = { sun: 0xffb184, power: 2.35, sky: 0xffdcc8, ground: 0x9a78c8, fill: 1.55, shade: 0.33, wash: 0xffd9c4, dim: 0.7, glow: 0.35 };
export const hours = [
  { at: 0, ...night },
  { at: 6, ...dawn },
  { at: 10, ...day },
  { at: 18, ...dusk },
  { at: 21, ...night },
];
