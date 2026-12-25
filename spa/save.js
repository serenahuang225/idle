const { restore } = require("./game");
const KEY = "snooze1",
  BACKUP = "snooze1-backup",
  DAMAGED = "snooze1-damaged";

function parse(raw) {
  try {
    const saved = JSON.parse(raw);
    return Array.isArray(saved?.levels) ? restore(saved) : null;
  } catch {
    return null;
  }
}

async function read(storage, key, tries = 3) {
  for (let n = 1; ; n++)
    try {
      return await storage.getItem(key);
    } catch (e) {
      if (n >= tries) throw e;
      await new Promise((done) => setTimeout(done, 200 * n));
    }
}

// Never rejects. `writable` is false when saving could overwrite progress that
// we were unable to read or set aside.
async function loadSave(storage) {
  try {
    const raw = await read(storage, KEY);
    const state = raw == null ? null : parse(raw);
    if (state) return { state, status: "loaded", writable: true };
    const spare = await read(storage, BACKUP);
    if (raw == null && spare == null)
      return { state: null, status: "new", writable: true };
    if (raw != null) await storage.setItem(DAMAGED, raw);
    const backup = spare == null ? null : parse(spare);
    if (!backup && spare != null && raw == null)
      await storage.setItem(DAMAGED, spare);
    return {
      state: backup,
      status: backup ? "recovered" : "damaged",
      writable: true,
    };
  } catch {
    return { state: null, status: "unavailable", writable: false };
  }
}

async function writeSave(storage, g, backup = false) {
  const raw = JSON.stringify(g);
  await storage.setItem(KEY, raw);
  if (backup) await storage.setItem(BACKUP, raw);
}
module.exports = { loadSave, writeSave };
