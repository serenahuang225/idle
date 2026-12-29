// First-time help. A tip shows when `when` is true, until the player has done
// it (`did`) or closed it. Closed tips are saved by ID in `g.tips`.
const game = require("./game");
const { met, present } = require("./wonders");
const { rooms, helpers, guests, keepsakes } = require("./content");
const tips = [
  { id: "upgrade", sign: "up", title: "Make your first upgrade", text: "Guests arrive at the Lantern Dock. Upgrade it to serve more of them and charge more.", go: 1, button: "Show the dock", when: (g) => !g.house && g.cash >= game.cost(g, 1), did: (g) => g.levels[0] + g.levels[1] > 2 },
  { id: "rare", sign: "star", title: "Somebody rare is visiting", text: "Tap the star above them to say hello. Everyone you meet goes in your guest book.", when: (g) => !!present(g) && !met(g), did: (g) => met(g) > 0 },
  { id: "build", sign: "tower", title: "You can build a new floor", text: "Every new floor opens something new. The Leaf Pantry lets you mix your own teas.", go: "floors", button: "Show me", when: (g) => !g.house && g.cash >= rooms[2][1], did: (g) => game.open(g) > 2 },
  { id: "bell", sign: "bell", title: "Try the bell", text: "Ring the big red bell and everyone works three times as fast for " + game.BELL + " seconds.", when: (g) => g.levels[1] >= 3, did: (g) => g.bells > 0 || game.open(g) > 3 },
  { id: "tea", sign: "tea", title: "You can mix a tea", text: "Put two ingredients together to find a new tea. Each one raises all your prices for good.", go: "tea", button: "Mix a tea", when: (g) => g.levels[2] > 0 && g.cash >= game.blendCost(g), did: (g) => g.known.length > 0 },
  { id: "helper", sign: "helpers", title: "You can hire a helper", text: "Put a helper in a room to make it faster and earn more there.", go: "helpers", button: "Meet the helpers", when: (g) => g.levels[2] > 0 && g.cash >= Math.min(...helpers.map((h) => h[2])), did: (g) => g.helpers.some((i) => i !== null) },
  { id: "line", sign: "guests", title: "A line is forming", text: "More guests are coming than you can serve. If the line fills up, they go home and your rating can fall.", go: "rating", button: "See the line", when: (g) => game.crowded(g) && g.line > 0.25, did: (g) => g.house > 0 || game.open(g) > 5 },
  { id: "side", sign: "up", title: "You can fix up a side room", text: "The boarded-up rooms beside each floor give bonuses once they are repaired. Tap one, or find them under a floor.", go: 1, button: "Show me", when: (g) => g.levels[2] > 0 && g.cash >= game.sideCost(g, 0), did: (g) => g.sides.some(Boolean) },
  { id: "train", sign: "star", title: "You can train a helper", text: "Trained helpers work better, and learn something special at levels 5 and 10.", go: "helpers", button: "Show me", when: (g) => g.helpers.some((i, j) => i !== null && g.cash >= game.trainCost(g, j)), did: (g) => g.trained.some((l) => l > 1) },
  { id: "secrets", sign: "lock", title: "The house has secrets", text: "Look around the rooms up close. Some of the small things answer when you tap them.", when: (g) => met(g) > 0 && g.wonders.played > 480, did: (g) => g.wonders.secrets.length > 0 },
  { id: "whale", sign: "whale", title: "The whale brings tips", text: "Tap the guests as they float down from the sky whale. Each one leaves you coins.", when: (g) => !!g.whale, did: (g) => g.counts.tipped > 0 },
  { id: "today", sign: "today", title: "Your first requests are here", text: "Every morning brings three small requests. Finish all three to raise your prices for good.", go: "today", button: "See them", when: (g) => g.levels[2] > 0 && !!g.daily, did: (g) => g.days > 0 || !!g.daily?.list.some((t) => t.paid) },
  { id: "favor", sign: "guests", title: "A guest asks a favor", text: "Someone knows you well enough to ask for something. It opens the way to their last two hearts.", go: "guests", button: "See who", when: (g) => guests.some((_, k) => game.asks(g, k)), did: (g) => g.favors.some(Boolean) },
  { id: "keepsake", sign: "gift", title: "You were given a keepsake", text: "A best friend left you something. Put it on your shelf for a bonus.", go: "guests", button: "See it", when: (g) => keepsakes.some((_, k) => game.friend(g, k) === 5), did: (g) => g.shown.length > 0 },
  { id: "travel", sign: "whale", title: "The whale can take you further", text: "Your tower is built to the top. A bigger teahouse waits in the snow, and this one keeps earning while you are gone.", go: "travel", button: "See where", when: (g) => game.canTravel(g, 1), did: (g) => g.house > 0 || !!g.houses[1] },
];
const tip = (g) => tips.find((t) => t.when(g) && !t.did(g) && !g.tips.includes(t.id)) || null;
const close = (g, id) => (g.tips.includes(id) ? g : { ...g, tips: [...g.tips, id] });
module.exports = { tips, tip, close };
