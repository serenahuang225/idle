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
import codes from "../../spa/codes.js";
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
g = advance({ ...g, nextAsk: 1e6, asks: [] }, g.stamp + 4000);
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
  pages: 1,
  levels: services.map((_, i) => [12, 6, 4, 8, 3][i] || 0),
  staff: [0, 1, -1, -1, -1],
  walkers: [
    { from: 0, to: 1, kind: 6, id: 777, hops: 1, wait: 0, left: 3 },
    { from: 3, to: 2, kind: 3, id: 778, hops: 1, wait: 0, left: 3 },
  ],
});
// Opens the game in a separate browser profile, so parts can run together.
async function start(told = true) {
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
  // The map is lit by the clock, so pictures are always taken at midday.
  await p.addInitScript(() => (Date.prototype.getHours = () => 13));
  await p.goto("http://localhost:8082", { timeout: 60000 });
  const tap = (t) => p.getByText(t, { exact: true }).first().tap();
  // Buttons are found by accessible name, which also checks that they have one.
  const press = (name) => p.getByRole("button", { name }).or(p.getByRole("tab", { name })).first().tap();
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
  if (told) {
    await press("Next");
    await press("Next");
    await press("Meet your first guest");
  }
  if (told) await ready();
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
  await load({ ...restore({ ...initial, cash: 60 }), highest: 7, pages: 32 });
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
  const { p, context, press, map, saved, snap, ready } = await start(false);
  // Who's who comes first, then straight to the first guest.
  await p.getByText("Nana Plum is missing").waitFor();
  await snap("opening");
  await press("Next");
  await press("Next");
  await press("Meet your first guest");
  await ready();
  // The four buttons are there from the start, and say when they open.
  assert.deepEqual(
    await p.getByRole("toolbar").getByRole("button").allInnerTexts(),
    ["Build", "Games", "Story", "Travel"],
  );
  await press(/^Travel/);
  await p.getByText("Travel opens at 4 stars").waitFor();
  await snap("preview");
  assert.equal(await p.title(), "Bubble Bungalow");
  // The map fills the screen.
  assert.deepEqual(await p.locator("iframe").boundingBox(), {
    x: 0,
    y: 0,
    width: 390,
    height: 844,
  });
  // Press and hold on the station to pour water, and let go when it's full.
  const touch = await context.newCDPSession(p);
  const ask = map.getByText("Hold to pour warm water");
  await ask.waitFor();
  await p.waitForTimeout(1200);
  const box = await ask.boundingBox();
  const at = { x: box.x + box.width / 2, y: box.y + box.height + 45 };
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
  await p.waitForTimeout(900);
  await snap("care");
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await saved("s.cared === 1 && s.cash > 60");
  // The button does the same for anyone who can't use the map.
  await saved("s.asks.length === 1");
  await press("Care for your first guest");
  // Now the story begins.
  await p.getByText("Chapter 1").waitFor();
  await snap("chapter");
  await press("Begin");
  await p.waitForTimeout(400);
  await snap("scene");
  for (let k = 0; k < 3; k++) await press("Next");
  await press("Done");
  await saved("s.pages === 1");
  await ready();
  await press(/^Build(,|$)/);
  await press(/^Citrus Springs, /);
  await p.getByRole("region", { name: "Citrus Springs" }).waitFor();
  // Tapping bare ground closes the card.
  await p.touchscreen.tap(330, 180);
  await p.getByRole("region").waitFor({ state: "detached" });
  await press("Recenter map");
  await saved("s.cash >= 160");
  // The next step is always spelled out.
  await p.getByText("Build Cedar Sauna", { exact: true }).waitFor();
  await map.getByRole("button", { name: /^Build Cedar Sauna/ }).tap();
  await p.getByRole("toolbar").waitFor({ state: "detached" });
  await map.getByText(/^Build Cedar Sauna/).tap();
  await p.getByRole("region", { name: "Cedar Sauna" }).waitFor();
  await saved("s.levels[1] === 1 && s.selected === 1");
  await press("Add crew");
  await press(/^Pip, level/);
  await press("Move Pip to Cedar Sauna");
  await saved("s.staff[0] === 1");
  await press("Close Build");
  await snap("sauna");
  await context.close();
}
async function playOnMap() {
  const { p, context, tap, press, map, saved, snap, load, ready } =
    await start();
  await load({ ...five, stars: 2, pages: 2 });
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
  await press(/^Build(,|$)/);
  await press("Helpers");
  await drag(/^Basil, hire for/, 205, 485, "drag");
  await saved("s.staff[2] === 2");
  // Let go over open ground and nothing changes.
  await drag(/^Mochi, level/, 340, 180);
  await p.waitForTimeout(300);
  await saved("s.staff[1] === 1 && s.staff[2] === 2");
  await press("Close Build");
  async function carry(x, y, shot) {
    const from = { x: 205, y: 485 };
    await send("touchStart", from);
    await p.waitForTimeout(700);
    for (let k = 1; k <= 10; k++) {
      await send("touchMove", { x: from.x + ((x - from.x) * k) / 10, y: from.y + ((y - from.y) * k) / 10 });
      await p.waitForTimeout(30);
    }
    await p.waitForTimeout(200);
    if (shot) await snap(shot);
    await send("touchEnd");
    await p.waitForTimeout(1600);
  }
  const placed = () => p.evaluate(() => JSON.parse(localStorage.snooze1).positions);
  // Pressing and holding is for guests. It never moves a station.
  await carry(207, 486);
  await carry(120, 640);
  assert.deepEqual(await placed(), {});
  // Stations are dragged in Move mode.
  await press(/^Build(,|$)/);
  await press("Move");
  await p.getByText("Drag one to a new spot").waitFor();
  await p.waitForTimeout(1200);
  for (const [x, y] of [[200, 660], [120, 640], [60, 620], [330, 660]]) {
    await carry(x, y, "move");
    if (Object.keys(await placed()).length) break;
  }
  assert.deepEqual(Object.keys(await placed()), ["2"]);
  await press("Done moving");
  await ready();
  // Tap a helper, then a station, to do the same without dragging.
  await press(/^Build(,|$)/);
  await press("Helpers");
  await press(/^Mochi, level/);
  await p.waitForTimeout(900);
  await snap("crew");
  await press("Close Build");
  // Upgrade and rearrange from the card.
  await press(/^Build(,|$)/);
  await press(/^Glacier Plunge, /);
  await press(/^Upgrade 1 for/);
  await saved("s.levels[3] === 9");
  await snap("close");
  await press(/^Looks/);
  await press("Close Glacier Plunge looks");
  // Decorations are placed by touch.
  await press(/^Build(,|$)/);
  await press("Decor");
  await press(/^Lantern/);
  await map.getByText("Tap land to place").waitFor();
  await p.waitForTimeout(700);
  for (const [x, y] of [
    [330, 250],
    [60, 660],
    [330, 680],
    [200, 200],
    [60, 250],
    [120, 300],
    [340, 600],
    [250, 700],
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
  await press(/Your goal/);
  await press("Close Goal: Warm welcome");
  await press("Menu");
  await press("Settings");
  await tap("Done");
  await press("Menu");
  await press("Open photo mode");
  await p.getByText("Share photo").waitFor();
  await snap("photo");
  await press("Close photo mode");
  await ready();
  await context.close();
}
async function savesAndLists() {
  const { p, context, tap, press, saved, open, load } = await start();
  await load({ ...five, stars: 2, pages: 2 });
  // A damaged save falls back to the backup instead of a new game.
  await open({
    "snooze1-backup": await p.evaluate(() => localStorage.snooze1),
    snooze1: '{"cash":5,"levels":[1,',
  });
  await p.getByText("Save restored from backup").waitFor();
  await saved("s.levels.filter(Boolean).length === 5");
  assert.ok(await p.evaluate(() => localStorage["snooze1-damaged"]));
  // Time away is summarised once, and stations are upgraded from the list.
  await open({
    snooze1: JSON.stringify({
      ...(await p.evaluate(() => JSON.parse(localStorage.snooze1))),
      cash: 1e6,
      stamp: Date.now() - 3 * 3600e3,
    }),
  });
  await p.getByText(/looked after things for 3h 0m/).waitFor();
  await tap("Back to the spa");
  await press(/^Build(,|$)/);
  const before = await p.evaluate(() => JSON.parse(localStorage.snooze1).levels);
  await press(/^Upgrade Citrus Springs/);
  await saved("s.levels[0] === arg", before[0] + 1);
  // The card can buy as many levels as there are coins for.
  await press(/^Citrus Springs, /);
  await press(/^Upgrade \d+ times/);
  await saved("s.levels[0] > arg", before[0] + 5);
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
  await p.getByText(/looked after things for 2h 0m/).waitFor();
  await tap("Back to the spa");
  // Stations and decorations can be arranged without the map.
  await press(/^Build(,|$)/);
  await press("Move");
  await tap("Use buttons");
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
  await p.getByText("You met Pipkin").waitFor();
  await snap("friend");
  await saved("s.hearts[2] === 3 && !s.visitor");
  await press(/^Story/);
  await p.getByRole("tab", { name: /^Guests/ }).tap();
  await p.getByRole("img", { name: "Photo of Pipkin" }).waitFor();
  await snap("album");
  // A new friend has a story, and hearing it counts.
  await press("Listen to Pipkin");
  await press("Skip");
  await saved("s.tales[2] === 1");
  // The other package can be chosen, finished and claimed.
  await press(/Your goal/);
  await press("Switch to Fresh paint");
  await saved("s.choice === 1");
  await snap("package");
  await press(/^Close/);
  await press(/^Build(,|$)/);
  for (let k = 0; k < 5; k++) {
    await press(/^Upgrade Citrus Springs/);
    await p.waitForTimeout(250);
  }
  await press("Close Build");
  await press("Claim reward for Fresh paint");
  await p.waitForTimeout(450);
  await p.screenshot({ path: "screenshots/spa/star.png" });
  await saved("s.stars === 1 && s.choice === 0 && s.hearts[0] === 3");
  // The first star brings the first present.
  await press(/^Open/);
  await saved("s.daily > 0 && s.hearts.reduce((a, b) => a + b) === 9");
  // An event is cleared from its banner, or by touching the map.
  const spots = [{ x: -12, z: 14 }, { x: 14, z: -20 }];
  await load({
    ...five,
    ...calm,
    place: 2,
    highest: 2,
    pages: 9,
    stars: 1,
    cash: 1e9,
    hired: [true, true, true, false, false],
    event: { spots, total: 5, until: later },
  });
  await snap("event");
  await p.frameLocator("iframe").getByRole("button", { name: "Clear the snow" }).first().tap({ force: true });
  await saved("s.event.spots.length === 1");
  await press(/^Clear the snow/);
  await saved("!s.event && s.buff.kind === 'speed'");
  // Crew who came along are waiting to be placed, for free.
  await press(/^Build(,|$)/);
  await press("Helpers");
  await press("Basil, level 1, waiting");
  await snap("crew-card");
  await press("Decor");
  await snap("decorate");
  await press("Close Build");
  await press("Travel");
  await press("Tropical Island");
  await press("Visit");
  await saved("s.place === 1");
  await p.waitForTimeout(900);
  await p.screenshot({ path: "screenshots/spa/arrival.png" });
  await context.close();
}
// Games, the bungalow, and showing a friend.
async function games() {
  const { p, context, tap, press, saved, snap, load } = await start();
  const later = five.tick + 1e6;
  await load({ ...five, pages: 3, stars: 4, cash: 1e6, nextVisitor: later, nextEvent: later, nextAsk: later, levels: services.map((_, i) => (i < 8 ? 10 : 0)) });
  const list = async () => {
    await press("Games");
  };
  await list();
  await press("Play Tea blending");
  await press("Mint");
  await press("Honey");
  await snap("tea");
  await press("Pour the tea");
  await saved("s.teas.some(Boolean) && s.plays === 1");
  await press("Done");
  // Puzzles are ordinary screens. The first tower takes fifteen moves.
  await list();
  await press("Play Towel tower");
  async function stack(n, from, to, spare) {
    if (!n) return;
    await stack(n - 1, from, spare, to);
    await press(new RegExp("^Shelf " + from));
    await press(new RegExp("^Shelf " + to));
    await stack(n - 1, spare, to, from);
  }
  await stack(3, 1, 2, 3);
  await snap("game-tower");
  await press(/^Shelf 1/);
  await press(/^Shelf 3/);
  await stack(3, 2, 3, 1);
  await p.getByText("Perfect!").waitFor();
  await saved("s.skills.towels === 1");
  await press("Done");
  await list();
  await press("Play Tea tins");
  await press("Hint");
  await snap("game-tins");
  await press("Close Tea tins");
  await list();
  await press("Play Frozen pipes");
  await press("Fix one for me");
  await snap("game-pipes");
  await press("Close Frozen pipes");
  for (const name of ["The perfect bath", "Sauna stones", "Sore shoulders", "The secret garden", "The quiet pond"]) {
    await list();
    await press("Play " + name);
    await snap("game-" + name.split(" ").at(-1).toLowerCase());
    await press("Let Pip do it");
    await press("Done");
  }
  await saved("s.plays === 7");
  // A station offers its own game.
  await press(/^Build(,|$)/);
  await press(/^Citrus Springs, /);
  await press("Play The perfect bath");
  await press("Close The perfect bath");
  await press(/^Story/);
  await snap("story");
  await press("Visit your bungalow");
  await snap("bungalow");
  await p.getByRole("tab", { name: "Rug" }).or(p.getByRole("button", { name: "Rug" })).first().tap();
  await press("Close Your bungalow");
  // A postcard opens someone else's spa without touching this one.
  await press("Menu");
  await press("Settings");
  await press("Share and back up");
  await p.getByLabel("Paste a code").fill(codes.postcard({ ...five, place: 3 }));
  await press("Visit their Kyoto Gardens");
  await p.getByText("Visiting Kyoto Gardens").waitFor();
  await snap("visiting");
  await tap("Back to my spa");
  await saved("s.place === 0");
  await context.close();
}
async function screenSizes() {
  const { p, context, press, snap, load } = await start();
  await load({ ...full, pages: 32, levels: full.levels.map(() => 50) });
  await p.setViewportSize({ width: 1240, height: 860 });
  await snap("grand");
  await p.setViewportSize({ width: 320, height: 568 });
  await snap("small");
  await press(/^Build(,|$)/);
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
// Name parts to run only those: node tests/spa/game.mjs games surprises
const parts = { tourResorts, firstSteps, playOnMap, savesAndLists, surprises, games, screenSizes };
const chosen = process.argv.slice(2);
const failed = [];
await Promise.all(
  Object.entries(parts).map(([name, run]) =>
    chosen.length && !chosen.includes(name)
      ? null
      : run().catch((e) => failed.push(name + ": " + e.stack)),
  ),
);
await b.close();
assert.equal(failed.length, 0, failed.join("\n\n"));
assert.deepEqual(errors, []);
