// Seven physical additions in build order. The house special follows the destination.
const levels = [2, 5, 10, 20, 30, 40, 50];
const tracks = [
  "Yuzu baskets|Orange orchard|Citrus cascade|Slice fountain|Twin lime wheels|Blossom spray|Sunburst orange",
  "Birch bundles|Steam chimneys|Copper kettle|Boiler gauge|Firebox doors|Steam pipes|Whistling forge",
  "Basalt stacks|Balance stones|Heated slabs|Quartz pillars|Floating boulders|Amber veins|Gravity arch",
  "Frost shards|Glacier spires|Ice floes|Frozen waterfall|Snow crystals|Polar lights|Ice crown",
  "Rose bouquets|Lotus buds|Lily fans|Giant lotus|Petal curtains|Dew pearls|Blooming heart",
  "Tea tins|Bamboo whisks|Tea bowls|Matcha whisk|Tea leaves|Tea pour|Ceremonial teapot",
  "Soap bottles|Bubble clusters|Bath taps|Bubble blower|Foam clouds|Rainbow suds|Giant rubber duck",
  "Koi jars|Reef fans|Fish tanks|Twin goldfish|Sea grass|Shell pearls|Whale fountain",
  "Cocoa pods|Wafer sticks|Chocolate bars|Fondue tower|Strawberries|Fudge falls|Candy swirl",
  "Cool slices|Cucumber vines|Garden trellis|Slice windmill|Flowering vines|Melon mist|Cucumber hammock",
  "Clay pots|Earth pillars|Mud vents|Clay terraces|Lotus sprouts|Moss cushions|Mud geyser",
  "Polish rack|Brush stands|Manicure lamps|Giant polish|Nail fans|Glitter drops|Diamond vanity",
  "Rolled mats|Prayer lamps|Zen circles|Meditation gong|Incense plumes|Mandala spokes|Solar mandala",
  "Hair tonics|Barber poles|Comb wall|Vanity mirror|Copper curls|Mirror lights|Golden scissors",
  "Honey jars|Dipper posts|Honeycomb|Queen hive|Worker bees|Nectar falls|Queen bee",
  "Amethyst clusters|Moonstones|Crystal blades|Prism gate|Orbiting gems|Star points|Levitating core",
  "Pillow stacks|Dream clouds|Star lanterns|Crescent moon|Night curtains|Shooting stars|Ringed dream planet",
  "Ember pots|Obsidian fangs|Lava channels|Magma cone|Flame vents|Flying cinders|Eruption",
  "Bamboo cups|Fresh shoots|Reed wall|Water spout|Stone basin|Rain chains|Bamboo waterwheel",
  "Coconut cups|Palm grove|Tiki masks|Coconut cabana|Surfboards|Shell garlands|Pineapple beacon",
  "Snowballs|Fir grove|Log walls|Chalet gable|Icicle eaves|Snowfall|Snow bear",
  "Tea lights|Sakura grove|Temple steps|Vermilion gate|Paper lanterns|Petal shower|Festival fan",
  "Perfume urns|Desert palms|Mosaic walls|Hammam dome|Minarets|Hanging gems|Desert sun",
  "Shell cups|Sea fans|Reef wall|Giant clam|Oxygen vents|Pearl bubbles|Mother pearl",
  "Cotton cushions|Cloud towers|Wind chimes|Rainbow bridge|Wing tips|Star rain|Cloud balloon",
  "Fuel cells|Signal masts|Solar panels|Warp portal|Booster pods|Orbiting moons|Starship",
].map((s) => s.split("|"));
const upgrades = (station, place) =>
  tracks[station === 18 ? 18 + place : station];
module.exports = { levels, upgrades };
