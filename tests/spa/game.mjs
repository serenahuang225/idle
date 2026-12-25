import { chromium } from "playwright";
import assert from "node:assert/strict";
import { clearings, trails } from "../../spa/trails.mjs";
for (let p = 0; p < 8; p++) {
  const sites = clearings(p);
  for (let i = 1; i <= 19; i++) {
    const map = trails(p, sites.slice(0, i));
    assert.equal(map.routes.size, i * (i - 1));
    if(!p)assert.ok(map.crossings.length);
  }
  assert.equal(
    trails(
      p,
      sites.map((s, i) => (i % 2 ? null : s)),
    ).routes.size,
    90,
  );
}
import game from "../../spa/game.js";
const {
  advance,
  initial,
  buy,
  claim,
  deal,
  restore,
  visit,
  assign,
  startRace,
  services,
} = game;
let g = restore({ ...initial, cash: 1e10 });
g = buy(g, 1);
g = advance(g, g.stamp + 4000);
assert.equal(g.walkers[0].from, 0);
const id = g.walkers[0].id;
assert.ok(g.walkers[0].duration>4);for(let j=0;j<80&&g.active[1].id!==id;j++)g=advance(g,g.stamp+1000);
assert.equal(g.active[1].id, id);
for (let j = 2; j < services.length; j++) g = buy(g, j);
for (let i = 1; i < 5; i++) g = assign(g, i, i);
const rich = {
  ...g,
  levels: g.levels.map((_, i) => [10, 5, 3, 2, 4, 20][i % 6]),
};
for (let j = 0; j < 13; j++) {
  if (deal(g).limit) {
    g = startRace(g);
    for (let k of deal(g).ids)
      for (let n = 0; n < 30; n++)
        g = advance({ ...g, selected: k }, g.stamp, true);
  } else g = advance(g, g.stamp + 600000);
  assert.ok(deal(g).ready, deal(g).title);
  g = claim(g);
}
assert.equal(deal(g).tier, 2);
for (let n = 1; n < 8; n++) g = visit(g, n);
assert.equal(g.place, 7);
assert.ok(advance(g, g.stamp + 180000).seen.includes(8));
assert.equal(restore({ levels: [1, 1, 0, 0, 0, 0], helper: 1 }).staff[0], 1);
assert.equal(
  restore({ levels: [1, 1, 0, 0, 0, 0], helper: 1 }).levels.length,
  19,
);
assert.equal(visit(g, 0).round, 13);
console.time("8h");
const full = advance(rich, rich.stamp + 30000000);
console.timeEnd("8h");
assert.equal(full.seen.length, 8);
assert.equal(full.tick - rich.tick, 28800);
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  let errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message.slice(0, 200));
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 220));
  });
  p.setDefaultTimeout(12000);
  await p.goto("http://localhost:8082", { timeout: 60000 });
  const tap = (t) => p.getByText(t, { exact: true }).first().tap();
  const snap = async (name) => {
    await p.waitForTimeout(1100);
    await p.screenshot({ path: "screenshots/spa/" + name + ".png" });
  };
  await p.getByText("Stations", { exact: true }).waitFor();
  await snap("preview");
  console.log("Page title", await p.title());
  await p.getByText("Bubble Bungalow", { exact: true }).waitFor();
  await tap("Tour");
  await snap("tour");
  for (let j = 1; j < 8; j++) {
    await tap("›");
    await snap("world-" + j);
  }
  await tap("›");
  for (let n of [1, 2, 5, 10, 20, 30, 40, 50]) {
    await tap(String(n));
    await p.waitForTimeout(320);
  }
  await tap("Next →");
  await snap("tour-close");
  await tap("Back to my spa");
  assert.equal(
    await p.evaluate(
      () => JSON.parse(localStorage.snooze1).levels.filter(Boolean).length,
    ),
    1,
  );
  for (let j = 0; j < 10; j++) await tap("Soothe +2s");
  await tap("🔑 120");
 await p.frameLocator("iframe").getByText(/^Build /).tap();
  await tap("Staff");
  await tap("Assign");
  await snap("sauna");
  async function load(x) {
    await p.evaluate(
      (s) =>
        (localStorage.snooze1 = JSON.stringify({ ...s, stamp: Date.now() })),
      x,
    );
    await p.reload();
    await p.getByText("Stations", { exact: true }).waitFor();
  }
  await load({
    ...rich,
    levels: rich.levels.map((l, i) => (i < 6 ? l : 0)),
    selected: 0,
    walkers: [
      { from: 0, to: 1, kind: 6, id: 777, hops: 1, wait: 0, left: 3 },
      { from: 3, to: 2, kind: 3, id: 778, hops: 1, wait: 0, left: 3 },
    ],
  });
  await tap("Expand");
  await snap("overview");
  const rect = await p.locator("iframe").boundingBox();
  await p.touchscreen.tap(
    rect.x + rect.width * 0.63,
    rect.y + rect.height * 0.52,
  );
  await p.waitForTimeout(750);
  assert.notEqual(
    await p.evaluate(() => JSON.parse(localStorage.snooze1).selected),
    0,
  );
  const map = p.frameLocator("iframe");
  await map.getByText(/^↑/).tap();
  await p.waitForFunction(
    () => JSON.parse(localStorage.snooze1).levels[1] === 6,
  );
  await map.getByText("Soothe +2s").tap();
  await tap("↻");
  await snap("rotated");
  await tap("All");
  await p.waitForTimeout(850);
  await map.getByText("＋", { exact: true }).tap();
  await map.getByText(/^Build /).tap();
  await p.waitForFunction(
    () => JSON.parse(localStorage.snooze1).levels[6] === 1,
  );
  await tap("＋");
  await tap("−");
  await tap("All");
  await tap("Restore");
  await tap("Citrus Springs");
  await snap("close");
  await tap("All");
  await p
    .getByText(/^Spa( •)?$/)
    .first()
    .tap();
  await tap("Guests");
  await tap("Resorts");
  await tap("Décor");
  await load({ ...full, levels: full.levels.map(() => 50) });
  await p.setViewportSize({ width: 1240, height: 860 });
  await tap("Expand");
  await snap("grand");
  await p.setViewportSize({ width: 320, height: 568 });
  await tap("Restore");
  await tap("All");
  await snap("small");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
