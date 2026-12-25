import assert from "node:assert/strict";
import memories from "../../tea/memories.js";
const { KEY, DAMAGED, MAX, LONGEST, openBook, parse } = memories;
const storage = (data = {}) => ({ data, full: false, getItem: async (k) => data[k] ?? null, async setItem(k, v) { if (this.full) throw Error("no space"); data[k] = v; } });
const shelf = (files = {}) => ({ files, full: false, async put(id, uri) { if (this.full) throw Error("no space"); files[id] = uri; }, drop: async (id) => void delete files[id], ids: async () => Object.keys(files) });
const pic = { uri: "a", width: 300, height: 400 };
const s = storage({ steep1: "game" }), f = shelf(), book = openBook(s, f);
await assert.rejects(book.add(pic), /could not be opened/);
assert.deepEqual(await book.load(), []);
// Quick adds at the same moment all survive, in order.
await Promise.all([1, 2, 3].map(() => book.add(pic, 5000)));
let list = parse(s.data[KEY]);
assert.equal(list.length, 3);
assert.equal(new Set(list.map((p) => p.id)).size, 3);
assert.deepEqual(Object.keys(f.files), list.map((p) => p.id));
// Captions are tidied and kept; deleting takes the picture too.
await book.caption(list[1].id, "  Moon \n garden " + "x".repeat(200));
await book.remove(list[0].id);
const again = await openBook(s, f).load();
assert.equal(again.length, 2);
assert.ok(again[0].caption.startsWith("Moon garden x") && again[0].caption.length === LONGEST);
assert.equal(Object.keys(f.files).length, 2);
assert.equal(s.data.steep1, "game");
// A full device changes nothing.
f.full = true;
await assert.rejects(book.add(pic));
f.full = false;
s.full = true;
await assert.rejects(book.add(pic));
s.full = false;
assert.deepEqual(parse(s.data[KEY]), again);
assert.equal(Object.keys(f.files).length, 2);
// Still works after a failure, and stops at the limit.
for (let n = 2; n < MAX; n++) await book.add(pic, 6000 + n);
await assert.rejects(book.add(pic), /full/);
// A damaged list is set aside and rebuilt from the pictures.
s.data[KEY] = "{oops";
const saved = await openBook(s, f).load();
assert.equal(saved.length, MAX);
assert.equal(s.data[DAMAGED], "{oops");
assert.ok(saved.every((p, i) => !i || p.at >= saved[i - 1].at));
for (const junk of ["null", "3", "{}", "[", '"x"']) assert.equal(parse(junk), null);
assert.deepEqual(parse('[null,1,{},{"id":"../x"},{"id":"7-1","at":"no","w":-1,"caption":4},{"id":"7-1"}]'), [{ id: "7-1", at: 7, caption: "", w: 1, h: 1 }]);
console.log("Memories hold");
