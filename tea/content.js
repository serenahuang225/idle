// Names and tables. Saves refer to all of these by index, so append, never reorder.
// Name, price to open, guests a second, coins a guest, cost of the first upgrade.
const rooms = [
  ["Boiler Cellar", 0, 0.5, 0, 25, "Hot water for every pot upstairs."],
  ["Lantern Dock", 0, 0.45, 4, 18, "Where spirits step off their boats."],
  ["Leaf Pantry", 450, 0.55, 0, 200, "Leaves are dried, roasted and sorted here."],
  ["Grand Tea Hall", 7000, 0.5, 16, 1500, "The great pot has never once run dry."],
  ["Paper Rooms", 240000, 0.62, 130, 72000, "Quiet tables behind sliding screens."],
  ["Steam Kitchen", 1.4e7, 0.72, 1000, 4.2e6, "Dumplings, broth and small sweet things."],
  ["Moon Garden", 8.6e8, 0.85, 8200, 2.6e8, "A garden that only opens at night."],
  ["Teacup Baths", 5.2e10, 1, 66000, 1.6e10, "Soak in a cup big enough for six."],
  ["Cricket Hall", 3.1e12, 1.2, 520000, 9.3e11, "The band plays until the lamps go out."],
  ["Owner's Attic", 1.9e14, 1.4, 4.2e6, 5.7e13, "Madam Tansy counts every coin twice."],
];
// What each floor is for, in plain words.
const purpose = [
  "Heats the water. Every cup of tea needs it.",
  "Guests arrive here and pay to come in.",
  "Prepares the tea leaves, and lets you mix your own teas.",
  "Guests sit and drink here. Bigger halls seat more of them.",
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
  ["Ember", "Salamander", 2500, 0, "Keep the fire fed and it will keep you."],
  ["Lumi", "Moth", 6000, 3, "I only follow the good lamps."],
  ["Mr. Reed", "Heron", 30000, 1, "Name, please. And your other name."],
  ["Burr", "Pangolin", 200000, 2, "You can hear when a leaf is ready."],
  ["Chef Inka", "Octopus", 8e6, 5, "Eight arms and still not enough spoons."],
  ["Madam Tansy", "Tortoise", 1.1e14, 9, "Slowly, dear. The money is not going anywhere."],
  ["Chirr", "Cricket", 2.2e12, 8, "This next one is about rain."],
  ["Pip", "Teapot", 720000, 4, "Mind the spout!"],
  ["Mikan", "Cat", 3.6e10, 7, "I swept. Please admire it."],
  ["Bram", "Badger", 6e8, 6, "No bag too big, no stair too steep."],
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
const moods = [
  ["Cozy", "Every floor above the Tea Hall earns 25% more"],
  ["Bright", "Guests arrive and are served 15% faster"],
  ["Calm", "Earn 50% more while you are away"],
  ["Lucky", "Honored guests, festivals and storms pay double"],
];
module.exports = { rooms, purpose, TIERS, MAX, upgrades, helpers, guests, BEFRIEND, leaves, pairs, blends, moods };
