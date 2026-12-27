import { chromium } from "playwright";
import assert from "node:assert/strict";
import game from "../../tea/game.js";
import tips from "../../tea/tips.js";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message.slice(0, 175));
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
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
  await p.goto("http://localhost:8083");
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
  await press("Star lilies");
  await snap("placing");
  const frame = p.frames()[1];
  await frame.waitForFunction(() => window.tower.pins("selection").length > 0);
  const [x, y] = await frame.evaluate(() => window.tower.pins("selection")[0]);
  const mobile = await p.context().newCDPSession(p);
  const touch = (type, touchPoints) => mobile.send("Input.dispatchTouchEvent", { type, touchPoints });
  await touch("touchStart", [{ x, y: y + 22 }]);
  for (let i = 1; i <= 10; i++) await touch("touchMove", [{ x: x + i * 6, y: y + 22 - i * 7 }]);
  await touch("touchEnd", []);
  await press("↷ 15°");
  await press("Farther");
  await press("Cloud cushion");
  await press("Eclipse gate");
  for (const tab of ["Wall", "Floor", "Eaves", "Lights"]) {
    await press(tab);
    const sample = p.getByRole("button", {name:"Aurora",exact:true});
    assert.equal(await sample.innerText(), "");
    await sample.locator("img").first().waitFor({state:"attached"});
    await p.waitForFunction(()=>[...document.images].some(img=>img.src.includes("samples-3")&&img.naturalWidth===1024));
    if(tab==="Wall")await snap("wall-samples");
  }
  await press("Aurora");
  await snap("decorating");
  await press("Save");
  await p.waitForFunction(() => JSON.parse(localStorage.steep1).life.homes[3].rooms[1].lights === 3);
  await p.reload();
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
  assert.deepEqual(r.rooms[1].items.slice(0, 2), [2, 1]);
  assert.equal(r.rooms[1].items[2], 100);
  const pose = r.rooms[1].poses[0];
  assert.equal(pose.angle, 15);
  assert.ok(pose.y <= 0.01 && pose.z < -1, JSON.stringify(pose));
  assert.equal(r.step, 1);
  assert.deepEqual(errors, []);
  console.log("Inn, decoration, travel activities, recipes and outfits work");
} finally {
  await b.close();
}
