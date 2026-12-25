// Names and tables. Saves refer to all of these by index, so append, never reorder.
// Name, price to open, guests a second, coins a guest, cost of the first upgrade.
const rooms = [
  ["Boiler Cellar", 0, 0.5, 0, 150, "Hot water for every pot upstairs."],
  ["Lantern Dock", 0, 0.45, 4, 110, "Where spirits step off their boats."],
  ["Leaf Pantry", 600, 0.55, 0, 1600, "Leaves are dried, roasted and sorted here."],
  ["Grand Tea Hall", 50000, 0.5, 16, 18000, "The great pot has never once run dry."],
  ["Paper Rooms", 1.2e7, 0.62, 130, 1.4e6, "Quiet tables behind sliding screens."],
  ["Steam Kitchen", 2.8e9, 0.72, 1000, 1.2e8, "Dumplings, broth and small sweet things."],
  ["Moon Garden", 1.6e11, 0.85, 8200, 7.5e9, "A garden that only opens at night."],
  ["Teacup Baths", 4e12, 1, 66000, 4.5e11, "Soak in a cup big enough for six."],
  ["Cricket Hall", 1e14, 1.2, 520000, 2.6e13, "The band plays until the lamps go out."],
  ["Owner's Attic", 6e14, 1.4, 4.2e6, 1.5e15, "Madam Tansy counts every coin twice."],
];
// What each floor is for, in plain words.
const purpose = [
  "Heats the water. Every cup of tea needs it.",
  "Guests arrive here and pay to come in.",
  "Prepares the tea leaves, and lets you mix your own teas.",
  "Guests sit and drink here. A better hall seats more of them.",
  "Guests pay extra for a quiet private room.",
  "Guests pay extra for a hot meal.",
  "Guests pay extra to sit under the moon.",
  "Guests pay extra for a warm soak.",
  "Guests pay extra to hear the band.",
  "Your richest guests visit the owner here.",
];
const TIERS = [5, 15, 30, 50, 75, 100],
  MAX = 100;
