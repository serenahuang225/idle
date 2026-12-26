// Names and tables. Saves refer to all of these by index, so append, never reorder.
// Name, price to open, guests a second, coins a guest, cost of the first upgrade.
const rooms = [
  ["Boiler Cellar", 0, 0.5, 0, 150, "Hot water for every pot upstairs."],
  ["Lantern Dock", 0, 0.45, 4, 110, "Where spirits step off their boats."],
  ["Leaf Pantry", 5000, 0.55, 0, 15000, "Leaves are dried, roasted and sorted here."],
  ["Grand Tea Hall", 6e5, 0.5, 16, 64000, "The great pot has never once run dry."],
  ["Paper Rooms", 6e7, 0.62, 110, 5.5e6, "Quiet tables behind sliding screens."],
  ["Steam Kitchen", 3e10, 0.72, 780, 3.1e8, "Dumplings, broth and small sweet things."],
  ["Moon Garden", 1.65e13, 0.85, 5500, 1.1e10, "A garden that only opens at night."],
  ["Teacup Baths", 3.75e14, 1, 38000, 2.3e11, "Soak in a cup big enough for six."],
  ["Cricket Hall", 4.35e15, 1.2, 2.7e5, 3.2e12, "The band plays until the lamps go out."],
  ["Owner's Attic", 1.65e16, 1.4, 1.9e6, 4.8e13, "Madam Tansy counts every coin twice."],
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
  ["Lumi", "Moth", 3.6e5, 3, "I only follow the good lamps."],
  ["Mr. Reed", "Heron", 1.5e5, 1, "Name, please. And your other name."],
  ["Burr", "Pangolin", 5e6, 2, "You can hear when a leaf is ready."],
  ["Chef Inka", "Octopus", 2.9e9, 5, "Eight arms and still not enough spoons."],
  ["Madam Tansy", "Tortoise", 2.1e16, 9, "Slowly, dear. The money is not going anywhere."],
  ["Chirr", "Cricket", 2.6e15, 8, "This next one is about rain."],
  ["Pip", "Teapot", 4.8e7, 4, "Mind the spout!"],
  ["Mikan", "Cat", 1.7e14, 7, "I swept. Please admire it."],
  ["Bram", "Badger", 4.2e12, 6, "No bag too big, no stair too steep."],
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
  // Met at the snow lodge, then at the island house. The last number is the teahouse.
  ["Old Pinewhite", "Snow-cloaked fir", 4, 30, "Mind the snow. It is structural.", 1],
  ["Yubo", "Bathing monkey", 2, 28, "Get in slowly. Get out never.", 1],
  ["Postmaster Ren", "Fox letter carrier", 1, 34, "Nothing for you today. That is good news.", 1],
  ["Mado", "Snow hut", 6, 33, "Come in. Mind your head. It is me.", 1],
  ["Captain Moss-Back", "Sea turtle", 1, 38, "Two hundred years and I still get seasick.", 2],
  ["Roof-Cub", "Lion-dog pup", 2, 40, "I am very frightening. Please check.", 2],
  ["Banyan Elder", "Walking banyan", 4, 42, "Sit under me. That is what I am for.", 2],
  ["Swift-Fin", "Flying fish", 6, 44, "I saw your lamps from the other side of the sky.", 2],
];
const BEFRIEND = [30, 400, 6000, 60000, 500000];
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
  // The last number is the teahouse whose floors open it.
  ["Yuzu", 3, "#f2cf4a", 1],
  ["Black sugar", 3, "#6b4030", 2],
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
  "Snow Lantern", "Winter Toast", "Red Mitten", "Hot Stone", "White Breath", "Chimney Song", "Kitchen Sun", "Long Night",
  "Harbor Green", "Brown Paper Boat", "Salt Plum", "Island Fever", "Slow Wind", "Night Ferry", "Beekeeper's Wave", "Low Tide Moon", "Two Winters",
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
// --- The teahouses ---------------------------------------------------------
// All three have ten floors that work the same way, so helpers and upgrades fit
// any of them. The later ones are wider and deeper, with more side rooms.
// A side room's place counts outward from the middle: -2, -1, 1, 2.
const names = (list, about) => list.map((name, i) => [name, about[i]]);
const lodge = names(
  ["Hearth Cellar", "Snow Gate", "Drying Loft", "Great Hearth Hall", "Quilt Rooms", "Noodle Kitchen", "Bamboo Garden", "Hot Springs", "Drum Hall", "Snow-Viewing Loft"],
  ["Deep under the drifts, the first fire is never let out.", "Stamp your boots. Somebody has swept the step.", "Persimmons and radishes dry here all winter.", "Everyone sits around one great sunken fire.", "Low tables with a quilt and warm coals beneath.", "Broth first, talk later.", "Snow slides off the bamboo with a sigh.", "The steam hides whoever would rather be hidden.", "The drums keep the avalanches polite.", "Nothing to do up here but watch it fall."]);
