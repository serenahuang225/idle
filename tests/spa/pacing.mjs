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
  visit,
  nextResort,
  care,
  greet,
  collect,
  unwrap,
} = game;

const income = (g) =>
  g.levels.reduce((sum, l, i) => sum + (l ? fee(g, i) / services[i][3] : 0), 0);
// A sensible player: claim, hire, then buy the upgrade that pays back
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

// Someone who plays three times a day for five minutes, and looks after a guest
// every five seconds. They should open the first resorts on about these days.
// The rest open on about days 12, 17, 25, 32 and 40.
const expected = [
  [3, 5.5],
  [7, 11],
];
const morning = new Date(2026, 0, 5).getTime();
let g = restore({ ...initial, stamp: morning });
let visits = 0;
for (const [low, high] of expected) {
  const { j } = nextResort(g);
  let day = 0;
  while (g.highest < j) {
    day = Math.floor(visits / 3) + [8, 13, 21][visits % 3] / 24;
    assert.ok(day < high, resorts[j][0] + " opens too slowly");
    visits++;
    const from = morning + day * 86400e3;
    g = spend(advance(g, from));
    for (let s = 1; s <= 300 && g.highest < j; s++) {
      g = advance(g, from + s * 1000);
      if (s % 5) continue;
      if (g.asks.length) g = care(g, g.asks[0], 1 + ((s / 5) % 3));
      if (g.visitor && s % 15 === 0)
        g = greet(g, g.visitor.want < 0 ? g.visitor.at : g.visitor.want);
      if (g.event && s % 10 === 0) g = collect(g, 0);
      if (s % 20 === 0) g = visit(spend(unwrap(g, g.stamp)), j);
    }
  }
  console.log(resorts[j][0] + " opens on day " + day.toFixed(1));
  assert.ok(day > low, resorts[j][0] + " opens too quickly");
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

// Looking after guests is the main way to earn. Stations left alone still help.
function hour(n, level, caring) {
  let g = restore({
    ...initial,
    stamp: 0,
    levels: services.map((_, i) => (i < n ? level : 0)),
  });
  const before = g.cash;
  for (let s = 1; s <= 3600; s++) {
    g = advance(g, s * 1000);
    if (caring && s % 5 === 0 && g.asks.length) g = care(g, g.asks[0], 2);
  }
  return g.cash - before;
}
for (const [n, level] of [[2, 3], [6, 8], [18, 10]]) {
  const gain = hour(n, level, true) / hour(n, level, false);
  console.log("With " + n + " stations, caring earns " + gain.toFixed(1) + "x");
  assert.ok(gain > 2 && gain < 120);
}
