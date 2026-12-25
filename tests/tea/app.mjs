// Plays the web version. Needs `npm run tea` on port 8083 and Google Chrome.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import game from "../../tea/game.js";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
const mid = { ...game.initial, cash: 5e7, levels: [40, 42, 33, 30, 16, 5, 0, 0, 0, 0], helpers: [0, 3, -1, 2, null, null, null, null, null, null], known: [0, 1, 4, 7], tea: 4, goal: 9, hearts: game.initial.hearts.map((_, k) => (k < 10 ? 60 : 0)), nextVip: 9999, nextEvent: 9999, sound: false, music: false };
const errors = [];
async function start(save, size = { width: 390, height: 844 }) {
  const c = await b.newContext({ viewport: size, hasTouch: true });
  // Written before the page loads, because leaving a page saves too.
  if (save) await c.addInitScript((s) => { if (!localStorage.steep1) localStorage.steep1 = JSON.stringify({ ...s, stamp: s.stamp ?? Date.now(), ...(s.vip && { vip: { ...s.vip, until: Date.now() + 9e4 } }), ...(s.event && { event: { ...s.event, until: Date.now() + 9e4 } }) }); }, save);
  const p = await c.newPage();
  p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  p.on("pageerror", (e) => errors.push(e.stack));
  await p.goto("http://localhost:8083", { timeout: 60000 });
  await p.locator("[aria-label=Floors]").waitFor({ timeout: 60000 }); // may sit behind a dialog
  await p.frameLocator("iframe").locator("canvas").waitFor();
  const frame = p.frames().find((f) => f !== p.mainFrame());
  await frame.waitForFunction("window.settled", null, { timeout: 30000 });
  const press = (name) => p.getByRole("button", { name }).first().click();
  return { p, c, frame, press, read: () => p.evaluate(() => JSON.parse(localStorage.steep1)) };
}
const { stamp, ...now } = mid;
const parts = [
  async function beginning() {
    const { p, press, frame, read } = await start(null);
    await p.mouse.click(195, 450);
    await p.getByRole("region", { name: "Lantern Dock" }).waitFor();
    await press(/^Upgrade Lantern Dock/);
    await p.waitForTimeout(400);
    assert.equal((await read()).levels[1], 2);
    await press("Close Lantern Dock");
    await press("Ring the bell");
    await p.getByText("All hands!").waitFor();
    await p.waitForTimeout(16000);
    assert.ok(await frame.evaluate("tower.actors.some((a) => a.guest)"), "guests arrive by boat");
    await p.screenshot({ path: "screenshots/tea/start.png" });
  },
  async function menus() {
    const { p, press, read, frame } = await start(now);
    await press(/^Collect/);
    await press("Tea");
    await press("Green leaf");
    await press("Ginger");
    await press(/^Try this mix/);
    await p.getByText("You found First Lantern").waitFor();
    await press("Helpers");
    await press("Move Mr. Reed");
    await press(/^Lantern Dock/);
    await press("Guests");
    await p.screenshot({ path: "screenshots/tea/guests.png" });
    await press("Floors");
    await press(/^Paper Rooms, level/);
    await press("Step in");
    await p.waitForTimeout(1500);
    assert.ok((await frame.evaluate("tower.look.zoom")) > 2);
    await press("Close Paper Rooms");
    const g = await read();
    assert.deepEqual([g.goal, g.known.includes(3), g.helpers[2]], [10, true, 1]);
    // Progress survives a reload.
    await p.reload();
    await p.getByRole("button", { name: "Floors", exact: true }).waitFor();
    assert.equal((await read()).goal, 10);
  },
  async function building() {
    const { p, press, frame, read } = await start({ ...now, cash: 1e9 });
    await press("Floors");
    await press(/^Build Moon Garden/);
    await p.getByText("Moon Garden is open").waitFor();
    await p.waitForTimeout(3500);
    assert.equal(await frame.evaluate("tower.open"), 7);
    assert.equal((await read()).levels[6], 1);
    await p.screenshot({ path: "screenshots/tea/build.png" });
    await press("See the whole tower");
    await p.waitForTimeout(2500);
    await p.screenshot({ path: "screenshots/tea/preview.png" });
    // The front closes over every floor, and opens at the floor you tap.
    await press("Close the front");
    await frame.waitForFunction("tower.shut === tower.open");
    await p.waitForTimeout(1500);
    await p.screenshot({ path: "screenshots/tea/closed.png" });
    await p.mouse.click(200, 500);
    // Only the rock over the cellar stays shut, until you visit it.
    await frame.waitForFunction("tower.shut === 1");
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "screenshots/tea/cliff.png" });
    await press("Floors");
    await press(/^Boiler Cellar, level/);
    await frame.waitForFunction("tower.shut === 0");
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "screenshots/tea/cellar.png" });
    await press("Floors");
    await press(/^Lantern Dock, level/);
    await frame.waitForFunction("tower.shut === 1");
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "screenshots/tea/dock.png" });
    // The button goes all the way around in four presses; a tap comes back to the front.
    for (let n = 1; n <= 4; n++) {
      await press("Turn the tower");
      await frame.waitForFunction((n) => Math.abs(tower.look.yaw - 0.17 - (n * Math.PI) / 2) < 0.03, n);
      if (n === 2) await p.screenshot({ path: "screenshots/tea/back.png" });
    }
    await press("Turn the tower");
    // Dragging sideways spins it as well.
    const was = await frame.evaluate("tower.goal.yaw");
    await p.mouse.move(300, 260);
    await p.mouse.down();
    await p.mouse.move(120, 260, { steps: 8 });
    await p.mouse.up();
    assert.ok((await frame.evaluate("tower.goal.yaw")) > was + 1);
    await press("Floors");
    await press(/^Lantern Dock, level/);
    await frame.waitForFunction("Math.cos(tower.look.yaw) > 0.98");
    // Tapping the rock itself opens it too.
    await press("Close Lantern Dock");
    await press("See the whole tower");
    await p.waitForTimeout(2500);
    const spot = await frame.evaluate("tower.point(0, 3)");
    await p.mouse.click(...spot);
    await frame.waitForFunction("tower.shut === 0");
    await p.getByRole("button", { name: "Close the front" }).waitFor();
  },
  async function visits() {
    const { p, press, read } = await start({ ...now, vip: { kind: 10, room: 3, want: 4, until: 1 }, event: { kind: "festival", until: 1, spots: Array.from({ length: 3 }, (_, k) => ({ id: k + 1, room: 3, x: k * 2 - 2 })) }, serial: 9 });
    await p.waitForTimeout(3000);
    await p.screenshot({ path: "screenshots/tea/festival.png" });
    await press("Meet The Night Stag");
    await p.getByRole("dialog", { name: "The Night Stag" }).waitFor();
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "screenshots/tea/honored.png" });
    await press(/^Pour it/);
    for (let n = 0; n < 3; n++) await press(/^Catch a lantern/);
    await p.waitForTimeout(500);
    const g = await read();
    assert.deepEqual([g.honored, g.events, g.vip, g.event], [1, 1, null, null]);
  },
  async function returning() {
    const { p, press } = await start({ ...now, stamp: Date.now() - 3 * 3600e3 });
    await p.getByRole("dialog", { name: "Welcome back" }).waitFor();
    await p.getByText(/3h 0m/).waitFor();
    await press("Thank you");
    // Controls fit narrow, short and wide screens.
    for (const size of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 1280, height: 800 }]) {
      await p.setViewportSize(size);
      for (const name of ["Floors", "Tea", "Helpers", "Guests", "Settings"]) {
        const box = await p.getByRole("button", { name, exact: true }).first().boundingBox();
        assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height, name + " at " + size.width);
        assert.ok(box.height >= 44, name + " is easy to press");
      }
      await p.waitForTimeout(700);
      await p.screenshot({ path: "screenshots/tea/size-" + size.width + ".png" });
    }
  },
];
// Separate browser profiles, so the parts can run side by side.
const results = await Promise.allSettled(parts.map((f) => f()));
await b.close();
results.forEach((r, i) => { if (r.status === "rejected") console.error(parts[i].name, "failed:", r.reason.message.slice(0, 900)); else console.log(parts[i].name, "ok"); });
if (errors.length) console.error([...new Set(errors)].join("\n").slice(0, 1500));
assert.ok(!errors.length && results.every((r) => r.status === "fulfilled"));
