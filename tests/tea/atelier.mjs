import { chromium } from "playwright";
import assert from "node:assert/strict";
import game from "../../tea/game.js";
import tips from "../../tea/tips.js";
const HOME = process.env.TEA || "http://localhost:8083";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message.slice(0, 175));
  });
  p.on("console", (m) => {
    if (m.type() === "error" && !/WebSocket/.test(m.text())) {
      errors.push(m.text());
      console.log(m.text().slice(0, 260));
    }
  });
  const g = game.restore({
    ...game.initial,
    house: 3,
    houses: [0, 1, 2].map(() => ({ levels: Array(10).fill(50) })),
    levels: Array(10).fill(50),
    cash: 1e20,
    helpers: [31],
    known: [0, 1, 2],
    hearts: Array(40).fill(1e6),
    favors: Array(40).fill(1),
    shown: [0, 3],
    tea: 0,
    sound: false,
    music: false,
    nextEvent: 500,
    nextVip: 500,
    tips: tips.tips.map((t) => t.id),
  });
  await p.addInitScript((g) => {
    if (!localStorage.steep1) localStorage.steep1 = JSON.stringify({ ...g, stamp: Date.now() });
  }, g);
  p.setDefaultTimeout(14500);
  await p.goto(HOME, { timeout: 60000 });
  const press = (name) => p.getByRole("button", { name, exact: true }).first().tap();
  const snap = async (name) => {
    await p.waitForTimeout(1550);
    await p.screenshot({ path: "screenshots/tea/" + name + ".png" });
  };
  await p.frameLocator("iframe").locator("canvas").waitFor();
  await p.frames()[1].waitForFunction("window.settled", null, { timeout: 30000 });
  await press("See the whole tower");
  await snap("spirit");
  await press("Floors");
  await press("Decorate");
  // Every object shows its picture and its name.
  for (const card of await p.getByRole("button", { name: /^Add (?!an object)/ }).all()) {
    assert.ok((await card.innerText()).length > 2);
    assert.ok(await card.locator("img").count());
  }
  assert.ok(await p.getByRole("button", { name: "Add Half a bench", exact: true }).locator("img").count(), "keepsakes show what they are");
  await press("Add Star lilies");
  await snap("placing");
  const frame = p.frames()[1];
  const marker = async () => {
    await p.waitForTimeout(700);
    await frame.waitForFunction(() => window.tower.pins("selection").length > 0);
    return frame.evaluate(() => window.tower.pins("selection")[0]);
  };
  const [x, y] = await marker();
  const mobile = await p.context().newCDPSession(p);
  const touch = (type, touchPoints) => mobile.send("Input.dispatchTouchEvent", { type, touchPoints });
  await touch("touchStart", [{ x, y: y + 22 }]);
  for (let i = 1; i <= 10; i++) await touch("touchMove", [{ x: x + i * 6, y: y + 22 - i * 7 }]);
  await touch("touchEnd", []);
  await press("Turn");
  await press("Move back");
  // Tapping the floor sends the chosen piece there.
  const before = await marker();
  await p.touchscreen.tap(before[0] - 90, before[1] + 40);
  const after = await marker();
  assert.ok(after[0] < before[0] - 25, "a tap moves the piece: " + before + " to " + after);
  await press("Add an object");
  await press("Add Cloud cushion");
  // Dropped on another piece, the two trade places.
  const cushion = await marker();
  await press("Choose the Star lilies");
  const lilies = await marker();
  await touch("touchStart", [{ x: lilies[0], y: lilies[1] + 22 }]);
  for (let i = 1; i <= 10; i++) await touch("touchMove", [{ x: lilies[0] + ((cushion[0] - lilies[0]) * i) / 10, y: lilies[1] + 22 + ((cushion[1] - lilies[1]) * i) / 10 }]);
  await frame.waitForFunction(() => window.tower.pins("swap").length === 1);
  await snap("trading");
  await touch("touchEnd", []);
  const traded = await marker();
  assert.ok(Math.abs(traded[0] - cushion[0]) < 30, "the lilies took the cushion's place: " + cushion + " and " + traded);
  await press("Choose the Cloud cushion");
  assert.ok(Math.abs((await marker())[0] - lilies[0]) < 30, "the cushion took the lilies' place");
  // Swapping changes the object and keeps its place.
  await press("Swap the Cloud cushion");
  await press("Swap for Eclipse gate");
  await press("Add an object");
  await press("Add Cloud cushion");
  await press("Put away the Cloud cushion");
  for (const tab of ["Wall", "Floor", "Eaves", "Lights"]) {
    await p.getByRole("tab", { name: tab, exact: true }).tap();
    const sample = p.getByRole("button", {name:"Aurora",exact:true});
    assert.equal(await sample.innerText(), "Aurora");
    await sample.locator("img").first().waitFor({state:"attached"});
    await p.waitForFunction(()=>[...document.images].some(img=>img.src.includes("samples-3")&&img.naturalWidth===1024));
    if(tab==="Wall")await snap("wall-samples");
  }
  await press("Aurora");
  await snap("decorating");
  await press("Save");
  await p.waitForFunction(() => JSON.parse(localStorage.steep1).life.homes[3].rooms[1].lights === 3);
  await p.reload({ timeout: 60000 });
  await press("Local activities");
  await press("Feed the koi");
  await press("Close Shooting stars");
  await press("Tea");
  await p.getByRole("tab", { name: "Brew" }).tap();
  await p.getByLabel("Name your blend").fill("Twilight");
  await press("Brew and pour");
  await p.waitForFunction(() => JSON.parse(localStorage.steep1).life.homes[3].name === "Twilight");
  await press("Close Tea");
  await press("Helpers");
  await press(/^Visit /);
  await press("Sea glass");
  await p.waitForFunction(() => JSON.parse(localStorage.steep1).life.outfits[0] === 2);
  const r = await p.evaluate(() => JSON.parse(localStorage.steep1).life.homes[3]);
  assert.deepEqual(r.rooms[1].items.filter(Boolean), [2, 100]);
  const pose = r.rooms[1].poses[0];
  assert.equal(pose.angle, 45);
  assert.ok(pose.y <= 0.01 && !("push" in pose), JSON.stringify(pose));
  assert.equal(r.step, 1);
  // Every teahouse's activities open.
  for (const [house, title] of [[0, "Lantern fair"], [1, "Hearth night"], [2, "Harbor market"]]) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true }), q = await c.newPage();
    q.on("pageerror", (e) => errors.push(e.message));
    const save = game.restore({ ...g, house, houses: [0, 1, 2, 3].map((h) => (h === house ? null : { levels: Array(10).fill(50) })) });
    await q.addInitScript((g) => (localStorage.steep1 = JSON.stringify({ ...g, stamp: Date.now() })), save);
    await q.goto(HOME, { timeout: 60000 });
    await q.getByRole("button", { name: "Local activities" }).tap();
    await q.getByRole("button", { name: "Close " + title }).waitFor();
    assert.equal(await q.getByText("Something went wrong").count(), 0);
    await c.close();
  }
  assert.deepEqual(errors, []);
  console.log("Inn, decoration, travel activities, recipes and outfits work");
} finally {
  await b.close();
}
