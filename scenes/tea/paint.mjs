// Every surface in the tower is painted here with canvas brush strokes, then
// packed into one texture array so a whole floor draws in a single call.
import * as T from "three";
import { patterns } from "./patterns.mjs";
import { SKINS, house } from "./style.mjs";
const S = 512;
let seed = 11;
const rnd = (a = 1, b) => {
  seed = (seed * 16807) % 2147483647;
  const v = seed / 2147483647;
  return b === undefined ? v * a : a + v * (b - a);
};
const ink = "rgba(58,30,32,";
function wash(c, base, tones, n = 260, size = 60, alpha = 0.07) {
  c.fillStyle = base;
  c.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) {
    c.globalAlpha = rnd(alpha * 0.4, alpha);
    c.fillStyle = tones[Math.floor(rnd(tones.length))];
    const x = rnd(S), y = rnd(S), r = rnd(size * 0.3, size), sq = rnd(0.3, 0.9), a = rnd(3);
    // Drawn again across the edges so the texture tiles.
    for (const dx of [-S, 0, S])
      for (const dy of [-S, 0, S]) {
        c.beginPath();
        c.ellipse(x + dx, y + dy, r, r * sq, a, 0, 7);
        c.fill();
      }
  }
  c.globalAlpha = 1;
}
function line(c, pts, w = 2, style = ink + ".8)") {
  c.strokeStyle = style;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
}
const wobble = (x0, y0, x1, y1, amp = 2, n = 12) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x0 + ((x1 - x0) * i) / n + rnd(-amp, amp),
    y0 + ((y1 - y0) * i) / n + rnd(-amp, amp),
  ]);
