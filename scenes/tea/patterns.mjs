// The textures the snow lodge and the island house use in place of the tower's.
// `t` holds the painting helpers from paint.mjs.
const S = 512;
export function patterns(t) {
  const { rnd, wash, line, wobble, blob, planks, hills, mist, crane, frame, branch } = t;
  const flower = (c, x, y, r, fill, heart, n = 5) => {
    for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 + x; blob(c, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.52, 0.95, fill, "rgba(60,20,30,.6)", 1.6); }
    blob(c, x, y, r * 0.28, 1, heart, "rgba(60,20,30,.6)", 1.4);
  };
  const flakes = (c, n, a = 0.9) => { for (let i = 0; i < n; i++) blob(c, rnd(S), rnd(S), rnd(1.5, 5), 1, `rgba(255,255,255,${a})`, null); };
  // A six-pointed crystal, drawn as a crest.
  const crystal = (c, x, y, r, w, col) => {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3, p = (d, b = 0) => [x + Math.cos(a) * d - Math.sin(a) * b, y + Math.sin(a) * d + Math.cos(a) * b];
      line(c, [p(0), p(r)], w, col);
      for (const q of [0.45, 0.72]) for (const s of [-1, 1]) line(c, [p(r * q), p(r * (q + 0.18), s * r * 0.2)], w * 0.8, col);
    }
  };
  const wave = (c, x, y, r, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = -2.6 + i * 0.16, q = r * (1 - i / 52); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); };
  return {
    // --- the lodge ---
    thatch: (c) => {
      wash(c, "#a98d62", ["#c9ae7c", "#86704e", "#bfa06c", "#948a78"], 300, 60, 0.16);
      for (let j = 0; j < 5; j++) {
        const y = j * 102.4;
        for (let i = 0; i < 190; i++) { const x = rnd(S), l = rnd(60, 104); line(c, [[x, y], [x + rnd(-7, 7), y + l]], rnd(1, 2.6), ["rgba(226,202,150,.7)", "rgba(96,76,50,.55)", "rgba(180,150,98,.7)", "rgba(150,142,124,.6)"][i % 4]); }
        line(c, wobble(0, y + 4, S, y + 4, 5, 26), 7, "rgba(66,48,36,.7)");
      }
    },
    camellia: (c) => {
      wash(c, "#dfe7ee", ["#f6fafc", "#c3d0dc", "#eef3f6"], 260, 90, 0.16);
      branch(c, 110, S, -1.3, 150, 20, (x, y) => {
        for (let i = 0; i < 4; i++) blob(c, x + rnd(-30, 30), y + rnd(-26, 26), rnd(14, 22), 0.5, ["#2f5a50", "#417064", "#24473f"][i % 3], "rgba(20,40,40,.7)", 1.6);
        if (rnd() < 0.7) flower(c, x + rnd(-14, 14), y + rnd(-14, 14), rnd(18, 26), "#c43a48", "#f2c860");
        blob(c, x + rnd(-20, 20), y - 20, rnd(16, 26), 0.42, "#ffffff", "rgba(90,110,140,.5)", 1.4);
      });
      flakes(c, 80);
      frame(c, "#4a3832");
    },
    snowcranes: (c) => {
      wash(c, "#b9c8dc", ["#d3deea", "#9fb2cc", "#c6d4e4"], 260, 90, 0.16);
      c.beginPath(); c.arc(380, 110, 54, 0, 7); c.fillStyle = "#f2f5f8"; c.fill(); c.stroke();
      hills(c, [[330, 60, "#d5dfeb"], [400, 46, "#e9eff6"], [470, 40, "#fbfdff"]]);
      crane(c, 160, 190, 1.35); crane(c, 372, 236, 0.9, -1); crane(c, 300, 400, 0.8);
      flakes(c, 90);
      frame(c, "#4a3832");
    },
    snowbamboo: (c) => {
      wash(c, "#cfdbe6", ["#e6edf3", "#b4c4d4", "#dbe5ee"], 240, 90, 0.14);
      for (let i = 0; i < 13; i++) {
        const x = 24 + i * 39 + rnd(-8, 8), far = i % 3 === 0, w = far ? 9 : 17, col = far ? "#9db4ac" : ["#6f9a78", "#5a8870", "#86aa80"][i % 3];
        line(c, wobble(x, 0, x + rnd(-10, 10), S, 2), w + 4, "rgba(40,56,60,.6)");
        line(c, wobble(x, 0, x + rnd(-10, 10), S, 2), w, col);
        for (let y = rnd(60); y < S; y += rnd(70, 96)) { line(c, [[x - w * 0.7, y], [x + w * 0.7, y]], 5, "#f4f8fb"); if (!far) for (const s of [-1, 1]) if (rnd() < 0.5) { for (let k = 0; k < 3; k++) blob(c, x + s * (22 + k * 9), y + 6 + k * 8, 17, 0.26, "#4f7f66", "rgba(30,50,50,.6)", 1.3); blob(c, x + s * 30, y + 1, 21, 0.3, "#ffffff", null); } }
      }
      flakes(c, 60);
      frame(c, "#3f4c5c");
    },
    // A valley of steep thatched roofs, their windows lit.
    village: (c) => {
      const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, "#5c6ea0"); g.addColorStop(0.55, "#a9b6d2"); g.addColorStop(1, "#e6ecf4"); c.fillStyle = g; c.fillRect(0, 0, S, S);
      hills(c, [[250, 130, "#c3cfe2"], [320, 110, "#dbe4ef"], [420, 60, "#eef3f9"]]);
      for (const [x, y, s] of [[96, 372, 0.8], [220, 344, 0.6], [352, 384, 1], [452, 350, 0.55], [180, 446, 1.15], [430, 470, 1.1]]) {
        c.beginPath(); c.rect(x - 34 * s, y, 68 * s, 26 * s); c.fillStyle = "#5a443c"; c.fill(); c.stroke();
        c.fillStyle = "#ffcf78"; for (const k of [-20, 0, 20]) c.fillRect(x + k * s - 6 * s, y + 6 * s, 12 * s, 13 * s);
        c.beginPath(); c.moveTo(x - 46 * s, y + 5 * s); c.lineTo(x, y - 72 * s); c.lineTo(x + 46 * s, y + 5 * s); c.closePath(); c.fillStyle = "#8d785c"; c.fill(); c.stroke();
        c.beginPath(); c.moveTo(x - 38 * s, y - 14 * s); c.lineTo(x, y - 74 * s); c.lineTo(x + 38 * s, y - 14 * s); c.quadraticCurveTo(x + 14 * s, y - 30 * s, x, y - 20 * s); c.quadraticCurveTo(x - 16 * s, y - 32 * s, x - 38 * s, y - 14 * s); c.fillStyle = "#fbfdff"; c.fill();
      }
      flakes(c, 110);
      frame(c, "#3d2b2a", 14);
    },
    beams: (c) => {
      planks(c, 8, "#6a4a38", ["#805a42", "#52382e", "#74523e"], "rgba(38,22,22,.5)");
      for (const p of [0, 256, 512]) for (const [w, f] of [[46, "#2e2020"], [36, "#5a3e32"], [6, "#8a6448"]]) { c.fillStyle = f; c.fillRect(p - w / 2, 0, w, S); }
      for (const p of [128, 384]) for (const [w, f] of [[34, "#2e2020"], [26, "#68483a"]]) { c.fillStyle = f; c.fillRect(0, p - w / 2, S, w); }
      // Straw rope lashes the joints.
      for (const x of [0, 256, 512]) for (const y of [128, 384]) for (let k = -2; k <= 2; k++) line(c, [[x - 24, y + k * 7 - 8], [x + 24, y + k * 7 + 8]], 5, k % 2 ? "#cdb078" : "#a88a56");
    },
    timber: (c) => {
      planks(c, 5, "#6e4a38", ["#845c44", "#553a2e", "#785240"], "rgba(38,20,20,.5)");
      for (const [i, w] of [[24, 7], [42, 3]]) { c.strokeStyle = "#d9b26a"; c.lineWidth = w; c.strokeRect(i, i, S - 2 * i, S - 2 * i); }
      c.beginPath(); c.arc(256, 256, 118, 0, 7); c.fillStyle = "#4a3230"; c.fill(); c.strokeStyle = "#e0b464"; c.lineWidth = 8; c.stroke();
      crystal(c, 256, 256, 92, 9, "#f0dcae");
    },
    snowcloth: (c) => {
      wash(c, "#b0503a", ["#c4644a", "#96402f", "#ba5a42"], 260, 70, 0.13);
      crystal(c, 256, 262, 128, 14, "#fbf0e0");
      c.fillStyle = "#fbf0e0"; c.fillRect(0, 474, S, 12);
    },
    // White running stitch on indigo, in the hemp leaf pattern.
    stitched: (c) => {
      wash(c, "#2f4a72", ["#3a5884", "#263c60", "#34507a"], 220, 70, 0.14);
      c.setLineDash([9, 5]);
      const r = 64, h = r * 0.866, star = (x, y) => { for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + Math.PI / 6, b = a + Math.PI / 6, d = a - Math.PI / 6, P = (q, l) => [x + Math.cos(q) * l, y + Math.sin(q) * l]; line(c, [[x, y], P(a, r)], 3.4, "#eef2f0"); line(c, [P(a, r), P(b, r * 0.577), P(a + Math.PI / 3, r)], 3, "#eef2f0"); line(c, [[x, y], P(d, r * 0.577)], 3, "#eef2f0"); } };
      for (let j = -1; j < 7; j++) for (let i = -1; i < 6; i++) star(i * 2 * h * 0.77 * 1.2 + (j % 2 ? h * 0.924 : 0), j * r * 1.5 * 0.889);
      c.setLineDash([]);
    },
    wool: (c) => {
      wash(c, "#8f4036", ["#a65046", "#74302c", "#9a4a3e"], 200, 60, 0.13);
      for (const [i, col, w] of [[18, "#e9dcc4", 10], [46, "#33507a", 22], [74, "#e9dcc4", 5]]) { c.strokeStyle = col; c.lineWidth = w; c.strokeRect(i, i, S - 2 * i, S - 2 * i); }
      for (let i = 0; i < 9; i++) crystal(c, 130 + (i % 3) * 126, 130 + Math.floor(i / 3) * 126, 40, 6, i % 2 ? "#e9dcc4" : "#e0b464");
    },
    oldfloor: (c) => planks(c, 6, "#9a6644", ["#b57e54", "#7e5036", "#a8724c"], "rgba(70,36,26,.5)"),
    // Wood paneling: round logs, and wide boards full of knots.
    logs: (c) => {
      const n = 5, h = S / n;
      for (let j = 0; j < n; j++) {
        const g = c.createLinearGradient(0, j * h, 0, j * h + h);
        for (const [q, f] of [[0, "#3f2822"], [0.12, "#6a4434"], [0.4, ["#9a6a4a", "#8c5e44", "#a07050"][j % 3]], [0.78, "#6e4636"], [1, "#3a2420"]]) g.addColorStop(q, f);
        c.fillStyle = g; c.fillRect(0, j * h, S, h);
        for (let i = 0; i < 9; i++) { const y = j * h + rnd(14, h - 12), x = rnd(S); line(c, wobble(x, y, x + rnd(80, 260), y + rnd(-3, 3), 2, 9), rnd(1, 2.4), i % 3 ? "rgba(48,24,20,.45)" : "rgba(236,190,140,.3)"); }
        line(c, [[0, j * h], [S, j * h]], 7, "rgba(226,212,184,.75)"); line(c, [[0, j * h + 5], [S, j * h + 5]], 3, "rgba(40,22,20,.8)");
      }
    },
    knotty: (c) => {
      planks(c, 3, "#bd8a5a", ["#d2a06c", "#a27248", "#c69462"], "rgba(110,64,40,.5)");
      for (let i = 0; i < 9; i++) { const x = (i % 3) * 170 + rnd(36, 136), y = rnd(S), r = rnd(9, 17); for (const [q, f] of [[1.9, "rgba(120,70,44,.28)"], [1.35, "rgba(104,56,36,.5)"], [0.8, "#6a3c2a"]]) blob(c, x, y, r * q * 0.8, 1.45, f, "rgba(80,40,28,.5)", 1.4); }
    },
    // --- the island house ---
    // Wood paneling: whitewashed boards laid sideways, and split bamboo tied with cord.
    shiplap: (c) => {
      wash(c, "#ead9ba", ["#f8ecd4", "#d6bf9a", "#f0e2c6", "#c9d8cc"], 240, 80, 0.14);
      for (let j = 0; j < 7; j++) {
        const y = (j * S) / 7;
        for (let i = 0; i < 7; i++) { const x = rnd(S), q = y + rnd(8, 66); line(c, wobble(x, q, x + rnd(60, 220), q + rnd(-3, 3), 2, 7), rnd(1, 2), "rgba(150,112,80,.4)"); }
        line(c, [[0, y], [S, y]], 4, "rgba(104,72,60,.8)"); line(c, [[0, y + 4], [S, y + 4]], 2.4, "rgba(255,255,250,.7)");
        for (const x of [40 + ((j * 190) % 400)]) { line(c, [[x, y], [x, y + S / 7]], 2.4, "rgba(104,72,60,.7)"); for (const s of [-10, 10]) for (const q of [18, 54]) blob(c, x + s, y + q, 2.6, 1, "#8a6450", null); }
      }
    },
    cane: (c) => {
      for (let i = 0; i < 12; i++) {
        const w = S / 12, x = i * w, g = c.createLinearGradient(x, 0, x + w, 0);
        for (const [q, f] of [[0, "#6e4a30"], [0.3, ["#d0a066", "#c2925a", "#dcb074"][i % 3]], [0.7, "#a87848"], [1, "#5e3e2a"]]) g.addColorStop(q, f);
        c.fillStyle = g; c.fillRect(x, 0, w, S);
        for (let y = rnd(90); y < S; y += rnd(110, 170)) { line(c, [[x + 3, y], [x + w - 3, y]], 4, "rgba(80,48,32,.75)"); line(c, [[x + 5, y + 5], [x + w - 5, y + 5]], 2, "rgba(255,226,170,.6)"); }
      }
      for (const y of [96, 352]) { line(c, [[0, y], [S, y]], 15, "rgba(60,36,28,.8)"); line(c, [[0, y], [S, y]], 9, "#1f8a96"); for (let i = 0; i < 24; i++) line(c, [[i * 22, y - 5], [i * 22 + 9, y + 5]], 2, "rgba(240,250,240,.6)"); }
    },
    // --- the spirit inn ---
    // Wood paneling: slanted strips that meet in a V, and dark boards inlaid with stars.
    chevron: (c) => {
      wash(c, "#b6a6c8", ["#cbbcd8", "#a08fb8", "#c4b0c4"], 160, 80, 0.12);
      const w = S / 4, h = S / 8;
      for (let i = 0; i < 4; i++) for (let j = -2; j < 10; j++) {
        const d = i % 2 ? -1 : 1, y = j * h, a = d > 0 ? 0 : w * 0.6, b = d > 0 ? w * 0.6 : 0;
        c.beginPath(); c.moveTo(i * w, y + a); c.lineTo(i * w + w, y + b); c.lineTo(i * w + w, y + b + h); c.lineTo(i * w, y + a + h); c.closePath();
        c.globalAlpha = 0.5; c.fillStyle = ["#d6c8e0", "#a795c0", "#bfa9c6", "#9c8cb8"][(((j % 8) + 8) % 8 + i * 3) % 4]; c.fill(); c.globalAlpha = 1; c.strokeStyle = "rgba(52,36,84,.75)"; c.lineWidth = 2.4; c.stroke();
        for (let q = 1; q < 4; q++) line(c, [[i * w + 4, y + a + (h * q) / 4], [i * w + w - 4, y + b + (h * q) / 4]], 1, "rgba(80,60,110,.3)");
      }
      for (let i = 0; i <= 4; i++) line(c, [[i * w, 0], [i * w, S]], 3, "rgba(52,36,84,.75)");
    },
    starwood: (c) => {
      planks(c, 4, "#4c4076", ["#5c4e8a", "#3c3262", "#544680"], "rgba(24,16,52,.5)");
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
        const x = 128 + i * 256, y = 128 + j * 256, d = [[0, -44], [9, -9], [44, 0], [9, 9], [0, 44], [-9, 9], [-44, 0], [-9, -9]];
        c.beginPath(); d.forEach(([a, b], q) => c[q ? "lineTo" : "moveTo"](x + a, y + b)); c.closePath(); c.fillStyle = "#e0bf78"; c.fill(); c.strokeStyle = "rgba(30,20,56,.8)"; c.lineWidth = 2.4; c.stroke();
        c.beginPath(); c.arc(x, y, 62, 0, 7); c.strokeStyle = "rgba(224,191,120,.7)"; c.lineWidth = 3; c.stroke();
      }
    },
    parquet: (c) => {
      wash(c, "#8a6474", ["#9c7484", "#745264", "#96707a"], 160, 70, 0.12);
      const n = 8, q = S / n;
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const flat = (i + j) % 2; for (let s = 0; s < 3; s++) { c.globalAlpha = 0.45; c.fillStyle = ["#a87c84", "#7a586e", "#94707c", "#866078"][(i * 3 + j * 5 + s) % 4]; const r = flat ? [i * q, j * q + (s * q) / 3, q, q / 3] : [i * q + (s * q) / 3, j * q, q / 3, q]; c.fillRect(...r); c.globalAlpha = 1; c.strokeStyle = "rgba(44,26,54,.6)"; c.lineWidth = 2; c.strokeRect(...r); } }
    },
    // Round red tiles, set in thick white plaster.
    clay: (c) => {
      wash(c, "#c65f42", ["#dd7a56", "#a84a34", "#d06c4c", "#e08e68"], 240, 50, 0.18);
      for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
        const x = i * 64, y = j * 64, g = c.createLinearGradient(x, 0, x + 64, 0);
        for (const [q, f] of [[0, "rgba(110,36,30,.5)"], [0.3, "rgba(255,196,150,.35)"], [0.6, "rgba(150,56,40,.08)"], [1, "rgba(110,36,30,.45)"]]) g.addColorStop(q, f);
        c.fillStyle = g; c.fillRect(x, y, 64, 64);
        line(c, [[x, y], [x, y + 64]], 12, "#f6ecdc"); line(c, [[x - 6, y], [x - 6, y + 64]], 1.6, "rgba(90,40,36,.55)"); line(c, [[x + 6, y], [x + 6, y + 64]], 1.6, "rgba(90,40,36,.55)");
        c.beginPath(); c.arc(x + 32, y + 40, 26, 0.1, Math.PI - 0.1); c.strokeStyle = "#f6ecdc"; c.lineWidth = 8; c.stroke();
        c.beginPath(); c.arc(x + 32, y + 36, 26, 0.1, Math.PI - 0.1); c.strokeStyle = "rgba(90,30,30,.7)"; c.lineWidth = 2; c.stroke();
      }
    },
    hibiscus: (c) => {
      wash(c, "#f4d25e", ["#fbe48c", "#e6b63c", "#f8da74"], 260, 90, 0.14);
      branch(c, 130, S, -1.35, 150, 18, (x, y) => {
        for (let i = 0; i < 3; i++) blob(c, x + rnd(-30, 30), y + rnd(-26, 26), rnd(16, 24), 0.6, ["#2f8a5c", "#4aa870", "#1f6e52"][i], "rgba(20,60,44,.7)", 1.6);
        if (rnd() < 0.75) { const r = rnd(22, 32); flower(c, x, y, r, ["#e8385a", "#f2703a", "#f0527a"][Math.floor(rnd(3))], "#8c1f3c"); line(c, [[x, y], [x + r * 0.7, y - r * 0.6]], 4, "#ffe08a"); }
      });
      frame(c, "#1f7a84");
    },
    turtles: (c) => {
      const g = c.createLinearGradient(0, 0, 0, S); g.addColorStop(0, "#9fe0dc"); g.addColorStop(0.6, "#3fa8b8"); g.addColorStop(1, "#1f6f94"); c.fillStyle = g; c.fillRect(0, 0, S, S);
      for (let i = 0; i < 26; i++) line(c, wobble(rnd(S), rnd(320), rnd(S), rnd(320), 7, 9), 2, "rgba(255,255,255,.35)");
      for (const [x, y, s, a] of [[170, 180, 1.25, -0.5], [370, 270, 0.95, 0.4], [300, 90, 0.6, -0.2]]) {
        c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
        for (const [fx, fy, fa] of [[34, -40, -0.7], [34, 40, 0.7], [-44, -28, 0.8], [-44, 28, -0.8]]) { c.save(); c.translate(fx, fy); c.rotate(fa); blob(c, 0, 0, 27, 0.4, "#5fae7c"); c.restore(); }
        blob(c, 68, 0, 17, 0.85, "#6fbe88"); blob(c, 0, 0, 56, 0.78, "#8a7a44");
        for (let k = 0; k < 6; k++) blob(c, Math.cos(k * 1.05) * 32, Math.sin(k * 1.05) * 24, 13, 0.9, k % 2 ? "#b8a05a" : "#6f8a4a"); blob(c, 0, 0, 14, 0.9, "#d0b868"); blob(c, 74, -5, 2.6, 1, "#20202c", null);
        c.restore();
      }
      for (let i = 0; i < 16; i++) { const x = 16 + i * 32, h = rnd(40, 110); for (let k = 0; k < 5; k++) line(c, [[x, S], [x + rnd(-24, 24), S - h * rnd(0.6, 1)]], rnd(6, 11), ["#f0708a", "#f4a25a", "#fbe3c0", "#d85a7c"][i % 4]); }
      frame(c, "#f2e6d2");
    },
    blooms: (c) => {
      wash(c, "#fbf2de", ["#ffffff", "#f0dfbc", "#fff8ea"], 240, 80, 0.12);
      line(c, wobble(0, 80, S, 50, 8), 15, "#8a6a4c");
      for (let i = 0; i < 16; i++) { const x = 20 + i * 32 + rnd(-8, 8), n = Math.floor(rnd(5, 13)); for (let j = 0; j < n; j++) for (let k = 0; k < 2; k++) blob(c, x + rnd(-20, 20), 70 + j * 23 + rnd(-8, 8), rnd(11, 16), 0.85, ["#e8387c", "#ff7aa8", "#c42a8a", "#ffb0c4"][Math.floor(rnd(4))], "rgba(110,20,60,.5)", 1.4); for (let k = 0; k < 3; k++) blob(c, x + rnd(-24, 24), rnd(40, 130), 16, 0.5, k % 2 ? "#3f9a62" : "#7cc070", "rgba(20,60,44,.5)", 1.4); }
      frame(c, "#1f7a84");
    },
    lagoon: (c) => {
      const g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, "#7cc4dc"); g.addColorStop(0.7, "#ffe0b0"); g.addColorStop(1, "#ffc890"); c.fillStyle = g; c.fillRect(0, 0, S, 262);
      c.beginPath(); c.arc(330, 196, 50, 0, 7); c.fillStyle = "#fff0b8"; c.fill();
      hills(c, [[262, 44, "#6fae9c"]]);
      const w = c.createLinearGradient(0, 260, 0, S); w.addColorStop(0, "#3fb8c4"); w.addColorStop(0.7, "#8ee6dc"); w.addColorStop(1, "#f6e6bc"); c.fillStyle = w; c.fillRect(0, 260, S, S);
      for (let i = 0; i < 40; i++) { const x = rnd(S), y = rnd(270, 470); line(c, [[x, y], [x + rnd(20, 60), y]], 2, "rgba(255,255,255,.6)"); }
      for (const [x, y, s] of [[130, 300, 1], [390, 340, 1.3], [250, 276, 0.5]]) { c.beginPath(); c.moveTo(x - 36 * s, y); c.quadraticCurveTo(x, y + 24 * s, x + 36 * s, y); c.closePath(); c.fillStyle = "#8a4c36"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(x, y - 4 * s); c.quadraticCurveTo(x + 34 * s, y - 44 * s, x + 4 * s, y - 84 * s); c.closePath(); c.fillStyle = "#fff4e0"; c.fill(); c.stroke(); for (let k = 1; k < 5; k++) line(c, [[x + 2, y - k * 16 * s], [x + 18 * s, y - k * 17 * s]], 1.6); }
      frame(c, "#b07a50", 14);
    },
    // Patched from old sails.
    sailcloth: (c) => {
      const tones = ["#fbf2dc", "#f4e4c0", "#f8d978", "#e86a4c", "#58b8c0", "#fbf2dc", "#2f7f92", "#f6ead0"];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = tones[(i * 3 + j * 5) % 8]; c.fillRect(i * 128, j * 128, 128, 128); c.setLineDash([8, 6]); c.strokeStyle = "rgba(90,56,44,.7)"; c.lineWidth = 2.4; c.strokeRect(i * 128 + 7, j * 128 + 7, 114, 114); c.setLineDash([]); }
      for (let i = 0; i < 160; i++) blob(c, rnd(S), rnd(S), rnd(20, 60), rnd(0.4, 0.9), `rgba(120,90,60,${rnd(0.02, 0.07)})`, null);
      for (const p of [0, 256, 512]) for (const [w, f] of [[20, "#5a3a2e"], [13, "#c9925c"]]) { c.fillStyle = f; c.fillRect(p - w / 2, 0, w, S); }
    },
    crest: (c) => {
      wash(c, "#d04a34", ["#e4654a", "#b03a2c", "#da583e"], 260, 80, 0.14);
      for (const [i, w] of [[26, 7], [44, 3]]) { c.strokeStyle = "#f2d9a0"; c.lineWidth = w; c.strokeRect(i, i, S - 2 * i, S - 2 * i); }
      c.beginPath(); c.arc(256, 256, 116, 0, 7); c.fillStyle = "#1f7a84"; c.fill(); c.strokeStyle = "#f2d9a0"; c.lineWidth = 9; c.stroke();
      for (const [x, y, r] of [[222, 262, 62], [306, 286, 42], [292, 214, 30]]) wave(c, x, y, r, "#fbf2dc", 10);
    },
    seacloth: (c) => {
      wash(c, "#1f8a96", ["#34a2ac", "#14707e", "#2a96a0"], 260, 70, 0.13);
      for (const [x, y, r] of [[210, 260, 96], [330, 300, 64], [320, 180, 44]]) wave(c, x, y, r, "#fbf2dc", 15);
      c.fillStyle = "#fbf2dc"; c.fillRect(0, 474, S, 12);
    },
    // Flowers and birds dyed through stencils on yellow.
    dyed: (c) => {
      wash(c, "#f2c33e", ["#fad464", "#e2ac2c", "#f6cc50"], 240, 60, 0.14);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 64 + i * 128, y = 64 + j * 128, k = (i + j * 2) % 4; for (const a of [0.4, 2.5, 4.4]) blob(c, x + Math.cos(a) * 46, y + Math.sin(a) * 46, 17, 0.6, ["#2f8a5c", "#1f7a84"][k % 2], "rgba(30,40,50,.7)", 2); flower(c, x, y, 36, ["#d8383f", "#2f6fae", "#f2f0e2", "#d85a9c"][k], ["#fbe08a", "#fbf2dc", "#e86a4c", "#fbe08a"][k]); }
      for (const y of [0, 256]) for (let i = 0; i < 16; i++) blob(c, 16 + i * 32, y + 4, 6, 1, "#d8383f", null);
    },
    woven: (c) => {
      wash(c, "#1f5f7a", ["#2a7490", "#174c66", "#24688a"], 200, 60, 0.13);
      for (const [i, w] of [[16, 9], [40, 4]]) { c.strokeStyle = "#fbf2dc"; c.lineWidth = w; c.strokeRect(i, i, S - 2 * i, S - 2 * i); }
      // Fives and fours: an old way of weaving "for all time".
      const dots = (x, y, l) => l.forEach(([a, b]) => { c.fillStyle = "#fbf2dc"; c.fillRect(x + a * 20 - 9, y + b * 20 - 9, 17, 17); });
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) dots(130 + i * 126, 130 + j * 126, (i + j) % 2 ? [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1]]);
    },
    driftwood: (c) => planks(c, 6, "#d9b48a", ["#ecd0a8", "#c09a72", "#e2c098"], "rgba(140,96,64,.45)"),
    // Blocks of pale coral limestone, fitted without mortar.
    coral: (c) => {
      wash(c, "#d8c8b0", ["#efe4d0", "#b8a690", "#e4d6c0", "#c6b69e"], 420, 60, 0.2);
      for (let j = 0; j < 5; j++) { let x = -rnd(80); while (x < S) { const w = rnd(76, 138), y = j * 102.4; line(c, [...wobble(x, y, x + w, y, 4, 5), ...wobble(x + w, y, x + w, y + 102, 4, 4)], 4.5, "rgba(92,72,60,.6)"); for (let k = 0; k < 9; k++) blob(c, x + rnd(w), y + rnd(100), rnd(2, 5), 0.8, "rgba(120,98,80,.45)", null); x += w; } }
      for (let i = 0; i < 12; i++) { const x = rnd(S), y = rnd(S); for (let k = 0; k < 6; k++) line(c, [[x, y], [x + Math.cos(k) * 15, y + Math.sin(k) * 15]], 3, "rgba(255,250,238,.6)"); }
    },
  };
}
