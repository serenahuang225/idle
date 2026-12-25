// Words and numbers for everything beyond running stations. The rules that use
// them are in game.js. Saves refer to all of these by index, so append only.

// Hearts needed for each stage of friendship: a photo, a gift, then better tips.
const friendship = [3, 10, 25];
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
];
const ornamentIcons = ["⛲", "🌸", "🏮", "🌷", "⛱️", "🔮", "🍊", "🔔", "⛄", "🛏️", "🐟", "🔭"];
const FREE = 6;
const hats = [
  ["Flower crown", "🌼"],
  ["Tiara", "👑"],
  ["Star antennae", "🌟"],
];
// Where guests with a favorite ask to go when it's open.
const favorites = { 0: 0, 2: 3, 3: 4, 4: 16, 5: 11, 6: 10, 7: 5, 8: 18 };

// Treatments a helper needs for each level after the first.
const training = [20, 80, 250, 700, 2000];
const SKILLED = 3;
const secondSkills = [
  "Never slows when supplies run low",
  "No more naps",
  "Double tips at pools",
  "Uses no supplies",
  "Cares at full speed",
];
// Friends who earn 20% more while their stations are close together.
const pairs = [
  [0, 1],
  [2, 4],
  [0, 3],
];
const NEAR = 15;

// One thing happens at each resort. `slow` ones hold treatments back until done.
const events = [
  { name: "Bamboo shoots", icon: "🎋", task: "Tap the fresh shoots", reward: "coins" },
  { name: "Coconut drop", icon: "🥥", task: "Collect the coconuts", reward: "fees" },
  { name: "Snowfall", icon: "❄️", task: "Clear the snow", reward: "speed", slow: true },
  { name: "Lantern festival", icon: "🏮", task: "Light the lanterns", reward: "fees" },
  { name: "Sandstorm", icon: "🌪️", task: "Sweep the sand", reward: "supplies", slow: true },
  { name: "Pearl tide", icon: "🦪", task: "Gather the pearls", reward: "coins" },
  { name: "Shooting stars", icon: "🌠", task: "Catch the stars", reward: "speed" },
  { name: "Meteor shower", icon: "☄️", task: "Clear the meteors", reward: "fees", slow: true },
];
const rewards = {
  coins: "Bonus coins",
  fees: "Double fees for 30s",
  speed: "Faster care for 30s",
  supplies: "Full supplies",
};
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
  ornamentIcons,
  FREE,
  hats,
  favorites,
  training,
  SKILLED,
  secondSkills,
  pairs,
  NEAR,
  events,
  rewards,
  merits,
};
