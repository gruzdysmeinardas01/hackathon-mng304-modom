const test = require('node:test');
const assert = require('node:assert');
const { loadApp } = require('./load-app');

test('membership tier comes from XP earned by saving: Bronze, Silver, Gold, Platinum', () => {
  const app = loadApp();
  assert.strictEqual(app.tierOf(0).name, 'Bronze');
  assert.strictEqual(app.tierOf(120).name, 'Silver');
  assert.strictEqual(app.tierOf(350).name, 'Gold');
  assert.strictEqual(app.tierOf(700).name, 'Platinum');
});

test('higher tiers keep the lower tiers\' perks', () => {
  const app = loadApp();
  const silver = app.perksFor('Silver').length, bronze = app.perksFor('Bronze').length;
  assert.ok(silver > bronze && bronze > 0);
});

test('a weekly challenge gives XP once per week', () => {
  const app = loadApp(), p = { xp: 0, challenges: { week: '2026-W50', done: [] } };
  assert.strictEqual(app.completeChallenge(p, 'nocafe', '2026-W50'), true);
  const xp = p.xp;
  assert.ok(xp > 0);
  assert.strictEqual(app.completeChallenge(p, 'nocafe', '2026-W50'), false);
  assert.strictEqual(p.xp, xp);
});

test('weekly challenges start fresh in a new week', () => {
  const app = loadApp(), p = { xp: 0, challenges: { week: '2026-W50', done: ['nocafe'] } };
  assert.strictEqual(app.completeChallenge(p, 'nocafe', '2026-W51'), true);
  assert.strictEqual(p.challenges.week, '2026-W51');
});

test('group goal progress: €300 of a €600 trip is 50%', () => {
  const app = loadApp();
  assert.strictEqual(app.groupProgress({ target: 600, contributions: { You: 150, Ieva: 100, Jonas: 50 } }), 50);
});

test('contributing adds to the pot and posts a message with a reaction', () => {
  const app = loadApp(), s = { feed: [] }, g = { name: 'Palanga trip', target: 600, contributions: {} };
  assert.strictEqual(app.contribute(s, g, 'You', 40, 'Summer here we come', '🌴'), true);
  assert.strictEqual(g.contributions.You, 40);
  assert.strictEqual(s.feed[0].emoji, '🌴');
  assert.strictEqual(s.feed[0].msg, 'Summer here we come');
  assert.strictEqual(app.contribute(s, g, 'You', 0, '', '🎉'), false);
});

test('group expenses: Ana paid €90 for three, so Ana gets €60 back and the others owe €30', () => {
  const app = loadApp();
  const b = app.balances({ members: ['Ana', 'Jonas', 'You'], expenses: [{ by: 'Ana', amount: 90, what: 'Fuel' }] });
  assert.strictEqual(b.Ana, 60); assert.strictEqual(b.Jonas, -30); assert.strictEqual(b.You, -30);
});

test('progress comparison is opt-in and ranks by consistency, not by money', () => {
  const app = loadApp();
  const friends = [
    { name: 'Ieva', streak: 2, pct: 70, optIn: true },
    { name: 'Jonas', streak: 5, pct: 20, optIn: true },
    { name: 'Lukas', streak: 9, pct: 90, optIn: false }
  ];
  const off = app.leaderboard(friends, { name: 'You', streak: 3, pct: 10, optIn: false });
  assert.deepStrictEqual(Array.from(off, x => x.name), ['Jonas', 'Ieva']);
  const on = app.leaderboard(friends, { name: 'You', streak: 3, pct: 10, optIn: true });
  assert.deepStrictEqual(Array.from(on, x => x.name), ['Jonas', 'You', 'Ieva']);
});

test('my plan leaderboard: ranks by % of own goal, always includes me, hides friends who did not opt in', () => {
  const app = loadApp();
  const friends = [
    { name: 'Ieva', streak: 4, pct: 38, optIn: true },
    { name: 'Jonas', streak: 2, pct: 61, optIn: true },
    { name: 'Lukas', streak: 1, pct: 75, optIn: false }
  ];
  const b = app.planBoard(friends, { name: 'You', streak: 3, pct: 45 });
  assert.deepStrictEqual(Array.from(b, x => x.name), ['Jonas', 'You', 'Ieva']);
});

test('my plan leaderboard: equal % is decided by the longer streak', () => {
  const app = loadApp();
  const b = app.planBoard([{ name: 'Ana', streak: 6, pct: 40, optIn: true }], { name: 'You', streak: 2, pct: 40 });
  assert.deepStrictEqual(Array.from(b, x => x.name), ['Ana', 'You']);
});
