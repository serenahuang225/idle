// The memory book's list of photos. Pictures live on a shelf (files on phones,
// a browser database on the web) and only their details are kept here, apart
// from the game save.
const KEY = "memories1",
  DAMAGED = "memories1-damaged",
  MAX = 60,
  LONGEST = 80;
const tidy = (text) => String(text ?? "").replace(/\s+/g, " ").trim().slice(0, LONGEST);
const size = (v) => (Number.isFinite(v) && v > 0 ? v : 1);
// Accepts anything. Returns null when it is not a list at all.
function parse(raw) {
  try {
    const list = JSON.parse(raw), seen = new Set();
    if (!Array.isArray(list)) return null;
    return list.flatMap((p) => {
      if (!p || typeof p.id !== "string" || !/^\d+-\d+$/.test(p.id) || seen.has(p.id)) return [];
      seen.add(p.id);
      return [{ id: p.id, at: Number.isFinite(p.at) ? p.at : parseInt(p.id), caption: typeof p.caption === "string" ? tidy(p.caption) : "", w: size(p.w), h: size(p.h) }];
    });
  } catch {
    return null;
  }
}
function openBook(storage, shelf) {
  let photos = [], ready = false, last = Promise.resolve(), serial = 0;
  // One change at a time, so quick taps cannot overwrite each other.
  const turn = (work) => (last = last.catch(() => {}).then(work));
  const write = async (next) => {
    await storage.setItem(KEY, JSON.stringify(next));
    return (photos = next);
  };
  const need = () => {
    if (!ready) throw Error("The memory book could not be opened.");
  };
  return {
    load: () => turn(async () => {
      const raw = await storage.getItem(KEY);
      let list = raw == null ? [] : parse(raw);
      if (!list) {
        // The list is damaged but the pictures are safe, so start from those.
        await storage.setItem(DAMAGED, raw);
        list = parse(JSON.stringify((await shelf.ids()).sort((a, b) => parseInt(a) - parseInt(b)).map((id) => ({ id }))));
        await storage.setItem(KEY, JSON.stringify(list));
      }
      ready = true;
      return (photos = list);
    }),
    // The picture is stored first: a full device leaves the book as it was.
    add: (picture, now = Date.now()) => turn(async () => {
      need();
      if (photos.length >= MAX) throw Error("full");
      const id = now + "-" + ++serial;
      await shelf.put(id, picture.uri);
      try {
        return await write([...photos, { id, at: now, caption: "", w: size(picture.width), h: size(picture.height) }]);
      } catch (e) {
        await shelf.drop(id).catch(() => {});
        throw e;
      }
    }),
    caption: (id, text) => turn(async () => {
      need();
      return write(photos.map((p) => (p.id === id ? { ...p, caption: tidy(text) } : p)));
    }),
    remove: (id) => turn(async () => {
      need();
      const next = await write(photos.filter((p) => p.id !== id));
      await shelf.drop(id).catch(() => {});
      return next;
    }),
  };
}
module.exports = { KEY, DAMAGED, MAX, LONGEST, openBook, parse };
