// The mini games: which station each starts from, what to do, and the button
// that plays it without touching the picture. Drawn in scenes/spa/stage.mjs,
// except the tea, which is in Play.js, and the puzzles, which are in Puzzles.js.
const games = {
  bath: { about: "Pour to the gold line", station: 0, name: "The perfect bath", icon: "s0", how: "Hold to pour. Let go at the gold line.", button: "Hold to pour", hold: true },
  stones: { about: "Stack them without a fall", station: 1, name: "Sauna stones", icon: "s2", how: "Tap to drop each stone onto the pile.", button: "Drop" },
  rhythm: { about: "Press in time", station: 2, name: "Sore shoulders", icon: "crew", how: "Tap as each ring closes.", button: "Press" },
  garden: { about: "Turn it until the path joins", station: 4, name: "The secret garden", icon: "s4", how: "Turn the garden until the path joins up.", turn: true },
  tea: { about: "Mix a cup your guest will love", station: 5, name: "Tea blending", icon: "tea", how: "Choose two ingredients that suit your guest." },
  towels: { about: "Move the pile, one at a time", puzzle: true, stars: 0, name: "Towel tower", icon: "supplies", how: "Move the whole pile to the last shelf. A big towel can't sit on a smaller one." },
  tins: { about: "Find sets of three", puzzle: true, stars: 1, name: "Tea tins", icon: "tea", how: "Find three tins where each feature is all the same, or all different." },
  pipes: { about: "Join up the warm water", puzzle: true, stars: 2, name: "Frozen pipes", icon: "s3", how: "Turn the pipes until warm water reaches every one." },
  koi: { about: "Wait for the float to dip", station: 7, name: "The quiet pond", icon: "s7", how: "Wait for the float to dip, then tap.", button: "Pull" },
};
// Puzzles open with stars. The rest open with their station.
const canPlay = (g, kind) =>
  games[kind].puzzle ? g.highest > 0 || g.stars >= games[kind].stars : !!g.levels[games[kind].station];
const gameAt = (i) => Object.keys(games).find((k) => games[k].station === i);
module.exports = { games, gameAt, canPlay };
