import assert from "node:assert/strict";
import { chromium } from "playwright";
import rules from "../../mobile/goals.js";
let g = {
  claims: [],
  rooms: {},
  rounds: [0, 0, 0, 0],
  owned: [100, 0, 0, 3, 0, 0],
  album: [0, 1, 2, 3, 4, 5],
  branch: 6,
  total: 1e9,
  automatic: 5000,
  taps: 6000,
  cash: 0,
};
for (let round = 0; round < 10; round++) {
  for (let slot = 0; slot < 4; slot++) {
    const goals = rules.goalsFor(g);
    assert.equal(goals.length, 4);
    const id = goals[slot][0];
    g = rules.claimGoal(g, slot, id);
    assert.notEqual(rules.goalsFor(g)[slot][0], id);
    assert.equal(rules.claimGoal(g, slot, id), g);
  }
}
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.setDefaultTimeout(14000);
  const tap = (t) => p.getByText(t, { exact: true }).first().tap();
  const state = () => p.evaluate(() => JSON.parse(localStorage.tycoon1));
  await p.goto("http://localhost:8081");
  await tap("Empire");
  await p.evaluate(
    () =>
      (localStorage.tycoon1 = JSON.stringify({
        ...JSON.parse(localStorage.tycoon1),
        cash: 5000,
        taps: 10,
        owned: [3, 2, 0, 0, 0, 0],
        time: Date.now(),
      })),
  );
  await p.reload();
  await tap("Empire");
  await tap("$1,200");
  await p.getByText("LVL 1 • 0/5").waitFor();
  assert.equal((await state()).autoSeconds, 0);
  await tap("Upgrades");
  await tap("$25");
  await p.getByText(/^Goals/).tap();
  await tap("✓ $60");
  await p.getByText("Flush 30 times").waitFor();
  await p.waitForTimeout(1800);
  await p.screenshot({ path: "/tmp/newgoals.png" });
  await p.reload();
  await tap("Empire");
  await tap("Visit");
  await p.getByText("LVL 2 • 0/5").waitFor();
  const saved = await state();
  assert.deepEqual(saved.owned, [3, 2, 0, 0, 0, 0]);
  assert.equal(saved.rooms[1].owned[0], 1);
  assert.ok(saved.claims.includes(0));
  await tap("Visit");
  await p.getByText("LVL 1 • 1/5").waitFor();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
