import assert from "node:assert/strict";
import game from "../../spa/game.js";
const {
  initial,
  restore,
  advance,
  buy,
  cost,
  baseFee,
  fee,
  services,
  resorts,
  crew,
  deal,
  claim,
  startRace,
  assign,
  hireCost,
  expand,
  supplyCost,
  visit,
  nextResort,
  CALM,
} = game;

const income = (g) =>
  g.levels.reduce((sum, l, i) => sum + (l ? fee(g, i) / services[i][3] : 0), 0);
// A sensible player: claim, restock, hire, then buy the upgrade that pays back
// fastest unless saving for the next resort is quicker.
function spend(g) {
  const goal = nextResort(g);
  for (let n = 0; n < 400; n++) {
    const d = deal(g);
    if (d.ready) {
      g = claim(g);
      continue;
    }
    if (d.limit) g = startRace(g);
    const open = g.levels.flatMap((l, i) => (l ? [i] : []));
    const low = g.stock.findIndex(
      (s, j) =>
        s < 4 &&
        open.length > j &&
        g.cash >= supplyCost(g, j) &&
        supplyCost(g, j) < income(g) * 900,
    );
    if (low >= 0) {
      g = expand(g, low);
      continue;
    }
    const free = open.findLast((i) => !g.staff.includes(i));
    const hire = crew.findIndex(
      (_, j) => g.staff[j] < 0 && g.cash >= hireCost(g, j),
    );
    if (hire >= 0 && free != null) {
      g = assign(g, hire, free);
      continue;
    }
    const need = d.ids.find((i) => g.levels[i] < d.tier);
    if (
      need != null &&
      g.cash >= cost(g, need) &&
      (!goal.earned || cost(g, need) < g.cash * 0.05)
    ) {
      g = buy(g, need);
      continue;
    }
    const payback = (i) =>
      g.levels[i] >= 50
        ? Infinity
        : (cost(g, i) * services[i][3]) / baseFee(g, i);
    const best = services
      .map((_, i) => i)
      .reduce((a, b) => (payback(b) < payback(a) ? b : a));
    const wait = Math.max(0, goal.price - g.cash) / income(g);
    if (g.cash < cost(g, best) || payback(best) > wait * 0.6) break;
    g = buy(g, best);
  }
  return g;
}

// Hours an always-on player takes to open each of the first three resorts.
const expected = [
  [0.3, 1.2],
  [1.5, 5],
  [4, 14],
];
let g = restore({ ...initial, stamp: 0 });
let time = 0;
for (const [low, high] of expected) {
  const start = time,
    { j } = nextResort(g);
  while (g.highest < j) {
    const played = time - start;
    assert.ok(played < high * 3600, resorts[j][0] + " opens too slowly");
    time += played < 600 ? 10 : played < 7200 ? 30 : 120;
    g = spend(advance(g, time * 1000));
    g = visit(g, j);
  }
  const hours = (time - start) / 3600;
  console.log(resorts[j][0] + " opens after " + hours.toFixed(1) + "h");
  assert.ok(hours > low, resorts[j][0] + " opens too quickly");
}

// Stars and cash are both needed, and stars count at the newest resort only.
const rich = { ...restore({ ...initial, stamp: 0 }), cash: 1e20 };
const { goal } = nextResort(rich);
assert.equal(visit({ ...rich, stars: goal - 1 }, 1).place, 0);
assert.equal(visit({ ...rich, stars: goal, cash: 1 }, 1).place, 0);
const second = visit({ ...rich, stars: goal }, 1);
assert.equal(second.place, 1);
const back = visit(second, 0);
assert.equal(back.stars, goal);
assert.equal(nextResort(back).stars, 0);
assert.equal(visit(back, 2), back);

// Tapping helps, but cannot replace waiting. Where the 10x guest lands is noisy
// over a few minutes, so compare an hour across stations and supply levels.
function hour(selected, stock, tapping) {
  let g = restore({
    ...initial,
    stamp: 0,
    selected,
    levels: services.map(() => 1),
    capacity: initial.capacity.map(() => stock),
  });
  for (let s = 1; s <= 3600; s++) {
    g = advance(g, s * 1000);
    if (tapping) for (let n = 0; n < 5; n++) g = advance(g, s * 1000, true);
  }
  return g;
}
let waited = 0,
  tapped = 0;
for (const stock of [1, 6]) {
  const idle = hour(0, stock, false).cash;
  for (const selected of [0, 4, 8, 13, 16, 17]) {
    const g = hour(selected, stock, true);
    assert.ok(g.calm < CALM);
    waited += idle;
    tapped += g.cash;
  }
}
const boost = tapped / waited;
console.log("Constant tapping earns " + boost.toFixed(2) + "x");
assert.ok(boost > 1 && boost < 1.4);
