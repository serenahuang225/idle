import { chromium } from "playwright";
import assert from "node:assert/strict";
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
    console.log(e.message);
  });
  p.setDefaultTimeout(9000);
  await p.goto("http://localhost:8081", { timeout: 60000 });
  const tap = (t) => p.getByText(t, { exact: true }).first().tap();
  const state = () => p.evaluate(() => JSON.parse(localStorage.tycoon1));
  await p.getByText(/^Goals/).tap();
  await tap("Open");
  await tap("Upgrades");
  await tap("$25");
  await tap("$50");
  for (let i = 0; i < 5; i++) await tap("FLUSH!");
  await tap("Loot");
  await p.waitForTimeout(400);
  assert.ok((await state()).album.length);
  await p.evaluate(
    () =>
      (localStorage.tycoon1 = JSON.stringify({
        ...JSON.parse(localStorage.tycoon1),
        owned: [6, 3, 4, 3, 3, 4],
        branch: 5,
        visiting: 5,
        cash: 30000000,
        display: 3,
        album: [0, 1, 2, 3],
      })),
  );
  await p.reload();
  await tap("Empire");
  await p.waitForTimeout(2100);
  await p.screenshot({ path: "screenshots/toilet/coral.png" });
  await tap("$25.00M");
  await p.waitForTimeout(2000);
  await p.screenshot({ path: "screenshots/toilet/orbit.png" });
  await tap("Prestige");
  await tap("Ascend");
  await p.waitForTimeout(500);
  const g = await state();
  assert.equal(g.prestige, 1);
  assert.equal(g.branch, 0);
  assert.equal(g.album.length, 4);
  assert.ok(g.daily);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