function blob(c, x, y, r, sq, fill, edge = ink + ".55)", w = 2) {
  c.beginPath();
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = r;
    const px = x + Math.cos(a) * k, py = y + Math.sin(a) * k * sq;
    if (!i) c.moveTo(px, py);
    else {
      const m = a - Math.PI / n;
      c.quadraticCurveTo(x + Math.cos(m) * k * 1.28, y + Math.sin(m) * k * sq * 1.28, px, py);
    }
  }
  c.fillStyle = fill;
  c.fill();
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = w;
    c.stroke();
  }
}
function planks(c, n, base, tones, grain) {
  wash(c, base, tones, 160, 70, 0.1);
  const w = S / n;
  for (let i = 0; i < n; i++) {
    c.globalAlpha = rnd(0.02, 0.16);
    c.fillStyle = i % 2 ? "#3c1c18" : "#ffe2a8";
    c.fillRect(i * w, 0, w, S);
    c.globalAlpha = 1;
    for (let j = 0; j < 5; j++) {
      const x = i * w + rnd(4, w - 4);
      line(c, wobble(x, -4, x + rnd(-5, 5), S + 4, 1.6), rnd(0.6, 1.6), grain);
    }
    line(c, [[i * w, 0], [i * w, S]], 3, ink + ".75)");
    line(c, [[i * w + 3, 0], [i * w + 3, S]], 1.5, "rgba(255,230,180,.28)");
    const y = rnd(S);
    line(c, [[i * w, y], [i * w + w, y]], 2.4, ink + ".7)");
  }
}
// Rows of misty hills, back to front.
function hills(c, rows) {
  rows.forEach(([y, amp, fill], k) => {
    c.beginPath();
    c.moveTo(-5, S + 5);
    for (let x = -5; x <= S + 5; x += 8)
      c.lineTo(
        x,
        y - amp * (Math.abs(Math.sin((x / S) * Math.PI * (1.5 + k) + k * 2)) + 0.25 * Math.sin((x / S) * 18 + k)),
      );
    c.lineTo(S + 5, S + 5);
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = ink + ".35)";
    c.lineWidth = 2;
    c.stroke();
  });
}
function mist(c, x, y, w, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, l] of [[0, 0, 1], [0.2, 16, 0.8], [-0.15, 32, 0.7]]) {
    c.beginPath();
    c.roundRect(x + dx * w, y + dy, w * l, 17, 9);
    c.fill();
  }
}
function crane(c, x, y, s, flip = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s * flip, s);
  c.lineJoin = "round";
  c.strokeStyle = ink + ".85)";
  c.lineWidth = 2 / s + 0.6;
  const shape = (fill, draw) => {
    c.beginPath();
    draw();
    c.fillStyle = fill;
    c.fill();
    c.stroke();
  };
  shape("#fffaf0", () => {
    c.moveTo(0, 0);
    c.quadraticCurveTo(-34, -52, -92, -56);
    c.quadraticCurveTo(-60, -14, -14, 14);
  });
  shape("#3d3a4c", () => {
    c.moveTo(-92, -56);
    c.quadraticCurveTo(-74, -28, -46, -8);
    c.quadraticCurveTo(-56, -34, -92, -56);
  });
  shape("#fffaf0", () => {
    c.moveTo(-30, 10);
    c.quadraticCurveTo(8, -20, 40, -14);
    c.quadraticCurveTo(66, -10, 84, -30);
    c.quadraticCurveTo(68, 2, 42, 2);
    c.quadraticCurveTo(4, 20, -30, 10);
  });
  shape("#fffaf0", () => {
    c.moveTo(6, -6);
    c.quadraticCurveTo(18, -60, 62, -84);
    c.quadraticCurveTo(56, -34, 28, 0);
  });
  shape("#d8372c", () => c.ellipse(80, -29, 5, 3.5, -0.6, 0, 7));
  c.beginPath();
  c.moveTo(84, -30);
  c.lineTo(104, -36);
  c.moveTo(-30, 10);
  c.lineTo(-74, 24);
  c.stroke();
  c.restore();
}
function ginkgo(c, x, y, r, a, fill) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(-r, -r * 0.3, -r * 0.85, -r * 0.9);
  c.quadraticCurveTo(-r * 0.4, -r * 1.25, 0, -r * 0.85);
  c.quadraticCurveTo(r * 0.4, -r * 1.25, r * 0.85, -r * 0.9);
  c.quadraticCurveTo(r, -r * 0.3, 0, 0);
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = ink + ".55)";
  c.lineWidth = 1.6;
  c.stroke();
  c.beginPath();
  c.moveTo(0, r * 0.5);
  c.lineTo(0, -r * 0.7);
  c.stroke();
  c.restore();
}
function branch(c, x, y, a, len, w, leaf) {
  if (len < 16) return;
  const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
  line(c, wobble(x, y, x1, y1, 1.5, 5), w + 3, ink + ".8)");
  line(c, wobble(x, y, x1, y1, 1, 5), w, "#8a5638");
  if (len < 58) leaf(x1, y1);
  branch(c, x1, y1, a + rnd(0.25, 0.6), len * rnd(0.66, 0.8), w * 0.62, leaf);
  branch(c, x1, y1, a - rnd(0.25, 0.6), len * rnd(0.66, 0.8), w * 0.62, leaf);
}
function gold(c) {
  wash(c, "#eebf58", ["#fbe08c", "#d99a37", "#f6cf6d", "#c98a35"], 300, 70, 0.12);
  for (let i = 0; i <= 4; i++) {
    line(c, [[0, i * 128], [S, i * 128]], 1, "rgba(140,84,30,.18)");
    line(c, [[i * 128, 0], [i * 128, S]], 1, "rgba(140,84,30,.18)");
  }
}
function frame(c, fill = "#6d2a22", w = 20) {
  c.strokeStyle = fill;
  c.lineWidth = w;
  c.strokeRect(w / 2, w / 2, S - w, S - w);
  c.strokeStyle = ink + ".85)";
  c.lineWidth = 2.5;
  c.strokeRect(w, w, S - 2 * w, S - 2 * w);
}
function scales(c, r, colors, edge) {
  for (let j = -1; j < S / (r / 2) + 2; j++)
    for (let i = -1; i < S / (2 * r) + 1; i++) {
      const x = i * 2 * r + (j % 2 ? r : 0), y = (j * r) / 2;
      for (let k = 0; k < colors.length; k++) {
        c.beginPath();
        c.arc(x, y + r / 2, r * (1 - k / colors.length), 0, 7);
        c.fillStyle = colors[k];
        c.fill();
        c.strokeStyle = edge;
        c.lineWidth = 1.8;
        c.stroke();
      }
    }
}
const painters = {
  // A grey wash. The shaders also read it as brush noise.
  plain: (c) => wash(c, "#ececec", ["#ffffff", "#c9c9c9", "#dcdcdc"], 420, 62, 0.16),
  floor: (c) => planks(c, 6, "#c9803f", ["#e6a558", "#a8602f", "#d99350"], "rgba(110,52,28,.5)"),
  dark: (c) => planks(c, 4, "#7b4330", ["#955639", "#5e3027", "#8a4c36"], "rgba(48,20,22,.5)"),
  pale: (c) => planks(c, 5, "#dcae70", ["#f0cc8e", "#c18f55", "#e5bc7c"], "rgba(140,84,48,.45)"),
  shoji: (c) => {
    wash(c, "#ffeabb", ["#fff6d8", "#ffd58e", "#fff0c4"], 200, 90, 0.16);
    c.fillStyle = "#5a2c24";
    for (let i = 0; i <= 4; i++) c.fillRect(i * 126 - 1, 0, 9, S);
    for (let i = 0; i <= 5; i++) c.fillRect(0, i * 100.5, S, 9);
    c.fillRect(0, 0, 18, S);
    c.fillRect(S - 18, 0, 18, S);
  },
  cranes: (c) => {
    gold(c);
    mist(c, 40, 60, 210, "rgba(255,244,205,.75)");
    mist(c, 270, 210, 230, "rgba(255,244,205,.7)");
    crane(c, 170, 200, 1.35);
    crane(c, 370, 130, 0.9, -1);
    crane(c, 350, 320, 0.75);
    for (let j = 0; j < 4; j++)
      for (let i = -1; i < 9; i++)
        for (let k = 0; k < 4; k++) {
          c.beginPath();
          c.arc(i * 72 + (j % 2) * 36, 436 + j * 24, 36 - k * 9, Math.PI, 0);
          c.fillStyle = ["#2e6f7d", "#66a7a3", "#2e6f7d", "#f6eccb"][k];
          c.fill();
          c.strokeStyle = ink + ".6)";
          c.lineWidth = 1.6;
          c.stroke();
        }
    frame(c);
  },
  ginkgo: (c) => {
    gold(c);
    mist(c, 20, 330, 240, "rgba(255,244,205,.7)");
    mist(c, 300, 80, 200, "rgba(255,244,205,.6)");
    branch(c, 120, S, -1.35, 150, 20, (x, y) => {
      for (let i = 0; i < 4; i++)
        ginkgo(c, x + rnd(-24, 24), y + rnd(-22, 22), rnd(15, 25), rnd(-0.9, 0.9), ["#f2a81f", "#ffd34a", "#e2831f", "#a9b04a"][Math.floor(rnd(4))]);
    });
    for (let i = 0; i < 12; i++) ginkgo(c, rnd(40, 470), rnd(400, 480), 12, rnd(6), "#e2931f");
    frame(c);
  },
  wisteria: (c) => {
    wash(c, "#f1dfb2", ["#fff3d2", "#dcc48c", "#f8e6be"], 240, 80, 0.12);
    line(c, wobble(0, 90, S, 60, 8), 18, "#6f4a3b");
    line(c, wobble(0, 96, S, 66, 6), 3);
    for (let i = 0; i < 15; i++) {
      const x = 30 + i * 32 + rnd(-8, 8), n = Math.floor(rnd(8, 19));
      for (let j = 0; j < n; j++)
        for (let k = 0; k < 2; k++)
          blob(c, x + rnd(-1, 1) * (19 - j * 0.8), 90 + j * 17 + rnd(-4, 4), 11 - j * 0.3, 0.85, ["#8d6cc0", "#b99be0", "#6c4fa3", "#d7c2f0"][Math.floor(rnd(4))], ink + ".4)", 1.3);
      for (let k = 0; k < 3; k++) blob(c, x + rnd(-24, 24), rnd(48, 88), 17, 0.5, k % 2 ? "#6d9a55" : "#8fb667", ink + ".5)", 1.4);
    }
    frame(c, "#3c4a5c");
  },
  coffer: (c) => {
    wash(c, "#30594f", ["#3e7164", "#234539"], 160, 60, 0.12);
    const flowers = [["#e8584a", "#ffd987"], ["#f2ddb0", "#d8862f"], ["#7fb3c4", "#fff1cd"], ["#e79ab0", "#fff1cd"]];
    for (let i = 0; i < 4; i++) {
      const x = 128 + (i % 2) * 256, y = 128 + (i >> 1) * 256;
      c.beginPath();
      c.arc(x, y, 84, 0, 7);
      c.fillStyle = "#efc668";
      c.fill();
      c.lineWidth = 3;
      c.strokeStyle = ink + ".8)";
      c.stroke();
      c.beginPath();
      c.arc(x, y, 73, 0, 7);
      c.fillStyle = "#f7e4b4";
      c.fill();
      c.stroke();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + i;
        blob(c, x + Math.cos(a) * 49, y + Math.sin(a) * 49, 13, 0.7, "#5d8a5b", ink + ".6)", 1.6);
      }
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + 0.5 + i;
        blob(c, x + Math.cos(a) * 27, y + Math.sin(a) * 27, 18, 0.9, flowers[i][0], ink + ".6)", 1.8);
      }
      blob(c, x, y, 11, 1, flowers[i][1]);
    }
    for (const p of [0, 256, 512]) {
      for (const [w, f] of [[40, "#4b211d"], [30, "#93402f"], [9, "#d99a4a"]]) {
        c.fillStyle = f;
        c.fillRect(p - w / 2, 0, w, S);
        c.fillRect(0, p - w / 2, S, w);
      }
    }
  },
  tiles: (c) => {
    wash(c, "#3f8073", ["#59a08d", "#2c6460", "#74b49c"], 240, 50, 0.18);
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 8; i++) {
        const x = i * 64, y = j * 64;
        c.fillStyle = `rgba(${rnd() < 0.5 ? "20,48,56" : "168,214,176"},${rnd(0.03, 0.18)})`;
        c.fillRect(x, y, 64, 64);
        const g = c.createLinearGradient(x, 0, x + 64, 0);
        g.addColorStop(0, "rgba(16,44,54,.55)");
        g.addColorStop(0.3, "rgba(190,232,196,.25)");
        g.addColorStop(0.62, "rgba(20,48,56,.05)");
        g.addColorStop(1, "rgba(16,44,54,.45)");
        c.fillStyle = g;
        c.fillRect(x, y, 64, 64);
        c.beginPath();
        c.arc(x + 32, y + 40, 32, 0, Math.PI);
        c.strokeStyle = "rgba(18,38,46,.85)";
        c.lineWidth = 3.4;
        c.stroke();
        line(c, [[x, y], [x, y + 44]], 2.6, "rgba(18,38,46,.7)");
      }
  },
  rock: (c) => {
    wash(c, "#837a80", ["#a39890", "#5e5b6c", "#92897f", "#6d7a6c"], 420, 70, 0.2);
    for (let i = 0; i < 30; i++) {
      let x = rnd(S), y = rnd(S), a = rnd(6);
      const pts = [[x, y]];
      for (let j = 0; j < 6; j++) {
        a += rnd(-0.7, 0.7);
        pts.push([(x += Math.cos(a) * 24), (y += Math.sin(a) * 24)]);
      }
      line(c, pts, rnd(1, 3), "rgba(44,34,50,.5)");
    }
  },
  tatami: (c) => {
    wash(c, "#bfc07c", ["#d6d294", "#a2a864", "#cbc98a"], 200, 80, 0.12);
    for (let y = 0; y < S; y += 5) line(c, wobble(0, y, S, y, 0.6, 6), 1, "rgba(98,104,48,.28)");
    c.fillStyle = "#2f4a4a";
    c.fillRect(0, 0, 20, S);
    c.fillRect(S - 20, 0, 20, S);
    for (let y = 8; y < S; y += 32)
      for (const x of [10, S - 10]) blob(c, x, y, 5, 1, "#d6a84c", null);
    line(c, [[0, 0], [S, 0]], 5);
  },
  waves: (c) => {
    c.fillStyle = "#a5302b";
    c.fillRect(0, 0, S, S);
    scales(c, 64, ["#e3b04e", "#a5302b", "#e3b04e", "#8a2426"], "rgba(70,20,24,.7)");
  },
  indigo: (c) => {
    c.fillStyle = "#2c4668";
    c.fillRect(0, 0, S, S);
    scales(c, 64, ["#d8dfd2", "#2c4668", "#d8dfd2", "#38587c"], "rgba(24,34,60,.6)");
  },
  plaster: (c) => {
    wash(c, "#ead9b3", ["#fbeecb", "#cdb588", "#dcc79a", "#e8c79a"], 340, 80, 0.13);
    for (let i = 0; i < 9; i++) line(c, wobble(rnd(S), rnd(S), rnd(S), rnd(S), 9, 7), 1, "rgba(130,92,62,.2)");
  },
  lacquer: (c) => {
    wash(c, "#b23a2e", ["#d3553b", "#8f2a2a", "#c1462f"], 260, 80, 0.14);
    for (const [i, w] of [[26, 7], [44, 3]]) {
      c.strokeStyle = "#e3b04e";
      c.lineWidth = w;
      c.strokeRect(i, i, S - 2 * i, S - 2 * i);
    }
    for (const x of [44, S - 44]) for (const y of [44, S - 44]) blob(c, x, y, 15, 1, "#e3b04e");
    // A steeping leaf, the house crest.
    c.save();
    c.translate(256, 256);
    c.beginPath();
    c.arc(0, 0, 112, 0, 7);
    c.lineWidth = 9;
    c.stroke();
    for (const a of [-0.7, 0.7]) {
      c.save();
      c.rotate(a);
      c.beginPath();
      c.moveTo(0, 56);
      c.quadraticCurveTo(-48, -10, 0, -84);
      c.quadraticCurveTo(48, -10, 0, 56);
      c.fillStyle = "#e3b04e";
      c.fill();
      line(c, [[0, 50], [0, -70]], 4, "#8f2a2a");
      c.restore();
    }
    c.restore();
  },
  noren: (c) => {
    wash(c, "#24566a", ["#2f6b80", "#1a4256", "#3a7a8a"], 260, 70, 0.13);
    c.save();
    c.translate(256, 270);
    c.strokeStyle = "#fbf0d2";
    c.lineWidth = 15;
    c.beginPath();
    c.arc(0, 0, 130, 0, 7);
    c.stroke();
    c.fillStyle = "#fbf0d2";
    for (const a of [-0.75, 0, 0.75]) {
      c.save();
      c.rotate(a);
      c.beginPath();
      c.moveTo(0, 70);
      c.quadraticCurveTo(-46, -10, 0, -96);
      c.quadraticCurveTo(46, -10, 0, 70);
      c.fill();
      line(c, [[0, 60], [0, -80]], 5, "#24566a");
      c.restore();
    }
    c.restore();
    c.fillStyle = "#fbf0d2";
    c.fillRect(0, 474, S, 12);
  },
  hills: (c) => {
    wash(c, "#f3dfb0", ["#fff1cf", "#eac98c", "#ffd9a0"], 260, 90, 0.12);
    c.beginPath();
    c.arc(360, 130, 58, 0, 7);
    c.fillStyle = "#e4694a";
    c.fill();
    c.stroke();
    hills(c, [[270, 120, "#b8c6ae"], [340, 110, "#86a894"], [420, 90, "#4f8079"], [490, 60, "#2f5a5c"]]);
    mist(c, 30, 280, 260, "rgba(255,246,216,.7)");
    mist(c, 250, 380, 260, "rgba(255,246,216,.55)");
    frame(c, "#4b2a26", 14);
  },
  carpet: (c) => {
    wash(c, "#a83434", ["#c04a40", "#8a2830"], 200, 60, 0.13);
    for (const [i, col, w] of [[18, "#e3b04e", 10], [46, "#2f6b6b", 22], [74, "#e3b04e", 5]]) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.strokeRect(i, i, S - 2 * i, S - 2 * i);
    }
    for (let i = 0; i < 9; i++) {
      const x = 130 + (i % 3) * 126, y = 130 + Math.floor(i / 3) * 126;
      for (let k = 0; k < 8; k++) blob(c, x + Math.cos(k * 0.785) * 27, y + Math.sin(k * 0.785) * 27, 13, 1, k % 2 ? "#e3b04e" : "#f1dfb2", null);
      blob(c, x, y, 14, 1, "#2f6b6b");
    }
  },
  copper: (c) => {
    wash(c, "#c7743d", ["#eba25a", "#93492f", "#d98a4a", "#5c8f80"], 380, 60, 0.18);
    for (let i = 0; i <= 2; i++) {
      line(c, [[0, i * 256], [S, i * 256]], 5);
      line(c, [[i * 256, 0], [i * 256, S]], 5);
      for (let j = 0; j < 8; j++)
        for (const s of [-16, 16]) {
          blob(c, j * 64 + 32, i * 256 + s, 6, 1, "#f0b56c", ink + ".8)", 2);
          blob(c, i * 256 + s, j * 64 + 32, 6, 1, "#f0b56c", ink + ".8)", 2);
        }
    }
  },
  bamboo: (c) => {
    for (let i = 0; i < 8; i++) {
      const g = c.createLinearGradient(i * 64, 0, i * 64 + 64, 0);
      g.addColorStop(0, "#8a8a3f");
      g.addColorStop(0.35, "#d9cf7d");
      g.addColorStop(1, "#93833f");
      c.fillStyle = g;
      c.fillRect(i * 64, 0, 64, S);
      line(c, [[i * 64, 0], [i * 64, S]], 4);
      for (let j = 0; j < 2; j++) {
        const y = 40 + j * 256 + ((i * 97) % 180);
        line(c, [[i * 64, y], [i * 64 + 64, y]], 6, "#6d6530");
        line(c, [[i * 64, y + 6], [i * 64 + 64, y + 6]], 2, "#eee6a4");
      }
    }
    c.fillStyle = "#4d3527";
    for (const y of [110, 380]) c.fillRect(0, y, S, 16);
  },
  leaves: (c) => {
    c.fillStyle = "#b4b4b4";
    c.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) {
      const v = Math.floor(rnd(176, 255));
      const x = rnd(S), y = rnd(S), r = rnd(11, 22), a = rnd(6);
      for (const dx of [-S, 0, S]) {
        if (x + dx < -40 || x + dx > S + 40) continue;
        for (const dy of [-S, 0, S]) {
          if (y + dy < -40 || y + dy > S + 40) continue;
          c.beginPath();
          c.ellipse(x + dx, y + dy, r, r * 0.5, a, 0, 7);
          c.fillStyle = `rgb(${v},${v},${v})`;
          c.fill();
          c.strokeStyle = "rgba(60,60,60,.28)";
          c.lineWidth = 1.4;
          c.stroke();
        }
      }
    }
  },
  books: (c) => {
    c.fillStyle = "#3a1e1c";
    c.fillRect(0, 0, S, S);
    const tones = ["#b23a2e", "#2f6b6b", "#e3b04e", "#6c4f8a", "#ead9b3", "#4f7d57", "#8a4c36", "#345a80"];
    for (let j = 0; j < 4; j++) {
      let x = 6;
      while (x < S - 14) {
        const w = rnd(14, 34), h = rnd(74, 104), y = j * 128 + 114 - h;
        c.fillStyle = tones[Math.floor(rnd(8))];
        c.fillRect(x, y, w, h);
        c.fillStyle = "rgba(255,240,200,.6)";
        c.fillRect(x, y + 14, w, 5);
        c.fillRect(x, y + h - 20, w, 5);
        c.strokeStyle = ink + ".85)";
        c.lineWidth = 2;
        c.strokeRect(x, y, w, h);
        x += w + rnd(0, 2);
      }
      c.fillStyle = "#93522f";
      c.fillRect(0, j * 128 + 114, S, 14);
      line(c, [[0, j * 128 + 114], [S, j * 128 + 114]], 3);
    }
  },
  night: (c) => {
    wash(c, "#2b3560", ["#3c4a80", "#1f264c", "#4a3f78"], 300, 80, 0.15);
    for (let i = 0; i < 80; i++) blob(c, rnd(S), rnd(S), rnd(1, 4), 1, "#ffe6a0", null);
    c.beginPath();
    c.arc(330, 170, 80, 0, 7);
    c.fillStyle = "#ffe9ad";
    c.fill();
    c.stroke();
    for (const [x, y] of [[60, 330], [230, 400], [20, 460], [300, 300]]) mist(c, x, y, 230, "rgba(226,190,110,.85)");
    frame(c, "#6d2a22", 14);
  },
  // Paper lantern ribs.
  paper: (c) => {
    wash(c, "#fff0cf", ["#ffffff", "#ffdca4", "#fff4dc"], 200, 70, 0.14);
    for (let y = 0; y < S; y += 51.2) line(c, wobble(0, y, S, y, 1, 8), 4, "rgba(120,50,34,.6)");
  },
};
Object.assign(painters, patterns({ rnd, wash, line, wobble, blob, planks, hills, mist, crane, frame, branch }));
// Each house loads its own patterns in place of the tower's, except for the few
// that characters wear, which are kept as well.
const WORN = ["indigo", "waves", "night", "rock"], swap = SKINS[house], own = Object.values(SKINS.at(2)).concat(Object.values(SKINS.at(1)));
const plain = Object.keys(painters).filter((n) => !own.includes(n));
export const names = [...plain.map((n) => (swap[n] && !WORN.includes(n) ? swap[n] : n)), ...WORN.filter((n) => swap[n]).map((n) => swap[n])];
export const layer = Object.fromEntries(names.map((n, i) => [n, i]));
export function paintAll() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  const data = new Uint8Array(S * S * 4 * names.length);
  names.forEach((n, i) => {
    seed = 11 + i * 977;
    c.save();
    c.globalAlpha = 1;
    c.clearRect(0, 0, S, S);
    c.strokeStyle = ink + ".7)";
    c.lineWidth = 2;
    painters[n](c);
    c.restore();
    // Canvas rows run down and texture rows run up.
    const px = c.getImageData(0, 0, S, S).data;
    for (let y = 0; y < S; y++)
      data.set(px.subarray(y * S * 4, (y + 1) * S * 4), (i * S + (S - 1 - y)) * S * 4);
  });
  const t = new T.DataArrayTexture(data, S, S, names.length);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
