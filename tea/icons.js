// Hand-drawn color icons. Each picture is a list of [path, fill, line width]
// on a 48 by 48 sheet, painted back to front.
import React from "react";
import { View as V } from "react-native";
import Svg, { G, Path } from "react-native-svg";
const { leaves, pairs } = require("./content");
const ink = "#4a2420", gold = "#e3b04e", red = "#a5302b", cream = "#fff3d6", none = "none";
const dot = (x, y, r, s = r) => `M${x - r} ${y}a${r} ${s} 0 1 0 ${2 * r} 0a${r} ${s} 0 1 0 ${-2 * r} 0z`;
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
// A soft light or shadow, with no ink around it.
const glow = (d, c = "#ffffff88") => [d, c, 0];
const steam = (x, y) => [`M${x} ${y}c-3-4 3-5 0-9`, none, 2];
const petal = "M24 22C17 18 18 7 24 6c6 1 7 12 0 16z";
const ingredients = [
  // Green leaf
  [["M24 43C24 34 23 29 24 21", none, 3], ["M24 32C10 33 5 25 5 16c11 0 18 5 19 16z", "#6f9a4c"], ["M24 28C25 15 33 10 44 11c0 11-8 18-20 17z", "#8cb35c"], ["M24 22C18 17 19 9 24 4c5 5 6 13 0 18z", "#b5cf7c"], ["M9 19c5 2 9 5 13 10M40 14c-5 3-10 7-13 11", none, 1.4]],
  // Roasted rice
  [[dot(15, 32, 8, 5), "#c98a3a"], [dot(33, 33, 8, 5), "#d9a24a"], ["M18 24c-4-5-2-12 3-14 5 3 5 11 1 15z", "#e8bc68"], ["M27 26c0-7 5-11 11-10 1 6-3 11-9 12z", "#c98a3a"], [dot(24, 34, 8, 5), "#f0cf8c"], glow(dot(21, 32.5, 3, 1.3)), glow(dot(20, 15, 1.4, 3)), [dot(9, 19, 3.6, 2.6), "#fff3d6"], [dot(40, 23, 3, 2.3), "#fff3d6"]],
  // Plum
  [["M25 13C25 8 28 5 31 4", none, 3], ["M27 10c4-6 11-6 15-3-3 6-10 8-15 3z", "#8cb35c"], ["M24 14C36 7 43 17 41 28 39 39 31 45 24 42 17 45 8 39 7 28 5 17 13 8 24 14z", "#b0476a"], ["M25 14c-5 8-5 19-1 27", none, 1.6], glow("M12 20c1-4 4-5 6-4-3 2-4 5-4 9-2 0-3-2-2-5z"), glow("M38 24c1 8-4 14-10 16 5-4 8-9 10-16z", "#6b1f4466")],
  // Ginger
  [["M7 31c-3-5 2-10 7-8 0-5-1-11 5-12 5 0 6 5 5 9 4-2 7-2 9 0 0-5 3-8 7-6 5 3 2 9-1 12 3 5 0 11-6 10-3 5-9 6-12 2-5 3-12 0-14-7z", "#e0a86a"], ["M15 24c3 0 4 1 5 3M24 21c-1 2-1 4 0 6M32 21c0 3 1 4 3 5M21 36c1-2 3-3 5-3", none, 1.6], [dot(19, 14, 3.4, 2.4), "#f7dc9a", 1.4], glow("M11 27c1-2 3-2 4-1-2 1-3 3-3 5-1-1-2-2-1-4z")],
  // Jasmine
  [["M9 41C7 32 13 28 20 28c2 8-3 13-11 13z", "#6f9a4c"], ["M40 40c1-8-4-12-11-12-2 7 3 12 11 12z", "#8cb35c"], ...[0, 72, 144, 216, 288].map((a) => [petal, "#fffaf0", 2, a, 24, 23]), [dot(24, 23, 4.6), gold]],
  // Black leaf
  [["M6 33C10 20 22 20 28 25c-4 9-14 14-22 8z", "#6d4538"], ["M19 20C24 8 36 7 42 11c-2 10-12 15-23 9z", "#4f3029"], ["M21 38c5-10 15-12 22-7-4 9-14 12-22 7z", "#835547"], ["M10 32c5-1 9-3 13-5M24 19c5-1 9-3 13-6M26 37c4-1 8-3 12-5", none, 1.5], ["M9 15c1-4 5-6 8-4-1 5-4 7-8 4z", "#835547"]],
  // Honey
  [["M36 4l-9 16", none, 5], ["M36 4l-9 16", "#c98a3a", 0], ["M12 18h24c6 6 7 17 1 25H11C5 35 6 24 12 18z", "#f0a92c"], ["M10 13h28v6H10z", "#fff3d6"], ["M12 19c0 8 5 9 6 3 1 11 6 12 7 2 1 5 6 5 7-5z", "#ffd672", 1.6], [box(15, 31, 18, 8), "#fff3d6", 1.6], ["M24 32.5l2.5 1.5v2L24 37.500l-2.500-1.500v-2z", "#f0a92c", 1.2]],
  // Moonflower
  [["M24 26c-1 7 1 12-3 18", none, 3], ["M22 39c-8 2-13-1-15-7 8-2 13 1 15 7z", "#5f8a5b"], ...[0, 72, 144, 216, 288].map((a) => ["M24 23C13 19 15 6 24 5c9 1 11 14 0 18z", "#9a8ad0", 2, a, 24, 22]), [dot(24, 22, 7.5), "#d9ccff", 1.6], ["M26 17.500a5 5 0 1 0 2 7.500 5.500 5.500 0 0 1-2-7.500z", "#ffe08a", 1.4]],
  // Yuzu
  [["M20 14c2-7 9-10 17-8-1 7-9 11-17 8z", "#6f9a4c"], [dot(20, 28, 15, 14), "#f2cf4a"], ["M13 24v.1M18 34v.1M24 21v.1M12 31v.1", none, 2], glow("M9 26c1-6 4-8 8-9-4 4-5 8-5 13-2 0-3-2-3-4z"), [dot(34, 34, 10.500), "#fff3c4"], [dot(34, 34, 7.500), "#f6dc6a", 1.4], ["M34 26.500v15M27.500 30.200l13 7.600M27.500 37.800l13-7.600", none, 1.3]],
  // Black sugar
  [["M5 28l4-5h17l-3 5z", "#8a5a44"], [box(5, 28, 18, 14), "#6b4030"], ["M25 30l4-5h16l-4 5z", "#8a5a44"], ["M41 30l4-5v12l-4 5z", "#4a2a20"], [box(25, 30, 16, 12), "#5a3428"], ["M15 11l4-5h17l-4 5z", "#a5745a"], ["M32 11l4-5v11l-4 6z", "#5a3428"], [box(15, 11, 17, 12), "#7a4a38"], glow("M18 13h5v3h-5z"), glow("M8 31h5v3H8z"), [dot(22, 18, 1.200), "#f0dcc0", 0], [dot(33, 36, 1.200), "#f0dcc0", 0]],
];
const floors = [
  // Boiler, dock, pantry, tea hall, paper rooms
  [["M9 43V24C9 13 16 8 24 8s15 5 15 16v19z", "#8a5a4a"], ["M20 9V3h8v6", "#6b4238"], [box(6, 41, 36, 4), "#6b4238"], ["M15 38v-9c0-6 4-9 9-9s9 3 9 9v9z", "#2b1820"], ["M24 23c5 5 7 8 6 12-1 3-11 3-12 0-1-4 5-6 6-12z", "#e8663a", 1.6], ["M24 30c3 3 3 5 0 6-3-1-3-3 0-6z", "#ffd672", 0]],
  [["M5 29c10 4 28 4 38 0-2 9-7 13-12 13H17C12 42 7 38 5 29z", "#a5302b"], ["M23 31V5", none, 3], ["M26 7c8 4 11 12 12 20H26z", "#fff3d6"], ["M26 19c4-2 8 2 11 2", none, 1.5], ["M9 13h9v11H9z", "#ffc877"], ["M10 13l3.500-5 3.500 5M9 18h9", none, 1.8], ["M4 45c4-3 7 1 11-1s7 1 11-1 7 1 11-1 5 1 7 0", none, 2]],
  [["M13 13h22c6 6 7 23 1 30H12C6 36 7 19 13 13z", "#4a6f9c"], [box(12, 6, 24, 8), "#c98a3a"], ["M9 21c10 4 20 4 30 0", none, 1.6], [dot(24, 31, 8), "#fff3d6", 1.6], ["M19 35c0-7 4-9 10-9 0 7-4 10-10 9zM20 34l6-5", "#8cb35c", 1.5], glow("M12 22c-1 6-1 11 1 16-3-4-4-11-1-16z")],
  [["M33 20c9-3 12 3 9 8-2 4-6 6-10 6", none, 5], ["M33 20c9-3 12 3 9 8-2 4-6 6-10 6", "none", 1.6, 0, 0, 0, gold], ["M12 25L3 17l-1 4 9 14z", "#c4502f"], ["M10 28c0-9 6-14 13-14s13 5 13 14-5 14-13 14-13-5-13-14z", "#c4502f"], ["M14 17c5-4 13-4 18 0", none, 1.8], [dot(23, 11, 3), gold], ["M10 29c4-3 6 2 9 0s6-2 9 0 5 1 8-1", none, 1.8], glow("M14 23c1-3 3-4 5-4-2 2-3 4-3 7-1 0-2-1-2-3z")],
  [[box(6, 6, 36, 37), "#8a4a35"], [box(10, 10, 13, 29), "#ffe9b8"], [box(25, 10, 13, 29), "#ffe9b8"], ["M16.500 10v29M10 19.500h13M10 29h13M31.500 10v29M25 19.500h13M25 29h13", none, 1.5], ["M11 38c0-6 4-8 6-8s5 2 5 8z", "#4a242066", 0]],
  // Kitchen, garden, baths, music, attic
  [steam(17, 13), steam(30, 13), [box(5, 30, 38, 12), "#d9a24a"], ["M5 34h38M5 38h38", none, 1.3], ["M8 30c0-8 4-11 9-11s8 3 8 11z", "#fff3d6"], ["M23 30c0-8 4-11 9-11s8 3 8 11z", "#fff3d6"], ["M17 19v5M13 21l2 4M21 21l-2 4M32 19v5M28 21l2 4M36 21l-2 4", none, 1.4]],
  [[dot(24, 24, 20), "#3a3566"], ["M30 9a13 13 0 1 0 5 21A14 14 0 0 1 30 9z", "#ffe08a"], ["M8 38c8-6 24-6 32 0-8 8-24 8-32 0z", "#6f9a4c"], ["M36 38c-1-9-1-14 2-20", none, 2.4], [dot(38, 17, 5, 4), "#e08a9a", 1.6], [dot(33, 22, 4, 3), "#f4b6bf", 1.6]],
  [steam(15, 14), steam(33, 14), ["M37 24c8-1 9 11-2 11", none, 3], ["M6 21h32c0 13-5 21-16 21S6 34 6 21z", "#8fc4c4"], [dot(22, 21, 16, 4), "#d8f0ea"], ["M15 21c0-9 14-9 14 0z", "#f3c8a0"], ["M15 15c3-5 11-5 14 0z", "#fffaf0"], ["M19 19v0.500M25 19v0.500", none, 2.4], ["M9 30c4-2 6 2 9 0s6-2 9 0 5 0 8-1", none, 1.5]],
  [["M8 45l6-9M40 45l-6-9", none, 4], [dot(24, 24, 18), "#a5302b"], [dot(24, 24, 13), "#fff3d6"], ["M24 24c-2-7 6-10 9-5M24 24c7 1 7 9 0 11M24 24c-5 4-12-1-9-7", none, 2.4], ...[0, 60, 120, 180, 240, 300].map((a) => [dot(24, 8.5, 1.3), gold, 1, a, 24, 24]), ["M44 5L31 15", none, 3]],
  [["M6 24h36v18H6z", "#8a4a35"], ["M6 24C6 12 12 9 24 9s18 3 18 15z", "#b0693f"], [dot(15, 23, 5, 3.500), gold, 1.6], [dot(24, 21, 5, 3.500), "#ffd672", 1.6], [dot(33, 23, 5, 3.500), gold, 1.6], [box(6, 25, 36, 5), "#8a4a35"], [box(20, 25, 8, 9), gold], ["M24 28v3", none, 2.2]],
];
// One for each kind of side room, in the order of `sideKinds`.
const rooms = [
  [["M4 24h40l-4 7H8z", "#a5302b"], ["M12 31v12M36 31v12", none, 4], steam(22, 11), ["M29 15c5 0 5 6 0 6", none, 2.4], ["M15 13h15c0 7-3 11-7.500 11S15 20 15 13z", "#8fc4c4"]],
  [[box(5, 10, 6, 32), "#8a4a35"], [box(38, 22, 5, 20), "#8a4a35"], [box(9, 28, 31, 9), "#fff3d6"], ["M9 21c4-4 11-3 12 3v4H9z", "#fffaf0"], ["M20 28c2-7 16-7 20 0v7H20z", "#34507c"], ["M30 8h7l-7 8h7", none, 2.4]],
  [["M9 43C5 32 10 24 15 19h11c6 5 10 13 6 24z", "#d9b77c"], ["M14 19c-2-4-1-7 0-9 4 3 8 3 12 0 1 3 2 6 0 9z", "#d9b77c"], ["M13 19h15", "none", 3, 0, 0, 0, "#a5302b"], [box(31, 27, 13, 16), "#8a5a4a"], ["M31 33h13", none, 1.6], ["M16 34c0-5 3-6 8-6 0 5-3 7-8 6z", "#8cb35c", 1.6]],
  [["M3 11c14 5 28 5 42 0", none, 2.4], ["M8 13l12 1v20c-4 2-8 1-12-1z", "#8fc4c4"], ["M25 14l14-2v26c-5 2-9 2-14 0z", "#fffaf0"], ["M25 31c5 2 9 2 14 0", "none", 3, 0, 0, 0, "#a5302b"], ["M12 9v7M36 8v7", none, 3]],
  [["M24 13C18 7 10 7 4 9v30c6-2 14-2 20 4 6-6 14-6 20-4V9c-6-2-14-2-20 4z", "#fff3d6"], ["M24 13v29", none, 2.2], ["M9 17c4-1 7 0 10 2M9 24c4-1 7 0 10 2M39 17c-4-1-7 0-10 2", none, 1.6], ["M29 30c0-5 3-7 9-7 0 5-3 8-9 7z", "#8cb35c", 1.6]],
  [["M23 42c2-9 0-15-3-21", none, 4], [dot(15, 18, 10, 8), "#5f8a5b"], [dot(31, 13, 11, 8), "#8cb35c"], [dot(34, 25, 8, 6), "#5f8a5b"], ["M10 38h28l-4 7H14z", "#4a6f9c"]],
  [[dot(24, 25, 18), "#3a3566"], ["M28 13a12 12 0 1 0 8 18A13 13 0 0 1 28 13z", "#ffe08a"], ["M33 12h7l-7 8h7", "none", 2.4, 0, 0, 0, "#fff3d6"]],
];
const signs = {
  tower: [["M8 20h32l5 6H3z", "#2f7468"], ["M15 10h18l5 5H10z", "#2f7468"], ["M24 3v7", none, 2.4], [box(13, 15, 22, 6), "#ffd672"], [box(9, 26, 30, 17), "#a5302b"], [box(13, 30, 6, 7), "#ffd672", 1.6], [box(29, 30, 6, 7), "#ffd672", 1.6], ["M20 43v-8c0-5 8-5 8 0v8z", "#5f1b1c", 1.8]],
  tea: [steam(17, 14), steam(27, 14), ["M37 23c8-1 8 11-2 11", none, 3], ["M6 19h32c0 13-5 21-16 21S6 32 6 19z", "#2f7468"], [dot(22, 19, 16, 4), "#c98a3a"], ["M7 27c5 3 9-1 14 1s10 1 15-1", none, 1.6], [box(8, 40, 28, 4), cream]],
  helpers: [["M41 5L25 24", none, 5], ["M41 5L25 24", "none", 2, 0, 0, 0, "#d9a24a"], ["M20 20l10 9-6 5-9-8z", "#a5302b"], ["M15 25l10 9-6 10C12 45 6 41 4 34z", "#e8bc68"], ["M14 30l-5 9M19 34l-4 9", none, 1.6], ["M36 27l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z", "#ffd672", 1.4]],
  guests: [["M7 43c1-9 2-12 2-20C9 12 15 5 24 5s15 7 15 18c0 8 1 11 2 20-4 3-6-2-10 0s-5 1-8 0-6 1-8 0-5 2-8 0z", "#fffaf0"], [dot(18, 22, 2.200, 3), ink, 0], [dot(30, 22, 2.200, 3), ink, 0], [dot(14, 28, 3, 1.800), "#f0a0988c", 0], [dot(34, 28, 3, 1.800), "#f0a0988c", 0], ["M22 28c1 2 3 2 4 0", none, 1.8]],
  bell: [["M24 4v5", none, 4], ["M9 36c5-5 2-13 5-20 3-9 17-9 20 0 3 7 0 15 5 20z", gold], [box(7, 35, 34, 5), "#c98a3a"], [dot(24, 42, 4, 3), "#a5302b"], ["M13 27h22", none, 1.6], glow("M17 17c1-4 3-5 5-5-3 4-3 9-4 14-2-2-2-6-1-9z")],
  gear: [["M20.1 9.5L20.8 3.8L27.2 3.8L27.9 9.5L31.5 11.0L36.0 7.4L40.6 12.0L37.0 16.5L38.5 20.1L44.2 20.8L44.2 27.2L38.5 27.9L37.0 31.5L40.6 36.0L36.0 40.6L31.5 37.0L27.9 38.5L27.2 44.2L20.8 44.2L20.1 38.5L16.5 37.0L12.0 40.6L7.4 36.0L11.0 31.5L9.5 27.9L3.8 27.2L3.8 20.8L9.5 20.1L11.0 16.5L7.4 12.0L12.0 7.4L16.5 11.0z", gold], [dot(24, 24, 6), cream]],
  lock: [["M15 23v-8c0-12 18-12 18 0v8", none, 5], ["M15 23v-8c0-12 18-12 18 0v8", "none", 1.8, 0, 0, 0, "#d9c9a8"], [box(9, 22, 30, 21), gold], [dot(24, 30, 3), ink, 0], ["M24 31v6", none, 3]],
  coin: [[dot(24, 24, 20), gold], [dot(24, 24, 14), "#f3cd76", 1.6], [box(19, 19, 10, 10), cream, 2], glow("M9 22C10 14 15 10 21 9c-5 3-8 7-9 13z")],
  serve: [["M24 14v-4", none, 3], [dot(24, 8, 3), gold, 1.8], ["M7 33c0-13 7-20 17-20s17 7 17 20z", "#8fc4c4"], [box(4, 33, 40, 5), "#c98a3a"], glow("M13 27c1-6 4-9 8-10-3 3-4 7-4 11z")],
  earn: [[box(6, 31, 9, 12), "#e3b04e"], [box(19, 23, 9, 20), "#e3b04e"], [box(32, 15, 9, 28), "#e3b04e"], ["M5 23L18 13l8 3L39 5M31 4l9 0-1 8", none, 3]],
  up: [["M24 5l16 17h-9v20H17V22H8z", "#6f9a4c"]],
  down: [["M24 43L8 26h9V6h14v20h9z", "#6f9a4c"]],
  heart: [["M24 41C5 29 5 12 15 10c5-1 8 2 9 6 1-4 4-7 9-6 10 2 10 19-9 31z", "#c4465a"], glow("M12 21c0-5 3-7 6-7-3 2-4 5-3 9-2 1-3 0-3-2z")],
  whale: [["M17 13V6h12v7", "#a5302b"], ["M14 6h18", none, 3], ["M4 27c0-10 10-15 21-14 8 1 12 6 13 12 3-1 5-4 5-9 4 6 2 14-5 16-4 6-12 9-20 8C9 39 4 34 4 27z", "#4a6f9c"], ["M6 31c8 4 20 5 31 1-4 6-12 9-19 8-6-1-10-4-12-9z", "#d8e8f0", 1.6], [dot(12, 26, 2), ink, 0], ["M22 30c1 5-2 9-6 9 0-4 2-7 6-9z", "#34507c", 1.6], glow("M12 19c3-3 7-4 11-4-4 2-7 4-9 7-1 0-2-1-2-3z")],
  today: [[box(8, 9, 32, 34), cream], [box(8, 9, 32, 9), "#a5302b"], ["M16 5v8M32 5v8", none, 3.4], ["M13 26l2.500 2.500L20 23M13 36l2.500 2.500L20 33", "none", 2.4, 0, 0, 0, "#2f7468"], ["M25 26h10M25 36h10", none, 2]],
  gift: [[box(4, 35, 40, 6), "#8a5a4a"], ["M9 41v4M39 41v4", none, 4], ["M8 35V24l3-3v-3h5v3l3 3v11z", "#8fc4c4"], ["M22 35c-1-6 3-9 6-9s7 3 6 9z", "#beb2b0"], ["M35 35l2-17 7 2-3 15z", cream], ["M8 29h11", none, 1.5]],
  house1: [[box(9, 33, 30, 11), "#6a4232"], ["M24 3L46 35h-7L24 13 9 35H2z", "#b39a72"], ["M24 13l15 22H9z", cream], ["M15 31h18M18 26.500h12M21 22h6", none, 1.5], [box(20, 23, 3, 3), "#ffd672", 1.2], [box(25, 23, 3, 3), "#ffd672", 1.2], [box(20, 35, 8, 9), "#ffd672", 1.6], ["M24 3l8 11c-3 1-3-2-5 0s-4-1-5 1-4 0-6-1z", "#ffffff", 1.6], [dot(6, 13, 1.300), "#ffffff", 1], [dot(41, 9, 1.300), "#ffffff", 1], [dot(39, 20, 1), "#ffffff", 1]],
  house2: [["M3 42c4-3 7 1 11-1s7 1 11-1 7 1 11-1 6 1 9 0v5H3z", "#4fc0c4", 1.6], [box(9, 24, 30, 17), "#f6ecdc"], ["M2 26c7-1 9-6 11-10h22c2 4 4 9 11 10z", "#d6583c"], ["M12 16c4-1 5-5 6-8h12c1 3 2 7 6 8z", "#d6583c"], ["M8 22h32M16 12h16", none, 1.3], [box(12, 29, 6, 7), "#8fd8d8", 1.6], [box(30, 29, 6, 7), "#8fd8d8", 1.6], ["M20 41v-9c0-4 8-4 8 0v9z", "#1f7a84", 1.8], ["M18 8c0-3-3-4-4-2M30 8c0-3 3-4 4-2", none, 2]],
  star: [["M24 5l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z", "#ffd672"]],
  // One for each kind of house tea, in the order of `moods`.
  cozy: [["M24 4c12 11 16 18 14 27-2 8-8 12-14 12s-12-4-14-12c-1-7 4-10 7-16 2 3 3 5 4 7 3-5 4-11 3-18z", "#e8663a"], ["M24 24c6 6 8 9 6 14-2 4-10 4-12 0-2-5 4-8 6-14z", "#ffd672", 1.6]],
  bright: [...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => ["M24 3v7", none, 3.4, a, 24, 24]), [dot(24, 24, 11), "#ffd672"]],
  calm: [["M31 6a19 19 0 1 0 11 27A20 20 0 0 1 31 6z", "#b9aef0"], ["M36 8l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z", "#ffd672", 1.4]],
  lucky: [["M24 26c2 7 3 12 8 17", none, 3], ...[0, 90, 180, 270].map((a) => ["M24 24C14 20 13 10 19 9c3 0 5 2 5 4 0-2 2-4 5-4 6 1 5 11-5 15z", "#6fa35c", 2, a, 24, 23])],
};
signs.house0 = signs.tower;
function Drawing({ parts, size = 32, fade }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" opacity={fade ? 0.38 : 1} strokeLinecap="round" strokeLinejoin="round">
      {parts.map(([d, fill, line = 2.2, turn, x, y, c = ink], i) => (
        <Path key={i} d={d} fill={fill} stroke={line ? c : "none"} strokeWidth={line} transform={turn ? `rotate(${turn} ${x} ${y})` : undefined} />
      ))}
    </Svg>
  );
}
export const SideSign = ({ kind, ...rest }) => <Drawing parts={rooms[kind]} {...rest} />;
export const Sign = ({ name, ...rest }) => <Drawing parts={signs[name]} {...rest} />;
// Keepsakes: wood, paper, cloth, a jar, metal and a found thing.
const keeps = [
  [["M5 19l34-4 2 6-35 5z", "#c98a4a"], ["M11 25l2 17M31 22l2 18", none, 4.6], ["M11 25l2 17M31 22l2 18", "none", 1.8, 0, 0, 0, "#c98a4a"], ["M39 15l3 1-2 1 3 1-2 3", "#f0cf8c", 1.5], ["M10 21l24-3", none, 1.3]],
  [["M9 12l25-5 6 28-25 6z", cream], ["M15 17l15-3M16 23l15-3M18 29l9-2", none, 1.6], [dot(32, 30, 4), "#a5302b", 1.6]],
  [["M7 14l17-6 17 6v20l-17 7-17-7z", "#8fb8d8"], ["M7 14l17 7 17-7M24 21v20", none, 1.8], ["M11 19l9 4M11 25l9 4M28 23l9-4M28 29l9-4", "none", 1.6, 0, 0, 0, "#fffaf0"]],
  [[box(17, 5, 14, 6), "#c98a3a"], ["M18 11h12v5c7 4 9 9 9 14 0 9-6 13-15 13S9 39 9 30c0-5 2-10 9-14z", "#cfe8ee"], ["M11 29c5-3 8 2 13 0s8-3 13 0c1 9-5 12-13 12s-14-3-13-12z", "#6aa8c8", 1.6], glow("M15 22c1-2 3-3 5-3-3 3-4 5-4 8-2-1-2-3-1-5z")],
  [["M18 10c0-8 12-8 12 0", none, 3], ["M12 34c4-4 1-11 4-17 3-7 13-7 16 0 3 6 0 13 4 17z", gold], [box(10, 33, 28, 5), "#c98a3a"], ["M24 38l-6 7M24 38l7 6", "none", 3, 0, 0, 0, "#a5302b"], glow("M19 19c1-3 3-4 5-4-3 3-3 8-4 12-2-2-2-5-1-8z")],
  [["M7 33C5 20 15 10 27 11c10 1 16 10 14 20-2 8-9 11-18 11S8 40 7 33z", "#beb2b0"], ["M14 32c6-8 14-11 23-10M20 37c4-5 9-7 16-8", none, 1.6], glow("M13 25c2-5 6-8 11-9-4 4-7 7-8 12-2 0-3-1-3-3z")],
];
export const Keep = ({ kind, ...rest }) => <Drawing parts={keeps[kind]} {...rest} />;
export const Ingredient = ({ kind, ...rest }) => <Drawing parts={ingredients[kind]} {...rest} />;
export const FloorSign = ({ kind, ...rest }) => <Drawing parts={floors[kind]} {...rest} />;
const mix = (a, b) => "#" + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, "0")).join("");
const glazes = ["#c4502f", "#e3b04e", "#4a6f9c", "#5f8a5b", "#8f5a86", "#2f7468", "#d98a8a"];
// Shared by every blend with the same effect: flames, suns, waves, clovers.
const bands = ["M7 32c2-5 4-5 5 0 2-6 4-6 6 0 2-6 4-6 6 0 2-6 4-6 6 0 1-4 3-4 5 0", "M9 33l4-5 4 5 4-5 4 5 4-5 4 5", "M7 31c4-4 6 3 10 0s6-3 10 0 5 2 9-1", "M12 30v5M9.500 32.500h5M22 30v5M19.500 32.500h5M32 30v5M29.500 32.500h5"];
// A cup for one blend: its tea is the color of its two leaves, which float on top.
export function Cup({ id, size = 48, mystery }) {
  const [a, b] = pairs[id] || [0, 0], tea = mystery ? "#cdb48c" : mix(leaves[a][2], leaves[b][2]), glaze = mystery ? "#d8c4a0" : glazes[(a * 3 + b * 2) % glazes.length], c = mystery ? "#a58b78" : ink;
  const small = (kind, x, turn) => <G transform={`translate(${x} 6) rotate(${turn} 8 8) scale(0.36)`}>{ingredients[kind].map(([d, fill, line = 2.2, r, rx, ry], i) => <Path key={i} d={d} fill={fill} stroke={line ? ink : "none"} strokeWidth={line * 1.5} transform={r ? `rotate(${r} ${rx} ${ry})` : undefined} />)}</G>;
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M37 24c9-2 9 12-3 12" fill="none" stroke={c} strokeWidth={5.4} />
      <Path d="M37 24c9-2 9 12-3 12" fill="none" stroke={glaze} strokeWidth={2} />
      <Path d="M5 20h33c0 14-5 22-16.500 22S5 34 5 20z" fill={glaze} stroke={c} strokeWidth={2.2} />
      {!mystery && <Path d={bands[id % 4]} fill="none" stroke="#fff3d6" strokeWidth={1.8} />}
      <Path d={dot(21.5, 20, 16.5, 5)} fill="#fff3d6" stroke={c} strokeWidth={2.2} />
      <Path d={dot(21.5, 20.5, 13.5, 3.4)} fill={tea} stroke={c} strokeWidth={1.4} />
      {!mystery && small(a, 5, -14)}
      {!mystery && small(b, 20, 12)}
      {mystery && <Path d="M17 29c0-5 9-5 9 0 0 3-4 3-4 6M22 38.500v.1" fill="none" stroke="#7c5247" strokeWidth={2.8} />}
      <Path d="M12 43h19" stroke={c} strokeWidth={3} />
    </Svg>
  );
}
// A picture on a small lacquered tile.
export const Tile = ({ children, size = 48, color = "#ffe6b4", dim, style }) => (
  <V style={[{ width: size, height: size, borderRadius: 7, borderWidth: 2, borderColor: dim ? "#a58b78" : ink, backgroundColor: dim ? "#e2cfa9" : color, alignItems: "center", justifyContent: "center", boxShadow: dim ? undefined : "inset 0 0 0 2px #e3b04e88" }, style]}>{children}</V>
);
