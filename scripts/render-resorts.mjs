// Renders the travel map pictures in spa/resorts/ and the guest album photos in
// spa/guests/ from the bundled scene.
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright";
import game from "../spa/game.js";
const html = JSON.parse(
  readFileSync("spa/room.js", "utf8").replace(/^export default /, ""),
);
mkdirSync("spa/resorts", { recursive: true });
mkdirSync("spa/guests", { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const open = async (deviceScaleFactor) => {
    const page = await browser.newPage({
      viewport: { width: 360, height: 360 },
      deviceScaleFactor,
    });
    await page.setContent(html);
    return page;
  };
  let page = await open(1);
  for (let place = 0; place < 8; place++) {
    const levels = game.services.map((_, i) => ([0, 1, 4, 18].includes(i) ? 20 : 0));
    const g = game.restore({ ...game.initial, place, highest: 7, levels });
    await page.evaluate((d) => window.pulse(d), {
      ...g,
      view: "all",
      command: place,
      pulse: 0,
      still: true,
      hour: 13,
    });
    await page.waitForTimeout(700);
    await page.screenshot({
      path: "spa/resorts/" + place + ".jpg",
      type: "jpeg",
      quality: 82,
    });
  }
  // Photos are shown larger, so they need more detail.
  page = await open(2);
  // Each guest at a station that suits them, at a different resort.
  const scenes = [[0, 0], [18, 1], [3, 2], [4, 3], [16, 6], [11, 4], [10, 0], [5, 5], [18, 7], [12, 0]];
  for (const [kind, [i, place]] of scenes.entries()) {
    const levels = game.services.map((_, j) => (j === i ? 40 : j ? 0 : 1));
    const g = game.restore({ ...game.initial, place, highest: 7, levels, selected: i, staff: [-1, -1, -1, -1, -1] });
    g.active = g.active.map((a) => a && { ...a, kind });
    g.staff = g.staff.map(() => -1);
    for (const view of ["all", "focus"])
      await page.evaluate((d) => window.pulse(d), {
        ...g,
        view,
        command: 100 + kind * 2 + (view === "focus"),
        pulse: 0,
        still: true,
        hour: 13,
      });
    await page.waitForTimeout(500);
    await page.screenshot({
      path: "spa/guests/" + kind + ".jpg",
      type: "jpeg",
      quality: 84,
      clip: { x: 60, y: 40, width: 240, height: 240 },
    });
  }
} finally {
  await browser.close();
}
