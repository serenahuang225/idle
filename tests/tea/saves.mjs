import assert from "node:assert/strict";
import game from "../../tea/game.js";
import save from "../../tea/save.js";
const { initial, restore, advance, income } = game, { loadSave, writeSave } = save;
const storage = (data = {}, broken) => ({ data, getItem: async (k) => { if (broken) throw Error("no"); return data[k] ?? null; }, setItem: async (k, v) => void (data[k] = v) });
const g = restore({ ...initial, cash: 900, levels: [9, 8, 4, 2, 0, 0, 0, 0, 0, 0], helpers: [0, 3, -1, null, null, null, null, null, null, null], known: [2, 0], tea: 2 });
const s = storage();
assert.deepEqual(await loadSave(s), { state: null, status: "new", writable: true });
await writeSave(s, g, true);
assert.deepEqual((await loadSave(s)).state, g);
assert.deepEqual(Object.keys(s.data).sort(), ["steep1", "steep1-backup"]);
// A damaged save is set aside and the backup opens.
s.data.steep1 = "{oops";
const back = await loadSave(s);
assert.deepEqual([back.status, back.state.cash, s.data["steep1-damaged"]], ["recovered", 900, "{oops"]);
assert.deepEqual([(await loadSave(storage({ steep1: "??" }))).status, (await loadSave(storage({}, 1))).writable], ["damaged", false]);
// Any object loads into a game that runs.
const junk = [null, -1, 1.5, NaN, "x", [], {}, [null], { spots: [] }, { kind: 10, room: 99, want: 0, until: 1 }, 1e99, true];
for (const key of Object.keys(initial)) for (const v of junk) {
  const r = restore({ ...g, [key]: v });
  const next = advance(r, r.stamp + 5000, true);
  assert.ok(Number.isFinite(next.cash) && Number.isFinite(income(next)), key + " = " + JSON.stringify(v));
  assert.equal(r.levels.length, 10);
}
assert.deepEqual(restore({ ...g, levels: [3, 3, 0, 5, 5] }).levels, [3, 3, 0, 0, 0, 0, 0, 0, 0, 0]);
assert.deepEqual(restore({ ...g, helpers: [3, 3, 9] }).helpers.slice(0, 4), [3, -1, -1, null]);
assert.equal(restore({ ...g, tea: 20 }).tea, 2);
console.log("Saves hold");
