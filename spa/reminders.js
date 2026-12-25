// What to say while the player is away. Two reminders at most, then silence:
// one once the spa has earned all it can, and one a few days later.
const { canTell, guests, nextScene, resorts } = require("./game");
const HOUR = 3600e3;
// Anything due at night waits until ten the next morning.
function daytime(at) {
  const d = new Date(at),
    hour = d.getHours();
  if (hour >= 10 && hour < 20) return at;
  if (hour >= 20) d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  return d.getTime();
}
function reminders(g, now) {
  if (!g.reminders) return [];
  const soon = daytime(now + 8 * HOUR),
    later = daytime(now + 72 * HOUR);
  const teller = guests.findIndex((_, k) => canTell(g, k, soon)),
    scene = nextScene(g);
  return [
    {
      at: soon,
      ...(scene
        ? { title: "The story goes on", body: "Next page: " + scene.title }
        : teller >= 0
          ? { title: guests[teller][0] + " has a story for you", body: "It's a good one for a tea break." }
          : { title: "Pip kept the water warm", body: "Eight hours of coins are waiting at your spa." }),
    },
    {
      at: later,
      title: "The kettle's on at " + resorts[g.place][0],
      body: "No hurry. Everything is just as you left it.",
    },
  ];
}
module.exports = { reminders };
