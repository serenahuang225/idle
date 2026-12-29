// Plays the whole game as someone who drops in four times a day for five
// minutes, and checks how many days each floor of each teahouse takes.
import assert from "node:assert/strict";
import game from "../../tea/game.js";
import content from "../../tea/content.js";
const { advance, answer, assign, restore, initial, build, upgrade, cost, income, hire, hired, blend, blendCost, canBlend, canTravel, claim, asks, favor, finish, friend, friendships, goalsNow, greet, land, levelsIn, open, place, post, requests, ring, serve, show, sideCost, fix, train, trainCost, travel, worth, TRAIN_MAX, SIDE_MAX } = game;
const { helpers, guests, keepsakes, pairs, places, TIERS } = content;
// Collects everything that is waiting, then buys whatever pays for itself soonest.
export function spend(g) {
  const { rooms, sides } = place(g);
  for (let n = 0; n < 9 && goalsNow(g).some((x) => x.done); n++) g = claim(g);
  requests(g).forEach((_, n) => { g = finish(g, n); });
  g = serve(g);
  guests.forEach((_, k) => { if (asks(g, k)) g = favor(g, k); });
  keepsakes.forEach((_, k) => { if (friend(g, k) === 5 && !g.shown.includes(k)) g = show(g, k); });
  // Helpers come along to the newest teahouse.
  helpers.forEach((h, j) => { if (hired(g, j) && g.levels[h[3]] && post(g, j)?.house !== g.house) g = assign(g, j, h[3]); });
  for (let n = 0; n < 300; n++) {
    const built = build(g);
    if (built !== g) { g = built; continue; }
    const now = income(g), i = open(g), wait = ((rooms[i]?.[1] ?? Infinity) - g.cash) / now, rich = { ...g, cash: 1e99 };
    let best = null, back = Infinity;
    const offer = (next, price, buy) => {
      const gain = income(next) - now;
      if (gain > 0 && price / gain < back) [best, back] = [price <= g.cash ? buy : null, price / gain];
    };
    for (let r = 0; r < 10; r++) if (g.levels[r]) {
      const l = g.levels[r], tier = TIERS.find((t) => t > l);
      if (tier) for (const k of new Set([1, tier - l])) {
        let sum = 0;
        for (let q = l; q < l + k; q++) sum += cost(g, r, q);
        offer(upgrade(rich, r, k), sum, (x) => upgrade(x, r, k));
      }
    }
    helpers.forEach((h, j) => {
      if (!hired(g, j)) { if (g.levels[h[3]]) offer(hire(rich, j), h[2], (x) => hire(x, j)); }
      else if (g.trained[j] < TRAIN_MAX) offer(train(rich, j), trainCost(g, j), (x) => train(x, j));
    });
    sides.forEach((s, k) => { if (g.levels[s[1]] && g.sides[k] < SIDE_MAX) offer(fix(rich, k), sideCost(g, k), (x) => fix(x, k)); });
    // The best new tea costs the same as the worst, so mix that one first.
    const b = pairs.findLastIndex((_, b) => canBlend(g, b) && !g.known.includes(b));
    if (b >= 0 && blendCost(g) / (now * worth(b)) < back) [best, back] = [blendCost(g) <= g.cash ? (x) => blend(x, ...pairs[b]) : null, blendCost(g) / (now * worth(b))];
    if (!best || (back > wait * 0.8 && back > 400)) break;
    g = best(g);
  }
  return g;
}
export function play(days, hours = [8, 12.5, 18, 22], minutes = 5, say = () => {}, from = null) {
  let g = restore({ ...initial, stamp: 0 }), minute = 0;
  let seen = places.map(() => 2), at = places.map(() => []), peak = places.map(() => null), day = 1, idle = 0;
  const marks = [];
  if (from) ({ g, minute, day, seen, at, peak, idle } = structuredClone(from));
  for (; day <= days; day++) {
    marks[day] = { g, minute, day, seen: [...seen], at: at.map((x) => [...x]), peak: structuredClone(peak), idle };
    for (const h of hours) {
      const bought = g.counts.bought, start = ((day - 1) * 24 + h - hours[0]) * 3600, long = day === 1 && h === hours[0] ? 20 : minutes;
      g = advance(g, start * 1000);
      // Every visit looks in on the older teahouses first, then the newest.
      const newest = places.findLastIndex((_, h) => canTravel(g, h));
      for (let h = 0; h < newest; h++) g = spend(travel(g, h));
      g = travel(g, newest);
      for (let s = 0; s < long * 60; s += 5) {
        g = ring(advance(g, (start + s) * 1000, true));
        if (g.event) g = answer(g, g.event.spots[0].id);
        if (g.stamp >= g.nextWhale) g = land(g);
        if (s % 10 === 0) g = greet(g);
        if (s % 30 === 0) g = spend(g);
        while (open(g) > seen[g.house]) { at[g.house].push({ day, when: (start + s) / 86400, played: minute + s / 60 }); say(place(g).rooms[seen[g.house]++][0].padEnd(18) + " day " + day + ", " + Math.round(minute + s / 60) + " minutes played"); }
      }
      idle += g.counts.bought === bought;
      minute += long;
    }
    places.forEach((_, h) => [50, 100].forEach((l) => { const all = levelsIn(g, h); if (all.length && all.every((x) => x >= l) && (peak[h] ||= {})[l] == null) { peak[h][l] = day; say("  every floor of " + places[h].name + " at " + l + ": day " + day); } }));
    if (day % 10 === 0) say("  day " + day + ": " + g.done.length + " goals, " + g.known.length + " teas, " + friendships(g) + " hearts, levels " + places.map((_, h) => levelsIn(g, h).join(" ") || "-").join(" | ") + ", sides " + places.map((_, h) => (h === g.house ? g.sides : g.houses[h]?.sides || []).reduce((a, b) => a + b, 0)).join("/") + ", training " + g.trained.join(" ") + ", visits with no upgrade " + idle);
  }
  return { g, at, peak, idle, marks };
}
if (process.argv[1].endsWith("pacing.mjs")) {
  const { at, peak, idle } = play(90, undefined, undefined, console.log);
  // The earliest and latest day for each floor, from the third to the last.
  const limits = [
    [[0, 0.01], [0, 0.02], [0, 0.4], [0.2, 1.2], [1.4, 3.5], [3.5, 7], [7, 12], [11, 17]],
    [[11, 18], [11, 18], [11, 18], [12, 19], [14, 21], [17, 25], [22, 30], [27, 38]],
    [[27, 38], [27, 38], [27, 38], [28, 40], [31, 44], [36, 50], [42, 56], [48, 60]],
    [[48,65],[48,65],[48,65],[48,70],[49,72],[50,80],[52,85],[55,90]],
  ];
  places.forEach(({ name, rooms }, h) => {
    assert.equal(at[h].length, 8, "every floor of " + name + " opens");
    at[h].forEach(({ when }, i) => assert.ok(when >= limits[h][i][0] && when <= limits[h][i][1], rooms[i + 2][0] + " opens on day " + when.toFixed(1)));
  });
  assert.ok(peak[0][50] <= 32 && peak[1][50] <= 56, "every floor can reach level 50");
  // This player saves for the next floor, so some visits only collect.
  assert.ok(idle < 90 * 4 * 0.6, "most visits have something to buy: " + idle + " did not");
}
