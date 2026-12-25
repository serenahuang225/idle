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
    console.log(e.message.slice(0, 150));
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 250));
  });
  await p.goto("http://localhost:8081", { timeout: 60000 });
  p.setDefaultTimeout(12000);
  const tap = (t) => p.getByText(t, { exact: true }).first().tap();
  await tap("⚙️");
  await tap("Sound effects");
  await tap("Vibration");
  await tap("Done");
  await tap("FLUSH!");
  await p.waitForTimeout(600);
  for (let i of [6, 5, 4, 3, 2, 1, 0]) {
    await p.evaluate(
      (i) =>
        (localStorage.tycoon1 = JSON.stringify({
          ...JSON.parse(localStorage.tycoon1),
          owned: [6, 3, 4, 3, 3, 4],
          branch: 6,
          visiting: i,
          cash: 30000000,
          display: 3,
          album: [0, 1, 2, 3],
        })),
      i,
    );
    await p.reload();
    await p.getByText("FLUSH!").waitFor();
    await p.waitForTimeout(1500);
    await p.screenshot({ path: "screenshots/toilet/room" + i + ".png" });
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
