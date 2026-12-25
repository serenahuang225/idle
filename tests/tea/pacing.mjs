import assert from "node:assert/strict";
import game from "../../tea/game.js";
import content from "../../tea/content.js";
const { advance, restore, initial, build, upgrade, cost, income, hire, hired, blend, blendCost, canBlend, claim, goal, open, ring, serve, sideCost, fix, train, trainCost, worth, TRAIN_MAX, SIDE_MAX } = game;
const { rooms, helpers, pairs, sides, TIERS } = content;
// A sensible player who buys whatever pays for itself soonest.
export function spend(g) {
  for (let n = 0; n < 300; n++) {
    if (goal(g)?.done) { g = claim(g); continue; }
    if (g.vip) { const s = serve(g); if (s !== g) { g = s; continue; } }
    const built = build(g);
    if (built !== g) { g = built; continue; }
    const now = income(g), i = open(g), price = rooms[i]?.[1] ?? Infinity, wait = (price - g.cash) / now;
    let best = null, back = Infinity;
    const offer = (next, c) => {
      if (next === g) return;
      const gain = income(next) - now;
      if (gain > 0 && c / gain < back) [best, back] = [next, c / gain];
    };
    const rich = { ...g, cash: 1e99 };
    let cheapest = Infinity;
    for (let r = 0; r < 10; r++) if (g.levels[r]) {
      const l = g.levels[r], tier = TIERS.find((t) => t > l) || 100;
      for (const k of [1, tier - l]) {
        if (k < 1) continue;
        const next = upgrade(rich, r, k), c = 1e99 - next.cash;
        let sum = 0; for (let q = l; q < l + k; q++) sum += cost(g, r, q);
        const gain = income(next) - now;
        if (gain > 0 && sum / gain < back) [best, back] = [sum <= g.cash ? upgrade(g, r, k) : null, sum / gain];
      }
    }
    for (let j = 0; j < 10; j++) if (!hired(g, j) && g.levels[helpers[j][3]]) {
      const gain = income(hire(rich, j)) - now, c = helpers[j][2];
      if (gain > 0 && c / gain < back) [best, back] = [c <= g.cash ? hire(g, j) : null, c / gain];
    }
    for (let k = 0; k < sides.length; k++) if (g.levels[sides[k][1]] && g.sides[k] < SIDE_MAX) {
      const gain = income(fix(rich, k)) - now, c = sideCost(g, k);
      if (gain > 0 && c / gain < back) [best, back] = [c <= g.cash ? fix(g, k) : null, c / gain];
    }
    for (let j = 0; j < 10; j++) if (hired(g, j) && g.trained[j] < TRAIN_MAX) {
      const gain = income(train(rich, j)) - now, c = trainCost(g, j);
      if (gain > 0 && c / gain < back) [best, back] = [c <= g.cash ? train(g, j) : null, c / gain];
    }
    // The best new tea costs the same as the worst, so mix that one first.
    const b = pairs.findLastIndex((_, b) => canBlend(g, b) && !g.known.includes(b));
    if (b >= 0) { const c = blendCost(g), gain = now * worth(b); if (c / gain < back) [best, back] = [c <= g.cash ? blend(g, ...pairs[b]) : null, c / gain]; }
    if (!best || best === g || (back > wait * 0.8 && back > 400)) break;
    g = best;
  }
  return g;
}
if (process.argv[1].endsWith("pacing.mjs")) {
  let g = restore({ ...initial, stamp: 0 }), t = 0, last = 2;
  const at = [];
  while (open(g) < 10 && t < 40 * 86400) {
    t += t < 3600 ? 5 : t < 36000 ? 20 : 120;
    g = spend(advance(g, t * 1000));
    if (open(g) > last) { last = open(g); at.push(t / 3600); console.log(rooms[last - 1][0].padEnd(16), (t / 3600).toFixed(2) + "h", "levels", g.levels.slice(0, last).join(" "), "sides", g.sides.join(""), "training", g.trained.map((n, j) => (hired(g, j) ? n : 0)).join(" "), "teas", g.known.length); }
  }
  const limits = [[0.03, 0.2], [0.1, 0.6], [0.4, 1.5], [1.5, 4], [4, 11], [11, 24], [26, 48], [55, 90]];
  assert.equal(at.length, 8, "every floor opens");
  at.forEach((h, i) => assert.ok(h >= limits[i][0] && h <= limits[i][1], rooms[i + 2][0] + " opens at " + h.toFixed(2) + "h"));
}
