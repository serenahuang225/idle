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
// Saves from before side rooms and training keep everything they had.
const { sides, trained, tips, ...older } = g, moved = restore(older);
assert.deepEqual([moved.levels, moved.known, moved.helpers, moved.cash], [g.levels, g.known, g.helpers, g.cash]);
assert.ok(moved.sides.length === 17 && moved.sides.every((n) => n === 0) && moved.trained.every((n) => n === 1));
assert.deepEqual(restore({ ...g, sides: [9, 2, 5, -1, 3, 4] }).sides.slice(0, 6), [0, 2, 5, 0, 3, 0]);
assert.deepEqual(restore({ ...g, helpers: [3, 3, 9] }).helpers.slice(0, 4), [3, -1, -1, null]);
assert.equal(restore({ ...g, tea: 20 }).tea, 2);
// Saves from before the later teahouses. Goals were one number, hearts filled
// faster, and nobody asked for favors.
const { house, houses, favors, shown, done, daily, days, counts, whale, nextWhale, sheet, ...first } = g;
const v1 = { ...first, version: 1, goal: 12, levels: [60, 60, 50, 40, 30, 20, 10, 5, 3, 1], hearts: [0, 30, 250, 1200, 8000, 50000, 15, 0, 0, 0, 40000], sound: false }, kept = restore(v1);
assert.deepEqual([kept.levels, kept.cash, kept.known, kept.helpers, kept.sound, kept.house, kept.version], [v1.levels, 900, g.known, g.helpers, false, 0, 2]);
assert.deepEqual(kept.done, Array.from({ length: 12 }, (_, n) => n));
assert.deepEqual(kept.hearts.map((_, k) => game.friend(kept, k)).slice(0, 11), [0, 1, 2, 3, 4, 5, 0, 0, 0, 0, 5]);
assert.ok(game.canTravel(kept, 1), "a finished tower opens the lodge straight away");
assert.deepEqual(restore(kept), kept);
// Every teahouse is kept, wherever the player is.
const far = game.travel({ ...kept, cash: 77 }, 1), loaded = restore(JSON.parse(JSON.stringify(far)));
assert.deepEqual(loaded, far);
assert.deepEqual([loaded.house, loaded.houses[0].cash, loaded.houses[0].levels, game.travel(loaded, 0).cash], [1, 77, v1.levels, 77]);
for (const bad of junk) for (const key of ["cash", "earned", "levels", "sides"]) {
  const r = restore({ ...far, houses: [{ ...far.houses[0], [key]: bad }, null, null] }), next = advance(r, r.stamp + 5000, true);
  assert.ok(r.house === 1 && Number.isFinite(next.houses[0].cash) && Number.isFinite(next.cash), "houses " + key);
}
// Panel height, requests and keepsakes.
assert.deepEqual([0.5, 0.05, 2, "x", null].map((n) => restore({ ...g, sheet: n }).sheet), [0.5, 0.4, 0.4, 0.4, 0.4]);
const today = advance({ ...g, stamp: Date.now() }, Date.now() + 2000, true);
assert.equal(today.daily.list.length, 3);
assert.deepEqual(restore(today).daily, today.daily);
assert.equal(restore({ ...today, daily: { day: today.daily.day, list: [{ kind: 99, need: 1, from: 0 }] } }).daily, null);
assert.deepEqual(restore({ ...g, shown: [0, 1, 99] }).shown, []); // only from guests with all five hearts
assert.deepEqual(restore({ ...g, read: [2, 2, 99, -1, "x"] }).read, [2]);
assert.deepEqual(restore({ ...g, read: undefined }).read, []);
// Every teahouse starts at three stars, and a line never outlives a visit by much.
const { stars, line, ...unrated } = far;
assert.deepEqual([restore(unrated).stars, restore(unrated).line], [3, 0]);
assert.equal(restore({ ...far, houses: far.houses.map((x) => x && (({ stars, ...rest }) => rest)(x)) }).houses[0].stars, 3);
assert.deepEqual([4.2, 0, 9, "x", null, NaN].map((n) => restore({ ...far, stars: n }).stars), [4.2, 1, 5, 3, 3, 3]);
assert.deepEqual([0.4, -1, 7, "x", null].map((n) => restore({ ...far, line: n }).line), [0.4, 0, 1, 0, 0]);
console.log("Saves hold");