const isle = names(
  ["Tide Cellar", "Coral Pier", "Sugar Store", "Hall of Sails", "Breeze Rooms", "Harbor Kitchen", "Banyan Garden", "Lagoon Baths", "Three-String Hall", "Sunrise Loft"],
  ["The sea comes in twice a day to turn the wheel.", "Boats tie up against walls of old coral.", "Black sugar, stacked in blocks and guarded from ants.", "The ceiling was sewn from the sails of retired ships.", "Every wall slides open to let the wind through.", "Whatever came in with the boats this morning.", "One tree. It only looks like a forest.", "Warm as the shallows at noon.", "Snakeskin drums and three silk strings.", "The first light in the whole archipelago lands here."]);
const wing = (floor, list) => list.map(([place, kind, name]) => [name, floor, place, kind]);
const lodgeSides = [
  wing(1, [[1, 1, "Boot Room"], [2, 1, "Travelers' Quilts"]]),
  wing(2, [[-1, 2, "Persimmon Store"], [1, 4, "Winter Library"], [-2, 3, "Charcoal Store"], [2, 2, "Radish Loft"]]),
  wing(3, [[-1, 3, "Kettle Room"], [1, 0, "Hearth Corner"], [-2, 0, "Storytellers' Nook"], [2, 5, "Snow Court"]]),
  wing(4, [[-1, 5, "White Pine Court"], [1, 1, "Deep Bedrooms"], [-2, 6, "Quiet Quilts"], [2, 5, "Camellia Court"]]),
  wing(5, [[-1, 2, "Pickle Cellar"], [1, 3, "Steam Laundry"], [-2, 5, "Dumpling Corner"], [2, 2, "Flour Store"]]),
  wing(6, [[-1, 5, "Moss Court"], [1, 4, "Bamboo Library"], [-2, 5, "Heron Court"], [2, 6, "Listening Room"]]),
  wing(7, [[-1, 6, "Cooling Room"], [1, 5, "Lantern Pool"], [-2, 5, "Snow Pool"], [2, 3, "Towel Room"]]),
  wing(8, [[-1, 0, "Drummers' Parlor"], [1, 6, "Drum Loft"], [-2, 5, "Masked Court"], [2, 0, "Clapping Room"]]),
  wing(9, [[-1, 4, "Snow Library"], [1, 5, "Eaves Court"], [-2, 5, "Star Court"], [2, 6, "Owner's Quilt"]]),
].flat();
const isleSides = [
  wing(1, [[1, 1, "Sailors' Bunks"], [2, 1, "Rope Room"], [3, 5, "Net Menders' Court"]]),
  wing(2, [[-1, 2, "Cane Store"], [1, 4, "Chart Library"], [-2, 3, "Boiling House"], [2, 2, "Shell Ginger Store"], [-3, 2, "Salt Store"], [3, 5, "Pineapple Court"]]),
  wing(3, [[-1, 3, "Rain Tank"], [1, 0, "Sailmakers' Corner"], [-2, 0, "Card Tables"], [2, 5, "Hibiscus Court"], [-3, 0, "Harbor View"], [3, 6, "Hammock Room"]]),
  wing(4, [[-1, 5, "Fern Court"], [1, 1, "Mosquito-Net Rooms"], [-2, 6, "Fan Room"], [2, 5, "Shell Court"], [-3, 1, "Guest Boats"], [3, 4, "Letter Library"]]),
  wing(5, [[-1, 2, "Spice Boat"], [1, 3, "Dish Steps"], [-2, 5, "Grill Corner"], [2, 2, "Fish Loft"], [-3, 5, "Noodle Counter"], [3, 3, "Ice House"]]),
  wing(6, [[-1, 5, "Root Court"], [1, 4, "Leaf Library"], [-2, 5, "Firefly Court"], [2, 6, "Shade Room"], [-3, 5, "Swing Court"], [3, 5, "Orchid Court"]]),
  wing(7, [[-1, 6, "Sea Breeze Room"], [1, 5, "Coral Pool"], [-2, 5, "Moon Pool"], [2, 3, "Linen Deck"]]),
  wing(8, [[-1, 0, "Singers' Parlor"], [1, 6, "Tuning Room"], [-2, 5, "Dancers' Court"], [2, 0, "Whistlers' Bench"]]),
  wing(9, [[-1, 4, "Captain's Library"], [1, 5, "Kite Court"], [-2, 5, "Dawn Court"], [2, 6, "Owner's Hammock"]]),
].flat();
const replant = (list, flower) => list.map((u) => u.map((s) => s.replace(/[Cc]herr(y|ies)/, (w, end) => (w[0] === "C" ? flower : flower.toLowerCase()) + (end === "y" ? "" : "s"))));
// Later houses charge more for everything: each floor's opening price, then its
// first upgrade. tests/tea/pacing.mjs checks how many days they take.
const LODGE = [0, 0, 1.8e6, 2.1e8, 2.1e10, 9e11, 1.125e14, 1.95e15, 2.1e16, 3e17],
  LODGE_UP = [52000, 38000, 6.5e5, 1.1e7, 5.8e8, 2.2e10, 4.8e11, 6.7e12, 7.6e13, 8e14],
  ISLE = [0, 0, 3.5e6, 4.2e8, 4.2e10, 3.9e13, 8.1e15, 8.25e16, 6.3e17, 8.55e18],
  ISLE_UP = [1e5, 77000, 1.3e6, 2.2e7, 1.2e9, 3.3e10, 5.8e11, 6.7e12, 7.6e13, 8e14];
