// One active goal per track. Keep numeric IDs 0–5 compatible with old saves.
function goalsFor(g) {
  const rooms = [g, ...Object.values(g.rooms)];
  const upgrades = rooms.reduce(
    (sum, r) => sum + r.owned.reduce((a, b) => a + b, 0),
    0,
  );
  const best = Math.max(
    ...rooms.map((r) => r.owned.reduce((a, b) => a + b, 0)),
  );
  const ducks = rooms.reduce((sum, r) => sum + Math.min(3, r.owned[3]), 0);
  const tracks = [
    [
      [0, "Flush 10 times", g.taps, 10, 60],
      [7, "Flush 30 times", g.taps, 30, 200],
      [3, "Flush 100 times", g.taps, 100, 750],
      [8, "Flush 250 times", g.taps, 250, 2000],
    ],
    [
      [1, "Buy 5 upgrades", upgrades, 5, 120],
      [9, "Hire a duck", ducks, 1, 300],
      [10, "Buy 15 upgrades", upgrades, 15, 800],
      [4, "Reach level 6", 1 + Math.floor(best / 5), 6, 2000],
      [11, "Hire 3 ducks", ducks, 3, 5000],
    ],
    [
      [2, "Earn $1,000", g.total, 1000, 250],
      [12, "Open Duck Palace", g.branch + 1, 2, 500],
      [13, "Earn $10,000", g.total, 10000, 1500],
      [5, "Open 3 locations", g.branch + 1, 3, 10000],
      [14, "Open Lava Loo", g.branch + 1, 5, 100000],
      [15, "Reach orbit", g.branch + 1, 7, 1000000],
    ],
    [
      [6, "Find 1 collectible", g.album.length, 1, 40],
      [16, "Auto-flush 5 times", g.automatic, 5, 160],
      [17, "Find 3 collectibles", g.album.length, 3, 400],
      [18, "Auto-flush 50 times", g.automatic, 50, 1250],
      [19, "Collect all 6", g.album.length, 6, 7500],
    ],
  ];
  const repeats = [
    ["Flush", g.taps, 150, 3000],
    ["Buy upgrades", upgrades, 10, 5000],
    ["Earn cash", g.total, 10000000, 500000],
    ["Auto-flush", g.automatic, 100, 6000],
  ];
  return tracks.map((track, slot) => {
    const active = track.find(([id]) => !g.claims.includes(id));
    if (active) return active;
    const [title, value, step, reward] = repeats[slot];
    const round = g.rounds[slot] + 1;
    const baseline = track[track.length - 1][3];
    const target = [baseline, 25, 25000000, 50][slot] + step * round;
    return [
      title + " " + round,
      title + " • Round " + round,
      value,
      target,
      reward * round,
    ];
  });
}
function claimGoal(g, slot, id) {
  const [current, , value, target, reward] = goalsFor(g)[slot];
  if (current !== id || value < target) return g;
  return {
    ...g,
    cash: g.cash + reward,
    ...(typeof id === "number"
      ? { claims: [...g.claims, id] }
      : { rounds: g.rounds.map((n, i) => n + Number(i === slot)) }),
  };
}
module.exports = { goalsFor, claimGoal };
