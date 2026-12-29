// Plays the web version. Needs `npm run tea` on port 8083 and Google Chrome.
// Name parts to run only those: node tests/tea/app.mjs menus traveling
// TEA=http://localhost:8093 plays another copy.
import { chromium } from "playwright";
import assert from "node:assert/strict";
import game from "../../tea/game.js";
import content from "../../tea/content.js";
import help from "../../tea/tips.js";
const HOME = process.env.TEA || "http://localhost:8083";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--ignore-gpu-blocklist"] });
const mid = { ...game.initial, cash: 5e7, levels: [40, 42, 33, 30, 16, 5, 0, 0, 0, 0], helpers: [0, 3, -1, 2, null, null, null, null, null, null], known: [0, 1, 4, 7], tea: 4, done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 36, 39, 40], hearts: game.initial.hearts.map((_, k) => (k < 10 ? 60 : 0)), nextVip: 9999, nextEvent: 9999, sound: false, music: false };
const errors = [];
async function start(save, size = { width: 390, height: 844 }) {
  const c = await b.newContext({ viewport: size, hasTouch: true });
  // Written before the page loads, because leaving a page saves too.
  if (save) await c.addInitScript((s) => { if (!localStorage.steep1) localStorage.steep1 = JSON.stringify({ ...s, stamp: s.stamp ?? Date.now(), ...(s.vip && { vip: { ...s.vip, until: Date.now() + 9e4 } }), ...(s.event && { event: { ...s.event, until: Date.now() + 9e4 } }) }); }, save);
  const p = await c.newPage();
  p.setDefaultTimeout(15000);
  p.on("console", (m) => m.type() === "error" && !/WebSocket/.test(m.text()) && errors.push(m.text()));
  p.on("pageerror", (e) => errors.push(e.stack));
  await p.goto(HOME, { timeout: 60000 });
  await p.locator("[aria-label=Floors]").or(p.getByText("Restore the teahouse")).first().waitFor({ timeout: 60000 }); // may sit behind a dialog
  await p.frameLocator("iframe").locator("canvas").waitFor();
  const frame = p.frames().find((f) => f !== p.mainFrame());
  await frame.waitForFunction("window.settled", null, { timeout: 30000 });
  const press = (name) => p.getByRole("button", { name, exact: true }).first().click();
  return { p, c, frame, press, read: () => p.evaluate(() => JSON.parse(localStorage.steep1)) };
}
const { stamp, ...now } = mid;
const { tips } = help;
const parts = [
  async function beginning() {
    const { p, press, frame, read } = await start(null);
    // A dark tower and one thing to do. No menus until the fog lifts.
    await p.getByText("Restore the teahouse").waitFor();
    assert.equal(await p.getByRole("button").count(), 1);
    await p.screenshot({ path: "screenshots/tea/opening.png" });
    await press("Light the lantern");
    await p.getByRole("button", { name: "Skip" }).waitFor();
    await p.getByRole("note", { name: "Tip" }).waitFor({ timeout: 25000 });
    assert.equal((await read()).wonders.opened, true);
    // The first tip leads to the first upgrade. Menus with nothing in them yet stay away.
    for (const name of ["Tea", "Helpers", "Guests", "Take a photo"]) assert.equal(await p.getByRole("button", { name, exact: true }).count(), 0, name + " waits");
    await p.getByRole("note", { name: "Tip" }).getByText("Make your first upgrade").waitFor();
    await p.screenshot({ path: "screenshots/tea/first-tip.png" });
    await press("Show the dock");
    await p.getByRole("region", { name: "Lantern Dock" }).waitFor();
    await press(/^Upgrade Lantern Dock/);
    await p.waitForTimeout(400);
    assert.equal((await read()).levels[1], 2);
    // The bell joins in at level 3.
    await p.waitForFunction(() => JSON.parse(localStorage.steep1).cash >= 160, null, { timeout: 60000 });
    await press(/^Upgrade Lantern Dock/);
    await press("Close Lantern Dock");
    await press("Floors");
    await p.getByText(/^Unlocks green leaf/).waitFor();
    await press("Close Floors");
    await p.getByRole("button", { name: "Ring the bell" }).waitFor({ timeout: 60000 });
    await press("Ring the bell");
    await p.getByText("All hands!").waitFor();
    await p.waitForTimeout(16000);
    assert.ok(await frame.evaluate("tower.actors.some((a) => a.guest)"), "guests arrive by boat");
    await p.screenshot({ path: "screenshots/tea/start.png" });
  },
  async function menus() {
    const { p, press, read, frame } = await start(now);
    const goals = p.getByRole("button", { name: /^(Goal:|Collect [0-9])/ });
    await goals.nth(1).waitFor();
    assert.equal(await goals.count(), 2); // folded: only the first that is done
    await press("Show all goals");
    await goals.nth(5).waitFor();
    assert.equal(await goals.count(), 6); // three goals, all done
    await press(/^Collect .* for Earn 3 hearts/);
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
    assert.deepEqual([g.done.at(-1), g.known.includes(3), g.helpers[2]], [9, true, 1]);
    // Progress survives a reload.
    await p.reload();
    await p.getByRole("button", { name: "Floors", exact: true }).waitFor();
    assert.equal((await read()).done.at(-1), 9);
  },
  async function building() {
    const { p, press, frame, read } = await start({ ...now, cash: 1e14 });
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
    await press("Close Lantern Dock");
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
    await p.mouse.move(300, 430);
    await p.mouse.down();
    await p.mouse.move(120, 430, { steps: 8 });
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
    await p.getByRole("region", { name: "Boiler Cellar" }).waitFor();
  },
  async function visits() {
    const { p, press, read, frame } = await start({ ...now, vip: { kind: 10, room: 3, want: 4, until: 1 }, event: { kind: "festival", until: 1, spots: Array.from({ length: 3 }, (_, k) => ({ id: k + 1, room: 3, x: k * 2 - 2 })) }, serial: 9 });
    await p.waitForTimeout(3000);
    await p.screenshot({ path: "screenshots/tea/festival.png" });
    // Lanterns never pass behind a menu, whichever way the tower is seen. The last light is the guest's tea.
    const uncovered = async (when) => {
      for (let n = 0; n < 8; n++) {
        const lights = (await frame.evaluate("tower.lights()")).slice(0, 3);
        assert.equal(lights.length, 3);
        const over = await p.evaluate((all) => all.map(([x, y]) => document.elementFromPoint(x, y)?.tagName), lights);
        assert.deepEqual(over, ["IFRAME", "IFRAME", "IFRAME"], when + " " + JSON.stringify(lights));
        await p.waitForTimeout(350);
      }
    };
    await uncovered("In a room");
    await press("Floors");
    await p.waitForTimeout(1500);
    await uncovered("With a panel open");
    await press("Close Floors");
    await press("See the whole tower");
    await p.waitForTimeout(1500);
    await uncovered("The whole tower");
    // From far away a tap only leads there. Up close it catches one.
    const lamp = async () => p.mouse.click(...(await frame.evaluate("tower.lights()"))[1]);
    await lamp();
    await p.getByRole("button", { name: "Open the Grand Tea Hall" }).waitFor();
    await p.waitForTimeout(1500);
    assert.equal((await frame.evaluate("tower.lights()")).length, 4);
    await lamp();
    await p.getByRole("button", { name: "Go to the lanterns, 2 left" }).waitFor();
    // The buttons lead to a task without doing it.
    await press("Go to the lanterns, 2 left");
    await press("Go to The Night Stag");
    await p.waitForTimeout(1500);
    assert.equal(await p.getByRole("dialog").count(), 0);
    for (let n = 2; n; n--) {
      await p.getByRole("button", { name: `Go to the lanterns, ${n} left` }).waitFor();
      // The scene hears about a caught lantern a moment later. The tea is the extra light.
      await frame.waitForFunction((k) => tower.lights().length === k, n + 1);
      await p.mouse.click(...(await frame.evaluate("tower.lights()"))[0]);
    }
    await p.getByRole("button", { name: /^Go to the lanterns/ }).waitFor({ state: "detached" });
    await p.waitForTimeout(1200);
    await p.mouse.click(...(await frame.evaluate("tower.lights()"))[0]);
    await p.getByRole("dialog", { name: "The Night Stag" }).waitFor();
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "screenshots/tea/honored.png" });
    await press(/^Pour it/);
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
    const spot = await frame.evaluate("tower.point(9, tower.base[2] + 3.6)");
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
    await p.getByText("Restore the teahouse").waitFor();
    await press("Light the lantern");
    await press("Skip");
    await p.waitForFunction(() => JSON.parse(localStorage.steep1).levels[2] === 0);
    const g = await read(), spare = await p.evaluate(() => JSON.parse(localStorage["steep1-backup"]));
    assert.deepEqual([g.levels[0], g.known, g.done, g.haptics, spare.levels[0]], [1, [], [], false, 1]);
    assert.ok(g.cash < 1000);
    // The old tower is gone from the scene, and stays gone after a reload.
    await p.waitForTimeout(4000);
    assert.equal(await p.frames().find((f) => f !== p.mainFrame()).evaluate("tower.open"), 2);
    await p.reload();
    await p.getByRole("button", { name: "Open the Lantern Dock" }).waitFor();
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
  async function traveling() {
    const { p, press, read } = await start({ ...now, cash: 5e5, levels: [60, 60, 50, 40, 30, 20, 10, 5, 3, 1] });
    await press("Your teahouses");
    await p.waitForTimeout(500);
    await p.screenshot({ path: "screenshots/tea/travel.png" });
    await press("Open Snowbell Lodge");
    await p.getByText("The sky whale is carrying you to Snowbell Lodge").waitFor();
    const scene = async (house) => {
      await p.waitForFunction((h) => JSON.parse(localStorage.steep1).house === h, house, { timeout: 20000 });
      await p.getByText(/^The sky whale is carrying/).waitFor({ state: "detached", timeout: 40000 });
      const f = p.frames().find((x) => x !== p.mainFrame());
      await f.waitForFunction("window.settled", null, { timeout: 30000 });
      assert.equal(await f.evaluate("window.house"), house);
      return f;
    };
    const lodge = await scene(1);
    assert.equal(await lodge.evaluate("tower.open"), 2);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: "screenshots/tea/lodge.png" });
    await press("Floors");
    await press(/^Snow Gate, level/);
    await press(/^Upgrade Snow Gate/);
    await p.waitForTimeout(500);
    let g = await read();
    assert.deepEqual([g.levels[1], g.houses[0].levels[0], g.helpers[0]], [2, 60, 0]);
    assert.ok(g.houses[0].cash > 5e5, "the tower keeps earning");
    // The lodge is still there after a reload, and so is the way home.
    await p.reload();
    await p.locator("[aria-label=Floors]").waitFor();
    await scene(1);
    await press("Your teahouses");
    await press("Travel to Teahouse Tower");
    await scene(0);
    g = await read();
    assert.deepEqual([g.house, g.levels[0], g.houses[1].levels[1]], [0, 60, 2]);
  },
  async function resizing() {
    const { p, press, read, frame } = await start(now);
    const tray = () => p.getByRole("region", { name: "Grand Tea Hall" }).boundingBox();
    const seen = async (roomy = true) => { await p.waitForTimeout(1300); const box = await tray(), [, y] = await frame.evaluate("tower.point(0, tower.base[3] + 2)"); assert.ok(!roomy || (y > 120 && y < box.y), "the room stays in view above the panel: " + y + " of " + box.y); return box; };
    await press("Floors");
    await press(/^Grand Tea Hall, level/);
    const half = await seen();
    // Upgrading leaves the panel and the room where they are.
    await press(/^Upgrade Grand Tea Hall/);
    await p.screenshot({ path: "screenshots/tea/panel-half.png" });
    await press("Make this panel taller");
    const tall = await seen(false);
    assert.ok(tall.height > half.height * 1.35);
    await press("Make this panel shorter");
    // Its top edge can be dragged to any height, and the height is remembered.
    const from = await tray();
    await p.mouse.move(120, from.y + 24);
    await p.mouse.down();
    await p.mouse.move(120, from.y + 124, { steps: 6 });
    await p.mouse.up();
    const low = await seen();
    assert.ok(Math.abs(low.height - (from.height - 100)) < 6, "dragged from " + from.height + " to " + low.height);
    await p.screenshot({ path: "screenshots/tea/panel-low.png" });
    assert.ok((await read()).sheet < 0.35);
    // Dragged right down, it closes.
    await p.mouse.move(120, low.y + 24);
    await p.mouse.down();
    await p.mouse.move(120, 840, { steps: 6 });
    await p.mouse.up();
    await p.getByRole("region", { name: "Grand Tea Hall" }).waitFor({ state: "detached" });
  },
  // The arrows go from room to room, and an open panel comes along.
  async function stepping() {
    const { p, press, frame } = await start(now);
    const button = (name) => p.getByRole("button", { name, exact: true }), region = (name) => p.getByRole("region", { name, exact: true }).waitFor();
    await button("Open the Grand Tea Hall").waitFor();
    await press("Go down to the Leaf Pantry");
    await press("Go down to the Lantern Dock");
    assert.ok(await button("No room to the left").isDisabled(), "guests land on the left of the dock");
    await press("Go up to the Leaf Pantry");
    await press("Go up to the Grand Tea Hall");
    await press("Go right to the Corner Parlor");
    assert.ok(await button("No room to the right").isDisabled());
    // Up and down keep to the same side.
    await press("Go up to the Paper Bedrooms");
    await press("Go down to the Corner Parlor");
    await p.waitForTimeout(1500);
    const [x] = await frame.evaluate("tower.point(0, tower.base[3] + 2)");
    assert.ok(x < 60, "the side room is in the middle, not the hall at " + x);
    await press("Open the Corner Parlor");
    await region("Corner Parlor");
    await press("Go left to the Grand Tea Hall");
    await region("Grand Tea Hall");
    await press("Go left to the Linen Room");
    await region("Linen Room");
    await press("Go right to the Grand Tea Hall");
    await press("Close Grand Tea Hall");
    // Dragging the tower moves the arrows along.
    await p.waitForTimeout(1200);
    for (let n = 0; n < 8 && (await button("Open the Grand Tea Hall").count()); n++) {
      await p.mouse.move(150, 380);
      await p.mouse.down();
      await p.mouse.move(150, 460, { steps: 6 });
      await p.waitForTimeout(200);
      await p.mouse.up();
      await p.waitForTimeout(300);
    }
    await button("Open the Paper Rooms").waitFor();
    // The top floor is the last stop, and so is the cellar.
    await press("Go up to the Steam Kitchen");
    assert.ok(await button("No room above").isDisabled());
    for (const name of ["Paper Rooms", "Grand Tea Hall", "Leaf Pantry", "Lantern Dock", "Boiler Cellar"]) await press("Go down to the " + name);
    assert.ok(await button("No room below").isDisabled());
    await press("See the whole tower");
    assert.equal(await p.getByRole("group", { name: "Move between rooms" }).count(), 0);
  },
  // Repairing a floor finds its culture card.
  async function learning() {
    const { p, press, read } = await start({ ...now, levels: [29, 30, 29, 30, 16, 5, 0, 0, 0, 0] });
    await press("Floors");
    await press(/^Leaf Pantry, level/);
    await p.getByRole("button", { name: "A culture card waits at level 30" }).waitFor();
    await press(/^Upgrade Leaf Pantry/);
    await p.getByText(/You found a culture card, too/).waitFor();
    await press(/^Culture card: /);
    await p.getByRole("region", { name: "Culture card" }).waitFor();
    await p.getByRole("link", { name: /^Read more at/ }).waitFor();
    await p.waitForTimeout(400);
    assert.equal((await read()).read.length, 1);
    await press("All cards");
    await p.screenshot({ path: "screenshots/tea/culture.png" });
    assert.equal(await p.getByRole("button", { name: /, new$/ }).count(), 2);
    await press("Close Culture cards");
    await press("Guests");
    await press("Culture cards, 3 of 22 found, 2 new");
    await p.getByRole("button", { name: /, new$/ }).first().click();
    await press("Next card");
    await p.waitForTimeout(400);
    await press("Make this panel taller");
    await p.waitForTimeout(500);
    await p.screenshot({ path: "screenshots/tea/card.png" });
  },
  async function befriending() {
    const day = game.dayOf(Date.now()), hearts = now.hearts.map((n, k) => (k === 2 ? content.BEFRIEND[2] : k === 1 ? 1e6 : n));
    const { p, press, read, frame } = await start({ ...now, tea: 1, hearts, favors: hearts.map((_, k) => +(k === 1)), bells: 5, daily: { day, list: [2, 3, 0].map((kind) => ({ kind, need: kind === 2 ? 2 : 1e6, from: kind === 2 ? 3 : 0, paid: false })) } });
    await press("Today's requests, 1 of 3 done");
    await press(/^Collect .* for Ring the bell/);
    await p.screenshot({ path: "screenshots/tea/today.png" });
    // A favor opens the last two hearts.
    await press("Guests");
    await press(/^Lady Drizzle, 3 of 5 hearts, asks a favor/);
    await p.waitForTimeout(400);
    await p.screenshot({ path: "screenshots/tea/story.png" });
    await press(/^It is done/);
    await press("Back to all guests");
    await press(/^Glim, 5 of 5 hearts/);
    await press("Show " + content.keepsakes[1][0]);
    await p.waitForTimeout(500);
    let g = await read();
    assert.deepEqual([g.favors[2], g.shown, g.daily.list[0].paid], [1, [1], true]);
    // Guests floating down from the whale leave tips, by tap or by button.
    await press("Close Glim");
    await frame.evaluate("tower.whale()");
    await press("Go to the whale's guests, 18 left");
    await frame.waitForFunction("tower.pins('tip').filter(([x, y]) => x > 20 && x < 300 && y > 300 && y < 690).length > 1");
    await p.waitForTimeout(1500);
    await p.mouse.click(...(await frame.evaluate("tower.pins('tip').find(([x, y]) => x > 20 && x < 300 && y > 300 && y < 690)")));
    await p.getByRole("button", { name: "Go to the whale's guests, 17 left" }).waitFor();
    assert.equal((await read()).counts.tipped, 1);
  },
  // A crash shows a full house, and opening again brings back the save.
  async function crashing() {
    const { p, press, read } = await start({ ...now, cash: 4321 });
    await p.waitForFunction(() => JSON.parse(localStorage.steep1).cash >= 4321);
    // This crash is on purpose, so its messages don't count as errors.
    p.removeAllListeners("console");
    p.removeAllListeners("pageerror");
    await p.frames().find((f) => f !== p.mainFrame()).evaluate(() => parent.postMessage({ tea: 1, type: "room", room: 99, side: 0 }, "*"));
    await p.getByText("Too many guests!").waitFor();
    await p.getByText("Your last save is still on this device.").waitFor();
    for (const [width, height] of [[1180, 820], [320, 568], [390, 844]]) {
      await p.setViewportSize({ width, height });
      await p.waitForLoadState("networkidle");
      await p.waitForTimeout(300);
      const at = await p.getByRole("button", { name: "Open the doors again" }).boundingBox();
      assert.ok(at.x >= 0 && at.y >= 0 && at.x + at.width <= width && at.y + at.height <= height, "the button fits at " + width);
      await p.screenshot({ path: "screenshots/tea/crash-" + width + ".png" });
    }
    await press("Open the doors again");
    await p.locator("[aria-label=Floors]").waitFor();
    assert.ok((await read()).cash >= 4321);
  },
  // Every leak is found and tapped by hand.
  async function patching() {
    const { p, press, frame, read } = await start({ ...now, event: { kind: "storm", until: 1, spots: [1, 3, 3, 5].map((room, k) => ({ id: k + 1, room, x: [-3, 3, 0, 1][k] })) }, serial: 9 });
    await press("See the whole tower");
    await p.waitForTimeout(1500);
    assert.deepEqual(await frame.evaluate("[tower.leaks().length, tower.pins('bub far').length]"), [4, 4]);
    // A sign far away leads to its room and patches nothing.
    await p.mouse.click(...(await frame.evaluate("tower.pins('bub far')"))[0]);
    await p.getByRole("button", { name: "Open the Lantern Dock" }).waitFor();
    for (const [n, room] of [[4, "Lantern Dock"], [3, "Grand Tea Hall"], [2, "Grand Tea Hall"], [1, "Steam Kitchen"]]) {
      if (n < 4 && n !== 2) await press("Go to the next leak, " + n + " left");
      await p.getByRole("button", { name: "Open the " + room }).waitFor();
      // Tap only once the camera has stopped, which takes longer on a busy computer.
      await frame.waitForFunction((want) => {
        const spot = JSON.stringify(tower.leaks().map((l) => l.map(Math.round))), still = window.spotWas === spot && tower.leaks().length === want;
        window.spotWas = spot;
        // A stalled frame looks still, so the camera must also have reached its goal.
        return still && Math.abs(tower.look.y - tower.goal.y) < 0.02 && Math.abs(tower.look.x - tower.goal.x) < 0.02;
      }, n, { polling: 400 });
      if (n === 3) await p.screenshot({ path: "screenshots/tea/leak.png" });
      const at = (await frame.evaluate("tower.leaks()")).find(([x, y]) => x > 15 && x < 330 && y > 300 && y < 700);
      assert.ok(at, "the leak in the " + room + " is in view");
      await p.mouse.click(...at);
      await p.getByRole("button", { name: n > 1 ? "Go to the next leak, " + (n - 1) + " left" : /^Go to the next leak/ }).waitFor({ state: n > 1 ? "visible" : "detached" });
    }
    await p.waitForTimeout(400);
    assert.deepEqual([(await read()).event, (await read()).events], [null, 1]);
  },
  async function rating() {
    // More guests than the hall can serve: the line fills, some turn around, and stars fall.
    const { p, press, frame } = await start({ ...now, cash: 1e9, levels: [30, 24, 30, 3, 0, 0, 0, 0, 0, 0], stars: 2.9, line: 0.9, tips: tips.map((t) => t.id), nextWhale: Date.now() + 9e7, nextVip: Date.now() + 9e7, nextEvent: Date.now() + 9e7 });
    await p.getByText("Guests are going home").waitFor({ timeout: 15000 });
    await p.waitForFunction(() => /guests are leaving/.test(document.querySelector('[aria-label^="Your rating is"]').getAttribute("aria-label")));
    await press(/^Your rating is/);
    const panel = p.getByRole("region", { name: "Your rating" });
    await panel.getByText(/The line is full/).waitFor();
    await p.screenshot({ path: "screenshots/tea/rating.png" });
    // The dock warns about it too, and leads to the room that needs work.
    await press("Close Your rating");
    await press("Floors");
    await press(/^Lantern Dock/);
    await p.getByText(/More guests land here than the Grand Tea Hall can serve/).waitFor();
    await frame.waitForFunction("document.querySelector('.huff')", null, { timeout: 45000 });
    await p.waitForFunction(() => +document.querySelector('[aria-label^="Your rating is"]').getAttribute("aria-label").match(/[\d.]+/)[0] < 2.9, null, { timeout: 40000 });
    await press("Go to Grand Tea Hall");
    for (const n of [5, 15, 30]) await press(new RegExp("^Upgrade to level " + n));
    await p.waitForFunction(() => !/guests are leaving/.test(document.querySelector('[aria-label^="Your rating is"]').getAttribute("aria-label")));
    await press("Ring the bell");
    await p.waitForFunction(() => /line is 0% full/.test(document.querySelector('[aria-label^="Your rating is"]').getAttribute("aria-label")), null, { timeout: 25000 });
  },
  // The first room put right is photographed, and the picture can be kept.
  async function restoring() {
    const { p, press, read } = await start({ ...now, levels: [4, 4, 0, 0, 0, 0, 0, 0, 0, 0], cash: 5e5, wonders: { opened: true, pictured: false, played: 60 } });
    await press("Open the Lantern Dock");
    await press(/^Upgrade Lantern Dock/);
    await p.getByRole("dialog", { name: "Your first room restored" }).waitFor();
    await p.screenshot({ path: "screenshots/tea/restored.png" });
    await press("Keep the picture");
    await p.getByText("Added to your memory book").waitFor();
    assert.equal((await read()).wonders.pictured, true);
  },
  // A rare guest in the rain, the sky, a secret and the yearly event.
  async function wondering() {
    const until = Date.now() + 9e4, { p, press, read, frame } = await start({ ...now, wonders: { opened: true, pictured: true, played: 9000, rain: until, guest: { kind: 1, room: 3, until, met: false }, moment: { kind: 0, until: Date.now() + 40000, seen: false } } });
    await press("Go to the rare guest");
    await frame.waitForFunction("!!tower.odd", null, { timeout: 15000 });
    await p.waitForTimeout(1500);
    await p.mouse.click(...(await frame.evaluate("tower.pins('bub')"))[0]);
    await p.getByRole("dialog", { name: "Puddle" }).waitFor();
    await p.screenshot({ path: "screenshots/tea/rare.png" });
    await press("Welcome them in");
    await p.getByText("Puddle signed the guest book").waitFor();
    await press(/^Watch: /);
    await p.waitForTimeout(2500);
    await p.screenshot({ path: "screenshots/tea/sunset.png" });
    await press("Return");
    await press("Guests");
    await press(/^Guest book/);
    await p.getByText("You have met 1 of 10.").waitFor();
    await p.screenshot({ path: "screenshots/tea/guest-book.png" });
    await p.getByRole("tab", { name: "Seasons" }).click();
    await p.getByText(/come round every year/).waitFor();
    const g = await read();
    assert.deepEqual([g.wonders.rare[1], g.wonders.moments[0]], [1, 1]);
  },
  // Tea made by hand: pour, whisk, stop the marker.
  async function brewing() {
    const { p, press, read, frame } = await start({ ...now, vip: { kind: game.HONORED[0], want: 4, room: 3 } });
    await press("Go to " + content.guests[game.HONORED[0]][0]);
    await p.waitForTimeout(1500);
    await p.mouse.click(...(await frame.evaluate("tower.lights()"))[0]);
    await press(/^Make it by hand/);
    const box = await p.getByRole("button", { name: "Hold to pour" }).boundingBox();
    await p.mouse.move(box.x + 60, box.y + 20);
    await p.mouse.down();
    await p.waitForTimeout(1900);
    await p.mouse.up();
    await p.getByText(/^Rub back and forth/).waitFor();
    await p.screenshot({ path: "screenshots/tea/brewing.png" });
    await p.mouse.move(195, 420);
    await p.mouse.down();
    for (let i = 0; i < 18; i++) await p.mouse.move(195 + (i % 2 ? 60 : -60), 420, { steps: 5 });
    await p.mouse.up();
    await press("Now!");
    await press(/^Serve it/);
    await p.waitForTimeout(400);
    const g = await read();
    assert.deepEqual([g.honored, g.vip], [1, null]);
  },
  // On the smallest phones nothing covers a visitor, and tall pop-ups keep their button in view.
  async function tiny() {
    const size = { width: 320, height: 568 }, fits = (box, name) => assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height, name + " fits");
    const { p, press, frame } = await start({ ...now, vip: { kind: 10, room: 2, want: 4 } }, size);
    await press("Go to " + content.guests[10][0]);
    await p.waitForTimeout(2500);
    await p.mouse.click(...(await frame.evaluate("tower.lights()"))[0]);
    await p.getByRole("dialog").waitFor();
    await press(/^Make it by hand/);
    const helper = p.getByRole("button", { name: "Let a helper finish" });
    assert.ok(await helper.evaluate((e) => [...e.querySelectorAll("*")].every((x) => x.scrollWidth <= x.clientWidth)), "the helper button shows all its words");
    await press("Not yet");
    // The tools wait behind one button, and fold away again once used.
    assert.equal(await p.getByRole("button", { name: "Take a photo" }).count(), 0);
    await press("More buttons");
    fits(await p.getByRole("button", { name: "Take a photo" }).boundingBox(), "Take a photo");
    await press("See the whole tower");
    await p.getByRole("button", { name: "More buttons" }).waitFor();
    const back = await start({ ...now, stamp: Date.now() - 3 * 3600e3 }, size);
    await back.p.getByRole("dialog", { name: "While you were away" }).waitFor();
    for (const at of [back.p.getByText("While you were away"), back.p.getByRole("button", { name: "Thank you" })]) fits(await at.boundingBox(), "While you were away");
    await back.press("Thank you");
  },
  async function returning() {
    const { p, press } = await start({ ...now, stamp: Date.now() - 3 * 3600e3 });
    await p.getByRole("dialog", { name: "While you were away" }).waitFor();
    await p.getByText(/3h 0m/).waitFor();
    await press("Thank you");
    // Controls fit narrow, short and wide screens.
    for (const size of [{ width: 320, height: 568 }, { width: 844, height: 390 }, { width: 1280, height: 800 }, { width: 744, height: 1133 }, { width: 1024, height: 768 }]) {
      await p.setViewportSize(size);
      for (const name of ["Floors", "Tea", "Helpers", "Guests", "Settings", /^Your rating is/]) {
        const box = await p.getByRole("button", { name, exact: true }).first().boundingBox();
        assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= size.width && box.y + box.height <= size.height, name + " at " + size.width);
        assert.ok(box.height >= 44, name + " is easy to press");
      }
      if (Math.min(size.width, size.height) >= 600) {
        // Tablets: a bigger bar in the middle, and panels that stay on screen and off the bar.
        await p.waitForFunction((w) => { const r = document.querySelector("nav, [role=navigation]").getBoundingClientRect(); return Math.abs(r.x + r.width / 2 - w / 2) < 2; }, size.width);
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
// Separate browser profiles, so a few parts can run side by side.
const only = process.argv.slice(2), queue = parts.filter((f) => !only.length || only.includes(f.name)), chosen = [...queue], results = [];
// Each part draws the whole scene, and more than three at once can freeze a busy computer.
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let f; (f = queue.shift()); ) await f().then(() => results.push([f.name]), (e) => results.push([f.name, e]));
}));
await b.close();
for (const [name, e] of results) console[e ? "error" : "log"](name, e ? "failed: " + e.stack.slice(0, 900) : "ok");
if (errors.length) console.error([...new Set(errors)].join("\n").slice(0, 1500));
assert.ok(!errors.length && results.length === chosen.length && results.every(([, e]) => !e));