const build = (list, open, up) => list.map(([name, about], i) => [name, open[i], rooms[i][2], rooms[i][3], up[i], about]);
const moonNames = ["Starlight Cistern","Cloud Ferry","Silverbud Library","Hall of Orbits","Dream Chambers","Comet Kitchen","Garden of Wishes","Koi Moon Pools","Star Theatre","Dawn Observatory"];
const moonPurpose = [
 "Gather dew from the rings of the moon.", "Welcome spirits from the cloud ferry.", "Keep the night harvest in porcelain jars.",
 "Pour tea around a glowing model of the heavens.", "Let tired travelers rest beneath the stars.", "Steam silver rice cakes for the night market.",
 "Tie a guest’s wish to a flowering branch.", "Warm the pools under the watch of the lantern koi.", "Tell old stories in the light of passing comets.", "Watch the first sunrise above the cloud sea."
];
const moonSides = moonNames.flatMap((_,i)=>i===0?[]:wing(i,(i===1?[1,2,3]:[-3,-2,-1,1,2,3]).map((slot,j)=>[slot,(i+j)%7,["Crescent","Firefly","Lotus","Opal","Gossamer","Meteor"][j]+" "+["Well","Pier","Archive","Court","Suite","Bakery","Grove","Spring","Stage","Dome"][i]])));
const places = [
  { name: "Teahouse Tower", land: "Lantern Cliff", about: "Where it all began: a crooked tower on a sea cliff.", rooms, purpose, upgrades, sides, start: 120, dear: 1 },
  { name: "Snowbell Lodge", land: "The snow country", about: "A huge thatched lodge in a snowy bamboo forest, wider and deeper than the tower.", rooms: build(lodge, LODGE, LODGE_UP), purpose, upgrades: replant(upgrades, "Camellia"), sides: lodgeSides, start: 42000, dear: 350 },
  { name: "Tidesong House", land: "The southern islands", about: "A palace of coral walls and red tiles on a warm lagoon. Watch the tide from the veranda.", rooms: build(isle, ISLE, ISLE_UP), purpose, upgrades: replant(upgrades, "Hibiscus"), sides: isleSides, start: 84000, dear: 700 },
  {name:"Moonlit Spirit Inn", land:"The cloud sea",about:"An inn suspended above the clouds. Follow the koi to the observatory and catch wishes after dark.",rooms:build(moonNames.map((n,i)=>[n,moonPurpose[i]]),ISLE.map(x=>x*1.35),ISLE_UP.map(x=>x*1.35)),purpose:moonPurpose,upgrades:upgrades.map((row,i)=>row.map((_,j)=>["Star brass trim","Moonstone lamps","Restored "+moonNames[i],"Floating wish lights","Constellation canopy","Celestial seal"][j])),sides:moonSides,start:125000,dear:945},
];
module.exports = { places, rooms, purpose, TIERS, MAX, upgrades, helpers, guests, BEFRIEND, leaves, pairs, blends, moods, sideKinds, SIDE_MAX, sides, talents, lessons, ...require("./tales") };
