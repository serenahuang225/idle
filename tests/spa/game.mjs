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
    for (let n = 0; n < 89 && !deal(g).ready; n++)
      g = advance(g, g.stamp + 1000);
  } else g = advance(g, g.stamp + 600000);
  assert.ok(deal(g).ready, deal(g).title);
  g = claim(g);
}
assert.equal(deal(g).tier, 2);
for (let n = 1; n < 8; n++) g = visit({ ...g, cash: 1e20, stars: 99 }, n);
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
const errors = [];
// Five stations, two of them staffed.
const five = restore({
  ...initial,
  cash: 42000,
  guide: false,
  levels: services.map((_, i) => [12, 6, 4, 8, 3][i] || 0),
  staff: [0, 1, -1, -1, -1],
  walkers: [
    { from: 0, to: 1, kind: 6, id: 777, hops: 1, wait: 0, left: 3 },
    { from: 3, to: 2, kind: 3, id: 778, hops: 1, wait: 0, left: 3 },
  ],
});
// Opens the game in a separate browser profile, so parts can run together.
async function start() {
  const context = await b.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const p = await context.newPage();
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message.slice(0, 200));
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 220));
  });
  p.setDefaultTimeout(15000);
  await p.goto("http://localhost:8082", { timeout: 60000 });
  const tap = (t) => p.getByText(t, { exact: true }).first().tap();
  // Buttons are found by accessible name, which also checks that they have one.
  const press = (name) => p.getByRole("button", { name }).first().tap();
  const map = p.frameLocator("iframe");
  const saved = (check, arg) =>
    p.waitForFunction(
      ([check, arg]) =>
        new Function("s", "arg", "return " + check)(
          JSON.parse(localStorage.snooze1),
          arg,
        ),
      [check, arg],
    );
  const snap = async (name) => {
    await p.waitForTimeout(1100);
    await p.screenshot({ path: "screenshots/spa/" + name + ".png" });
  };
  const ready = () => p.getByRole("toolbar").waitFor();
  await ready();
  // Leaving the page saves the game, so write test saves as the next one opens.
  await p.addInitScript(() => {
    const next = sessionStorage.next;
    if (!next || window !== top) return;
    delete sessionStorage.next;
    Object.assign(localStorage, JSON.parse(next));
  });
  async function open(entries) {
    await p.evaluate((x) => (sessionStorage.next = JSON.stringify(x)), entries);
    await p.reload();
  }
  async function load(x) {
    await open({ snooze1: JSON.stringify({ ...x, stamp: Date.now() }) });
    await ready();
  }
  return { p, context, tap, press, map, saved, snap, open, load, ready };
}
async function tourResorts() {
  const { p, context, tap, press, saved, snap, load } = await start();
  // The tour covers opened resorts plus the next one, so open them all first.
  await load({ ...restore({ ...initial, cash: 60 }), highest: 7 });
  await press("Travel");
  await snap("travel");
  await press("Look around");
  await snap("tour");
  for (let j = 1; j < 8; j++) {
    await press("Next resort");
    await snap("world-" + j);
  }
  await press("Next resort");
  for (let n of [1, 2, 5, 10, 20, 30, 40, 50]) {
    await press("Preview level " + n);
    await p.waitForTimeout(320);
  }
  await tap("Next →");
  await snap("tour-close");
  await tap("Back to my spa");
  await saved("s.levels.filter(Boolean).length === 1");
  await context.close();
}
async function firstSteps() {
  const { p, context, press, map, saved, snap } = await start();
  await snap("preview");
  assert.equal(await p.title(), "Bubble Bungalow");
  // The map fills the screen.
  assert.deepEqual(await p.locator("iframe").boundingBox(), {
    x: 0,
    y: 0,
    width: 390,
    height: 844,
  });
  // Tapping a station opens its card, and Soothe earns enough for a sauna.
  await p.waitForTimeout(1200);
  await p.touchscreen.tap(60, 400);
  await p.getByRole("region", { name: "🍊 Citrus Springs" }).waitFor();
  for (let j = 0; j < 10; j++) await press(/^Soothe/);
  // Then tapping bare ground closes it.
  await p.touchscreen.tap(330, 200);
  await p.getByRole("region").waitFor({ state: "detached" });
  await press("Recenter map");
  await saved("s.cash >= 120");
  await map.getByRole("button", { name: /^Build Cedar Sauna/ }).tap();
  await p.getByRole("toolbar").waitFor({ state: "detached" });
  await map.getByText(/^Build Cedar Sauna/).tap();
  await p.getByRole("region", { name: "🪵 Cedar Sauna" }).waitFor();
  await saved("s.levels[1] === 1 && s.selected === 1");
  await press("Add crew");
  await press(/^Pip, level/);
  await press("Move Pip to Cedar Sauna");
  await saved("s.staff[0] === 1");
  await press("Close Crew");
  await snap("sauna");
  await context.close();
}
async function playOnMap() {
  const { p, context, tap, press, map, saved, snap, load, ready } =
    await start();
  await load(five);
  await snap("overview");
  // Hire a helper by dragging them onto the map.
  const touch = await context.newCDPSession(p);
  const send = (type, ...touchPoints) =>
    touch.send("Input.dispatchTouchEvent", { type, touchPoints });
  async function drag(name, x, y, shot) {
    const box = await p.getByRole("button", { name }).boundingBox(),
      from = { x: box.x + box.width / 2, y: box.y + 30 };
    await send("touchStart", from);
    for (let k = 1; k <= 12; k++) {
      await send("touchMove", {
        x: from.x + ((x - from.x) * k) / 12,
        y: from.y + ((y - from.y) * k) / 12,
      });
      await p.waitForTimeout(50);
    }
    if (shot) await snap(shot);
    await send("touchEnd");
  }
  await press("Crew");
  await drag(/^Basil, hire for/, 144, 551, "drag");
  await saved("s.staff[2] === 2");
  // Let go over open ground and nothing changes.
  await drag(/^Mochi, level/, 340, 180);
  await p.waitForTimeout(300);
  await saved("s.staff[1] === 1 && s.staff[2] === 2");
  // Tap a helper, then a station, to do the same without dragging.
  await press("Close Crew");
  await press("Crew");
  await press(/^Mochi, level/);
  await p.waitForTimeout(900);
  await snap("crew");
  await press("Close Crew");
  // Upgrade and rearrange from the card.
  await press("Build");
  await press(/^Glacier Plunge, /);
  await press(/^Upgrade 1 for/);
  await saved("s.levels[3] === 9");
  await snap("close");
  await press(/^Looks/);
  await press("Close Glacier Plunge looks");
  await press("Build");
  await press(/^Glacier Plunge, /);
  await press("Move");
  await map.getByText("Move here").waitFor();
  await map.getByText("Cancel").tap();
  await ready();
  // Decorations are placed by touch.
  await press("Decorate");
  await press(/^Lantern/);
  await map.getByText("Tap land to place").waitFor();
  await p.waitForTimeout(700);
  for (const [x, y] of [
    [330, 250],
    [60, 660],
    [330, 680],
    [200, 200],
  ]) {
    await p.touchscreen.tap(x, y);
    await p.waitForTimeout(200);
    if (await map.getByText("Place Lantern").isVisible()) break;
  }
  await map.getByText("Place Lantern").tap();
  await saved("s.decor.length === 1");
  // Turning the map offers a way back.
  await p.keyboard.down("Shift");
  await p.mouse.move(300, 250);
  await p.mouse.down();
  await p.mouse.move(180, 250, { steps: 6 });
  await p.mouse.up();
  await p.keyboard.up("Shift");
  await snap("rotated");
  await press("Recenter map");
  await press(/^Package/);
  await press("Close Warm welcome");
  await press("Supplies");
  await press(/^Expand Clean towels/);
  await saved("s.capacity[0] === 2");
  await press(/^Bamboo Retreat/);
  await tap("Settings");
  await tap("Done");
  await context.close();
}
async function savesAndLists() {
  const { p, context, tap, press, saved, open, load } = await start();
  await load(five);
  // A damaged save falls back to the backup instead of a new game.
  await open({
    "snooze1-backup": await p.evaluate(() => localStorage.snooze1),
    snooze1: '{"cash":5,"levels":[1,',
  });
  await p.getByText("Save restored from backup").waitFor();
  await saved("s.levels.filter(Boolean).length === 5");
  assert.ok(await p.evaluate(() => localStorage["snooze1-damaged"]));
  // Time away is summarised once, and buying in bulk works from the list.
  await open({
    snooze1: JSON.stringify({
      ...(await p.evaluate(() => JSON.parse(localStorage.snooze1))),
      cash: 1e6,
      stamp: Date.now() - 3 * 3600e3,
    }),
  });
  await p.getByText("You were away for 3h 0m").waitFor();
  await tap("Back to the spa");
  await press("Build");
  await press("Buy 10");
  const before = await p.evaluate(() => JSON.parse(localStorage.snooze1).levels);
  await press(/^Upgrade Citrus Springs/);
  await p.waitForFunction(
    (n) => JSON.parse(localStorage.snooze1).levels[0] === n + 10,
    before[0],
  );
  // Coming back from the background shows the summary without a restart.
  const show = (state, later) =>
    p.evaluate(
      ([state, later]) => {
        const now = Date.now;
        if (later) Date.now = () => now() + later;
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          get: () => state,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      },
      [state, later],
    );
  await show("hidden", 0);
  await show("visible", 7200e3);
  await p.getByText("You were away for 2h 0m").waitFor();
  await tap("Back to the spa");
  // Stations and decorations can be arranged without the map.
  await press("Close Build");
  await press("Recenter map");
  await press("Decorate");
  await tap("Use a list");
  await p.getByRole("button", { name: /^Move .* left$/ }).tap();
  await p.getByRole("button", { name: /^Add Lantern/ }).tap();
  await p.waitForFunction(() => {
    const s = JSON.parse(localStorage.snooze1);
    return Object.keys(s.positions).length > 0 && s.decor[0]?.kind === 2;
  });
  await p.getByRole("button", { name: "Remove Lantern" }).tap();
  await saved("!s.decor.length");
  const unnamed = await p.evaluate(() =>
    [...document.querySelectorAll("button,[role=button],[role=tab]")].filter(
      (e) => !/[\w]/.test(e.getAttribute("aria-label") || e.textContent),
    ).length,
  );
  assert.equal(unnamed, 0);
  await context.close();
}
async function surprises() {
  const { p, context, tap, press, saved, snap, load } = await start();
  const later = five.tick + 1e6,
    calm = { nextVisitor: later, nextEvent: later };
  // Tapping the station a guest asked for makes them happy.
  await load({ ...five, ...calm, visitor: { kind: 2, at: 0, want: 3, until: later } });
  await p.getByText("Pipkin wants Glacier Plunge").waitFor();
  await snap("visitor");
  const banner = await p.getByRole("button", { name: "Take there" }).boundingBox();
  assert.ok(banner.x + banner.width < 380);
  await press("Take there");
  await p.getByText("You met Pipkin!").waitFor();
  await snap("friend");
  await press(/^Thanks, Pipkin/);
  await saved("s.hearts[2] === 3 && !s.visitor");
  await press(/^Bamboo Retreat/);
  await p.getByRole("img", { name: "Photo of Pipkin" }).waitFor();
  await snap("album");
  await press("Close 🎋 Bamboo Retreat");
  // The other package can be chosen, finished and claimed.
  await press(/^Package/);
  await press("Switch to Fresh paint");
  await saved("s.choice === 1");
  await snap("package");
  await press(/^Close/);
  await press("Build");
  await press("Buy 10");
  await press(/^Upgrade 10? ?Citrus Springs|^Upgrade Citrus Springs/);
  await press("Close Build");
  await press("Claim reward for Fresh paint");
  await p.waitForTimeout(450);
  await p.screenshot({ path: "screenshots/spa/star.png" });
  await saved("s.stars === 1 && s.choice === 0 && s.hearts[0] === 3");
  await press(/^Thanks, Coco/);
  // The first star brings the first present.
  await press("Open");
  await press("Thank you!");
  await saved("s.daily > 0 && s.hearts.reduce((a, b) => a + b) === 9");
  // An event is cleared from its banner, or by touching the map.
  const spots = [{ x: -12, z: 14 }, { x: 14, z: -20 }];
  await load({
    ...five,
    ...calm,
    place: 2,
    highest: 2,
    stars: 1,
    cash: 1e9,
    hired: [true, true, true, false, false],
    event: { spots, total: 5, until: later },
  });
  await snap("event");
  await p.frameLocator("iframe").getByRole("button", { name: "Clear the snow" }).first().tap();
  await saved("s.event.spots.length === 1");
  await press(/^Clear the snow/);
  await saved("!s.event && s.buff.kind === 'speed'");
  // Crew who came along are waiting to be placed, for free.
  await press(/^Crew/);
  await press("Basil, level 1, waiting");
  await snap("crew-card");
  await press(/^Close/);
  await press("Decorate");
  await snap("decorate");
  await press("Close Decorate");
  await press("Travel");
  await press("Tropical Island");
  await press("Visit");
  await p.waitForTimeout(900);
  await p.screenshot({ path: "screenshots/spa/arrival.png" });
  await saved("s.place === 1");
  await context.close();
}
async function screenSizes() {
  const { p, context, press, snap, load } = await start();
  await load({ ...full, levels: full.levels.map(() => 50) });
  await p.setViewportSize({ width: 1240, height: 860 });
  await snap("grand");
  await p.setViewportSize({ width: 320, height: 568 });
  await snap("small");
  await press("Build");
  await press(/^Citrus Springs, /);
  await snap("small-card");
  // Nothing on the smallest screen runs past its edge.
  const cut = await p.evaluate(() =>
    [...document.querySelectorAll("[role=region] [role=button]")]
      .filter((e) => e.getBoundingClientRect().right > innerWidth - 10)
      .map((e) => e.textContent),
  );
  assert.deepEqual(cut, []);
  await context.close();
}
try {
  await Promise.all([
    tourResorts(),
    firstSteps(),
    playOnMap(),
    savesAndLists(),
    surprises(),
    screenSizes(),
  ]);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
