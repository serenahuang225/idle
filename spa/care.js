// What a guest asks for at each station and how the player does it on the map:
// "hold" to pour until it's full, "rub" back and forth, or "tap" in time.
const cares = [
  ["hold", "Hold to pour warm water"],
  ["tap", "Tap to splash the hot stones"],
  ["rub", "Rub their sore shoulders"],
  ["hold", "Hold to tip in the ice"],
  ["tap", "Tap to scatter petals"],
  ["rub", "Rub on the matcha mask"],
  ["rub", "Rub up a pile of bubbles"],
  ["tap", "Tap to feed the fish"],
  ["rub", "Rub on the warm chocolate"],
  ["tap", "Tap to lay cucumber slices"],
  ["rub", "Rub in the soft mud"],
  ["tap", "Tap to paint each nail"],
  ["hold", "Hold for one slow breath"],
  ["rub", "Rub to brush their hair"],
  ["hold", "Hold to drizzle honey"],
  ["tap", "Tap to ring the crystals"],
  ["hold", "Hold to hum a lullaby"],
  ["hold", "Hold to pour warm sand"],
  ["rub", "Rub in the house special"],
];
// Seconds of the whole spa's income a care pays for 1, 2 or 3 stars.
const TIPS = [0, 6, 10, 15],
  // How many guests can ask at once.
  ASKING = 3,
  // How fast a station runs while its guest is waiting for the player.
  WAITING = 0.2,
  // The share of a fee stations earn by themselves, with the player there
  // and without.
  ALONE = 0.2,
  AWAY = 0.04;
module.exports = { cares, TIPS, ASKING, WAITING, ALONE, AWAY };
