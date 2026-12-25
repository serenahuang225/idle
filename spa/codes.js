// Text codes that carry a whole save, or just what a spa looks like, so players
// can keep a backup or show a friend without any accounts.
const { restore } = require("./game");
const SAVE = "BUBBLE-SAVE:",
  CARD = "BUBBLE-SPA:";
const pack = (x) => btoa(unescape(encodeURIComponent(JSON.stringify(x))));
const backup = (g) => SAVE + pack(g);
const postcard = (g) =>
  CARD +
  pack({
    place: g.place,
    levels: g.levels,
    positions: g.positions,
    decor: g.decor,
    land: g.land,
    staff: g.staff,
    hats: g.hats,
    moons: g.moons,
    hearts: g.hearts,
    owned: g.owned,
  });
// Finds a code anywhere in pasted text. Returns { kind, g }, or null.
function read(text, now) {
  const match = String(text).match(/BUBBLE-(SAVE|SPA):([A-Za-z0-9+/=]+)/);
  if (!match) return null;
  try {
    const x = JSON.parse(decodeURIComponent(escape(atob(match[2]))));
    if (!Array.isArray(x?.levels)) return null;
    return match[1] === "SAVE"
      ? { kind: "save", g: restore(x) }
      : { kind: "spa", g: restore({ ...x, stamp: now }) };
  } catch {
    return null;
  }
}
module.exports = { backup, postcard, read };
