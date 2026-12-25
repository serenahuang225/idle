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
  const press = (name) => p.getByRole("button", { name, exact: true }).first().click();
  return { p, c, frame, press, read: () => p.evaluate(() => JSON.parse(localStorage.steep1)) };
}
const { stamp, ...now } = mid;
const parts = [
  async function beginning() {
    const { p, press, frame, read } = await start(null);
    // The first tip leads to the first upgrade. Locked menus say what to build.
    await p.getByRole("note", { name: "Tip" }).getByText("Make your first upgrade").waitFor();
    await p.screenshot({ path: "screenshots/tea/first-tip.png" });
    await press("Tea");
    await p.getByText("Build the Leaf Pantry to mix tea").waitFor();
    await press("Go to Floors");
    await p.getByText(/^Unlocks green leaf/).waitFor();
    await press("Close Floors");
    await press("Show the dock");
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
    await press(/^Mix this tea/);
    await p.getByText("You found First Lantern").waitFor();
    await p.getByText("Build the Teacup Baths to unlock").waitFor();
    await p.screenshot({ path: "screenshots/tea/mix.png" });
    await p.getByRole("tab", { name: "Your teas" }).click();
    await press("First Lantern");
    await press("Pour First Lantern");
    await p.screenshot({ path: "screenshots/tea/teas.png" });
    assert.equal((await read()).tea, 3);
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
    const { p, press, frame, read } = await start({ ...now, cash: 1e12 });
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
    // A room you are looking at is never blocked; from behind the walls are whole.
    await frame.waitForFunction("tower.peek > 0.95");
    // The button goes all the way around in four presses; a tap comes back to the front.
    for (let n = 1; n <= 4; n++) {
      await press("Turn the tower");
      await frame.waitForFunction((n) => Math.abs(tower.look.yaw - 0.17 - (n * Math.PI) / 2) < 0.03, n);
      if (n === 2) {
        await frame.waitForFunction("tower.peek < 0.05");
        await p.screenshot({ path: "screenshots/tea/back.png" });
      }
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
  async function remembering() {
    const { p, press, frame } = await start(now);
    await press("Take a photo");
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "screenshots/tea/photo.png" });
    await press("Zoom in");
    await press("Turn the tower");
    await press("Take the photo");
    await p.getByRole("button", { name: "Open the memory book, 1 photos" }).waitFor();
    // Tapping the tower in photo mode opens nothing.
    await p.mouse.click(195, 420);
    assert.equal(await p.getByRole("region").count(), 0);
    const file = "screenshots/spa/preview.png";
    const pick = async (name, files) => { const [chooser] = await Promise.all([p.waitForEvent("filechooser"), press(name)]); await chooser.setFiles(files); };
    await pick("Add a photo from your device", file);
    await press("Open the memory book, 2 photos");
    await pick("Add a photo", [file, "screenshots/toilet/preview.png"]);
    await p.getByText("4 of 60").waitFor();
    await p.getByText("Page 2 of 2").waitFor();
    await press("Previous page");
    await p.getByRole("button", { name: /^Open photo/ }).first().click();
    await p.getByRole("textbox", { name: "Caption" }).fill("The far side");
    const [saved] = await Promise.all([p.waitForEvent("download"), press("Save to your device")]);
    assert.match(saved.suggestedFilename(), /^teahouse-.*jpg$/);
    await press("Back to the book");
    await p.getByRole("button", { name: "Open photo, The far side" }).waitFor();
    await p.waitForTimeout(400);
    await p.screenshot({ path: "screenshots/tea/book.png" });
    await p.reload();
    await p.locator("[aria-label=Floors]").waitFor();
    await press("Guests");
    await press("Open the memory book");
    await p.getByText("4 of 60").waitFor();
    await press("Previous page").catch(() => {});
    await press("Open photo, The far side");
    const size = await p.getByRole("img", { name: "The far side" }).evaluate((e) => { const i = e.tagName === "IMG" ? e : e.querySelector("img"); return [i.naturalWidth, i.naturalHeight]; });
    assert.ok(size[1] > 1200 && size[1] > size[0], "photo is sharp: " + size);
    await p.screenshot({ path: "screenshots/tea/look.png" });
    await press("Delete");
    await press("Delete it");
    await p.getByText("3 of 60").waitFor();
    for (const [width, height] of [[320, 568], [844, 390], [1280, 800]]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(400);
      for (const name of ["Close the memory book", "Next page", "Take a photo", "Add a photo"]) {
        const box = await p.getByRole("button", { name, exact: true }).last().boundingBox();
        assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, name + " at " + width);
      }
      await p.screenshot({ path: "screenshots/tea/book-" + width + ".png" });
    }
    await press("Close the memory book");
  },
  async function repairing() {
    const { p, press, read, frame } = await start({ ...now, cash: 1e9, trained: [4, 1, 1, 1, 1, 1, 1, 1, 1, 1] });
    await press("Floors");
    await press(/^Leaf Pantry, level/);
    await press(/^Recipe Library, boarded up/);
    await p.getByText("Boarded up", { exact: true }).waitFor();
    await frame.waitForFunction("tower.look.x > 6");
    await p.waitForTimeout(600);
    await p.screenshot({ path: "screenshots/tea/side-old.png" });
    await press(/^Fix up Recipe Library/);
    await p.getByText("Recipe Library is open again").waitFor();
    await press(/^Improve Recipe Library/);
    await press(/^Improve Recipe Library/);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: "screenshots/tea/side-new.png" });
    assert.equal((await read()).sides[2], 3);
    // Tapping a side room in the scene opens it too.
    await press("Close Recipe Library");
    await p.waitForTimeout(1200);
    const spot = await frame.evaluate("tower.point(9, tower.base[2] + 1.5)");
    await p.mouse.click(...spot);
    await p.getByRole("region", { name: "Recipe Library" }).waitFor();
    // Training teaches a talent and gives the helper something to wear.
    await press("Helpers");
    await press("Train Ember, level 4");
    await press(/^Train Ember for/);
    await p.getByText("Ember learned Quick hands").waitFor();
    await p.screenshot({ path: "screenshots/tea/training.png" });
    assert.equal((await read()).trained[0], 5);
    assert.equal(await frame.evaluate("tower.actors.find((a) => a.helper && a.kind === 'ember').rank"), 5);
  },
  async function resetting() {
    const { p, press, read, frame } = await start({ ...now, music: false, haptics: false });
    await press("Settings");
    await press(/^Reset the game/);
    await press("Keep my tower");
    assert.equal((await read()).levels[0], 40);
    await press("Settings");
    await press(/^Reset the game/);
    await press("Yes, start over");
    await p.getByText("A brand new tower").waitFor();
    await p.waitForFunction(() => JSON.parse(localStorage.steep1).levels[2] === 0);
    const g = await read(), spare = await p.evaluate(() => JSON.parse(localStorage["steep1-backup"]));
    assert.deepEqual([g.levels[0], g.known, g.goal, g.haptics, spare.levels[0]], [1, [], 0, false, 1]);
    assert.ok(g.cash < 1000);
    // The old tower is gone from the scene, and stays gone after a reload.
    await p.waitForTimeout(4000);
    assert.equal(await p.frames().find((f) => f !== p.mainFrame()).evaluate("tower.open"), 2);
    await p.reload();
    await p.getByRole("button", { name: "Floors", exact: true }).waitFor();
    assert.equal((await read()).levels[0], 1);
  },
  async function crowding() {
    const { p, frame } = await start(now);
    await frame.evaluate("tower.whale()");
    await p.getByText("The sky whale is coming").waitFor();
    const before = await frame.evaluate("tower.actors.filter((a) => a.guest).length");
    // Counts anyone whose legs walk for three seconds without getting anywhere.
    await frame.evaluate(() => {
      const spots = new Map();
      window.stuck = 0;
      setInterval(() => {
        for (const a of tower.actors) {
          const was = spots.get(a);
          if (a.gone || a.riding || a.boating || !((a.now.walk || 0) > 0.35)) spots.delete(a);
          else if (!was || Math.hypot(a.x - was.x, a.z - was.z) > 0.35) spots.set(a, { x: a.x, z: a.z, at: Date.now() });
          else if (Date.now() - was.at > 3000 && !was.told) was.told = ++window.stuck;
        }
      }, 200);
    });
    let pairs = 0, looks = 0, most = 0;
    // Watches the whole visit, and the crowd walking in afterwards.
    for (const end = Date.now() + 40000; Date.now() < end; looks++) {
      const [close, guests] = await frame.evaluate("[tower.crowded(0.7), tower.actors.filter((a) => a.guest).length]");
      pairs += close;
      most = Math.max(most, guests);
      await p.waitForTimeout(250);
    }
    assert.ok(most >= before + 8, "the whale brings a crowd: " + before + " to " + most);
    assert.ok(pairs / looks < 0.5, "guests keep apart: " + (pairs / looks).toFixed(2) + " pairs on average");
    assert.equal(await frame.evaluate("stuck"), 0, "nobody walks on the spot");
  },
  async function returning() {
    const { p, press } = await start({ ...now, stamp: Date.now() - 3 * 3600e3 });
    await p.getByRole("dialog", { name: "Welcome back" }).waitFor();
    await p.getByText(/3h 0m/).waitFor();
    await press("Thank you");
    // Controls fit narrow, short and wide screens.
    for (const size of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 1280, height: 800 }, { width: 744, height: 1133 }, { width: 1024, height: 768 }]) {
      await p.setViewportSize(size);
      for (const name of ["Floors", "Tea", "Helpers", "Guests", "Settings"]) {
        const box = await p.getByRole("button", { name, exact: true }).first().boundingBox();
        assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height, name + " at " + size.width);
        assert.ok(box.height >= 44, name + " is easy to press");
      }
      if (Math.min(size.width, size.height) >= 600) {
        // Tablets: a bigger bar in the middle, and panels that stay on screen and off the bar.
        const bar = await p.getByRole("navigation").boundingBox();
        assert.ok(Math.abs(bar.x + bar.width / 2 - size.width / 2) < 2 && bar.height >= 76, "the bar suits " + size.width);
        await press("Tea");
        const tray = await p.getByRole("region", { name: "Tea" }).boundingBox();
        assert.ok(tray.x >= 0 && tray.y >= 0 && tray.height > 300 && tray.y + tray.height <= bar.y, "the tray fits " + size.width);
        await press("Close Tea");
      }
      await p.waitForTimeout(700);
      await p.screenshot({ path: "screenshots/tea/size-" + size.width + ".png" });
    }
  },
];
// Separate browser profiles, so the parts can run side by side.
const results = await Promise.allSettled(parts.map((f) => f()));
await b.close();
results.forEach((r, i) => { if (r.status === "rejected") console.error(parts[i].name, "failed:", r.reason.stack.slice(0, 900)); else console.log(parts[i].name, "ok"); });
if (errors.length) console.error([...new Set(errors)].join("\n").slice(0, 1500));
assert.ok(!errors.length && results.every((r) => r.status === "fulfilled"));
