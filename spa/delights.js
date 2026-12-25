// Words and numbers for everything beyond running stations. The rules that use
// them are in game.js. Saves refer to all of these by index, so append only.

// Hearts needed for each stage of friendship: a photo, a gift, better tips, a
// visit to the bungalow, then a gold frame and a small bonus everywhere.
const friendship = [3, 10, 40, 100, 180];
// What each guest gives at the second stage, in the order of `guests`.
const gifts = [
  { ornament: 6 },
  { ornament: 7 },
  { ornament: 8 },
  { hat: 0 },
  { ornament: 9 },
  { hat: 1 },
  { ornament: 10 },
  { ornament: 11 },
  { hat: 2 },
  { ornament: 24 },
];
// The first six are open to everyone. The rest are gifts.
const ornaments = [
  "Fountain",
  "Blossom",
  "Lantern",
  "Flower bed",
  "Parasol",
  "Crystal",
  "Orange tree",
  "Golden bell",
  "Snowman",
  "Hammock",
  "Koi pond",
  "Telescope",
  // One for each month, from January.
  "Ice swan",
  "Heart arch",
  "Kite",
  "Umbrella tree",
  "Maypole",
  "Beehive",
  "Sundial",
  "Shell throne",
  "Harvest basket",
  "Pumpkin lamp",
  "Leaf swing",
  "Winter fir",
  "Travel trunk",
];
const FREE = 6;
const hats = ["Flower crown", "Tiara", "Star antennae"];
// Where guests with a favorite ask to go when it's open.
const favorites = { 9: 12, 0: 0, 2: 3, 3: 4, 4: 16, 5: 11, 6: 10, 7: 5, 8: 18 };

// Treatments a helper needs for each level after the first.
// Only treatments given while the player is there count.
const training = [30, 150, 500, 1500, 4000];
const SKILLED = 3;
const secondSkills = [
  "Works even faster",
  "No more naps",
  "Double tips at pools",
  "Guests tip 25% more",
  "Cares at full speed",
];
// Friends who earn 20% more while their stations are close together.
const pairs = [
  [0, 1],
  [2, 4],
  [0, 3],
];
const NEAR = 37;

// One thing happens at each resort. `slow` ones hold treatments back until done.
const events = [
  { name: "Bamboo shoots", icon: "🎋", task: "Tap the fresh shoots", reward: "coins" },
  { name: "Coconut drop", icon: "🥥", task: "Collect the coconuts", reward: "fees" },
  { name: "Snowfall", icon: "❄️", task: "Clear the snow", reward: "speed", slow: true },
  { name: "Lantern festival", icon: "🏮", task: "Light the lanterns", reward: "fees" },
  { name: "Sandstorm", icon: "🌪️", task: "Sweep the sand", reward: "speed", slow: true },
  { name: "Pearl tide", icon: "🦪", task: "Gather the pearls", reward: "coins" },
  { name: "Shooting stars", icon: "🌠", task: "Catch the stars", reward: "speed" },
  { name: "Meteor shower", icon: "☄️", task: "Clear the meteors", reward: "fees", slow: true },
];
const rewards = {
  coins: "Bonus coins",
  fees: "Double fees for 30s",
  speed: "Faster care for 30s",
};
// Each resort drifts between two moods. Some stations earn half as much again
// while one lasts, so it's worth moving crew around.
const SPELL = 900;
const conditions = [
  [["River mist", "Pools glow in the mist", [0, 3, 4, 6, 7, 10]], ["Birdsong", "Everyone wants to lie down", [2, 5, 9, 12, 16]]],
  [["High tide", "Guests come in from the sea", [0, 4, 6, 7, 18]], ["Siesta", "Too hot to move", [2, 5, 9, 14, 16]]],
  [["Cold snap", "Anything hot, please", [0, 1, 6, 8, 17, 18]], ["Bright sun", "Lovely day for a dip", [3, 7, 9, 12, 13]]],
  [["Petal rain", "A day for beauty", [4, 5, 11, 13, 18]], ["Temple bells", "A day for quiet", [2, 12, 15, 16, 10]]],
  [["Noon heat", "Cool things only", [3, 6, 7, 9, 18]], ["Desert night", "Everyone wants warming up", [0, 1, 8, 10, 17]]],
  [["Deep current", "Pools are fizzing", [0, 3, 6, 7, 18]], ["Glowing reef", "Everyone wants to shine", [4, 11, 13, 14, 15]]],
  [["Tailwind", "Light and floaty", [6, 9, 12, 16, 18]], ["Rainbow", "Sweet and colorful", [4, 5, 8, 11, 14]]],
  [["Solar flare", "Heat from the sun", [0, 1, 10, 17, 18]], ["Starfall", "Look up and dream", [9, 12, 13, 15, 16]]],
];
// What makes up a resort's grand rating.
const merits = [
  "Open every station",
  "Every station at level 10",
  "Earn all its stars",
  "All five crew on duty",
  "Three matching sets",
];
module.exports = {
  friendship,
  gifts,
  ornaments,
  conditions,
  FREE,
  hats,
  favorites,
  training,
  SKILLED,
  secondSkills,
  SPELL,
  pairs,
  NEAR,
  events,
  rewards,
  merits,
};
