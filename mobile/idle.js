const mult = (g) => 2 ** (g.branch + g.prestige);
const tapValue = (g) => (5 + g.owned[0] * 2) * mult(g);
const levelOf = (g) => 1 + Math.floor(g.owned.reduce((a, b) => a + b, 0) / 5);
const interval = (level) => (level < 2 ? 0 : Math.max(2, 7 - level));

// The same clock drives foreground ticks, resume and offline catch-up.
function payout(g, now, rate) {
  const elapsed = Math.max(0, Math.floor((now - g.time) / 1000));
  const seconds = Math.min(28800, elapsed);
  const period = interval(levelOf(g));
  const progress = seconds + (g.autoSeconds || 0);
  const flushes = period ? Math.floor(progress / period) : 0;
  return {
    elapsed,
    flushes,
    remainder: period ? progress % period : 0,
    amount: seconds * rate(g) + flushes * tapValue(g),
  };
}
module.exports = { mult, tapValue, levelOf, interval, payout };