const upgrades = [
  ["A second pipe", "A hearth lantern", "The old copper main", "Coal baskets", "Brass bells", "The grand boiler"],
  ["A bench and a pine", "Reed vases", "Wave banners", "A stone lantern", "Paper fans", "Golden stars"],
  ["A millstone and shelves", "More tea sacks", "Drying trays", "A wave curtain", "Pressed tea cakes", "Full rafters"],
  ["Towers of cups", "The paper moon", "A bigger pot", "Cherry trees", "Flying fish", "A lantern stair"],
  ["A fourth table", "Evening lanterns", "Potted cherries", "A wave valance", "Floor lights", "Golden stars"],
  ["Market baskets", "Drying garlands", "A wave valance", "A clay oven", "Paper carp", "A full pan rail"],
  ["A cherry tree", "A second stone lamp", "Hanging lanterns", "Flower beds", "A bamboo fountain", "A wisteria roof"],
  ["A second bath", "A wave curtain", "Indoor pines", "Warm stones", "Paper fans", "Golden stars"],
  ["A third musician", "A second drum", "Stage lanterns", "Blossom vases", "Paper stars", "Golden stars"],
  ["A star globe", "A little stove", "Paper planets", "A pile of gold", "A bigger pile", "A treasure heap"],
];
// Name, what they are, hiring price, the room they know best, a line they say.
const helpers = [
  ["Ember", "Salamander", 12000, 0, "Keep the fire fed and it will keep you."],
  ["Lumi", "Moth", 30000, 3, "I only follow the good lamps."],
  ["Mr. Reed", "Heron", 150000, 1, "Name, please. And your other name."],
  ["Burr", "Pangolin", 1e6, 2, "You can hear when a leaf is ready."],
  ["Chef Inka", "Octopus", 4e8, 5, "Eight arms and still not enough spoons."],
  ["Madam Tansy", "Tortoise", 1.1e15, 9, "Slowly, dear. The money is not going anywhere."],
  ["Chirr", "Cricket", 9e13, 8, "This next one is about rain."],
  ["Pip", "Teapot", 1.5e7, 4, "Mind the spout!"],
  ["Mikan", "Cat", 3e12, 7, "I swept. Please admire it."],
  ["Bram", "Badger", 6e10, 6, "No bag too big, no stair too steep."],
];
// Kind order matches the guests in scenes/tea/cast.mjs.
// Name, title, floors open before they visit, favorite blend, a line they say.
const guests = [
  ["Old Hummock", "Moss giant", 4, 4, "I sat down in spring. Is it still spring?"],
  ["Glim", "Lantern ghost", 1, 0, "I went out once. I did not care for it."],
  ["Lady Drizzle", "Rain umbrella", 1, 1, "Forgive the puddle. It follows me."],
  ["Woolly", "Cloud sheep", 2, 6, "I am technically weather."],
  ["Brother Cap", "Mushroom monk", 1, 2, "Silence. Then snacks."],
  ["Stack", "River cairn", 2, 7, "Please do not lean on me."],
  ["Lord Ripple", "Koi noble", 4, 9, "In the pond, everyone bows."],
  ["Conifer", "Pinecone walker", 3, 3, "It opens when the air is dry. So do I."],
  ["Chessa", "Chestnut hedgehog", 3, 5, "Hugs are by appointment."],
  ["Tomorrow", "Rain doll", 2, 8, "It will be sunny. I promised someone."],
  ["The Night Stag", "Honored guest", 99, 20, "Each lamp is a road someone found."],
  ["Lady Halfmoon", "Honored guest", 99, 27, "I left the other half at home."],
  ["Drift", "Jellyfish parasol", 5, 13, "Up is just slow falling."],
  ["The Traveling Inn", "Snail innkeeper", 6, 15, "Rooms available. Only one room."],
  ["Professor Hoo", "Owl scholar", 7, 17, "Correct. But why?"],
  ["Calla Bash", "Gourd twin", 5, 11, "My sister is the other gourd."],
  ["Crease", "Paper crane", 8, 22, "Do not unfold me. I was a letter."],
  ["First Snow", "Snowlet", 9, 25, "I can only stay a minute."],
];
const BEFRIEND = [30, 200, 1200, 7000, 40000];
// Name and the number of floors open before it can be used.
const leaves = [
  ["Green leaf", 3, "#6f9a4c"],
  ["Roasted rice", 3, "#d9a24a"],
  ["Plum", 3, "#b0476a"],
  ["Ginger", 4, "#e0a86a"],
  ["Jasmine", 5, "#f0e2b4"],
  ["Black leaf", 6, "#5a3a32"],
  ["Honey", 7, "#f0a92c"],
  ["Moonflower", 8, "#9a8ad0"],
];
// Every pair of leaves makes one blend, ordered by the later leaf.
const pairs = [];
for (let b = 1; b < leaves.length; b++) for (let a = 0; a < b; a++) pairs.push([a, b]);
const blends = [
  "Hearthside", "Quiet Plum", "Harvest Dusk",
  "First Lantern", "Old Hill", "Red Kettle",
  "White Porch", "Sleepy Wool", "Sunday Rain", "Pale Dragon",
  "Two Roads", "Night Train", "Ink and Plum", "Ember Letter", "Velvet Lamp",
  "Bee Weather", "Golden Crust", "Jam Thief", "Warm Pockets", "Garden Vow", "Bear's Supper",
  "Half Asleep", "Moon Toast", "Lost Umbrella", "Far Bell", "First Snowfall", "Deep Sky", "Halfmoon Secret",
];
// What a blend does while it is the house tea. The kind is its index mod 4.
// Name, bonus for the first blend, and what it does. Later blends do up to twice as much.
const moods = [
  ["Cozy", 0.25, (n) => `Every floor above the Tea Hall earns ${n}% more`],
  ["Bright", 0.15, (n) => `Guests arrive and are served ${n}% faster`],
  ["Calm", 0.5, (n) => `Earn ${n}% more while you are away`],
  ["Lucky", 1, (n) => `Honored guests, festivals and storms pay ${n}% more`],
];
// What each kind of side room does, and its bonus for every level. The kinds
// match the furniture in `chamber`, in scenes/tea/wings.mjs.
const sideKinds = [
  [0.08, (n) => `The Grand Tea Hall serves ${n}% faster`],
  [0.08, (n) => `The Lantern Dock lets guests in ${n}% faster`],
  [0.08, (n) => `The Leaf Pantry works ${n}% faster`],
  [0.08, (n) => `The Boiler Cellar works ${n}% faster`],
  [0.06, (n) => `Teas you find raise prices ${n}% more`],
  [0.15, (n, floor) => `Guests in the ${floor} pay ${n}% more`],
  [0.05, (n) => `Helpers are ${n}% better at their jobs`],
];
const SIDE_MAX = 5;
// Name, floor, side (-1 left, 1 right), kind.
const sides = [
  ["Travelers' Bunks", 1, 1, 1],
  ["Sack Room", 2, -1, 2], ["Recipe Library", 2, 1, 4],
  ["Linen Room", 3, -1, 3], ["Corner Parlor", 3, 1, 0],
  ["Pine Court", 4, -1, 5], ["Paper Bedrooms", 4, 1, 1],
  ["Spice Store", 5, -1, 2], ["Wash House", 5, 1, 3],
  ["Cherry Court", 6, -1, 5], ["Stargazer's Library", 6, 1, 4],
  ["Hush Room", 7, -1, 6], ["Maple Court", 7, 1, 5],
  ["Musicians' Parlor", 8, -1, 0], ["Napping Room", 8, 1, 6],
  ["Secret Library", 9, -1, 4], ["Rooftop Court", 9, 1, 5],
];
// Helpers learn one of these at level 5 and another at level 10.
const talents = {
  swift: ["Quick hands", "Their room serves 20% faster"],
  charm: ["Good company", "Guests in their room pay 30% more"],
  thrift: ["Careful shopper", "Upgrades in their room cost 10% less"],
  host: ["Warm welcome", "Guests fill their hearts 50% faster"],
  night: ["Night shift", "Earn 20% more while you are away"],
  echo: ["Loud bell", "The bell lasts 5 seconds longer"],
};
const lessons = [["swift", "echo"], ["charm", "host"], ["host", "charm"], ["swift", "thrift"], ["charm", "swift"], ["thrift", "charm"], ["echo", "host"], ["swift", "night"], ["night", "charm"], ["thrift", "swift"]];
module.exports = { rooms, purpose, TIERS, MAX, upgrades, helpers, guests, BEFRIEND, leaves, pairs, blends, moods, sideKinds, SIDE_MAX, sides, talents, lessons };
