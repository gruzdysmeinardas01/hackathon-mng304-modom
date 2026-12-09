const test = require('node:test');
const assert = require('node:assert');
const { loadApp } = require('./load-app');

test('months to goal: €15,000 goal, €500 saved, €300 a month takes 49 months', () => {
  const app = loadApp();
  assert.strictEqual(app.monthsToGoal({ target: 15000, saved: 500, monthly: 300 }), 49);
});

test('months to goal is null when nothing is saved each month', () => {
  const app = loadApp();
  assert.strictEqual(app.monthsToGoal({ target: 15000, saved: 500, monthly: 0 }), null);
});

test('levels follow progress: 0% starter, 30% saver, 60% planner, 80% almost there, 100% goal reached', () => {
  const app = loadApp();
  assert.strictEqual(app.levelOf(0).name, 'Starter');
  assert.strictEqual(app.levelOf(30).name, 'Saver');
  assert.strictEqual(app.levelOf(60).name, 'Planner');
  assert.strictEqual(app.levelOf(80).name, 'Almost there');
  assert.strictEqual(app.levelOf(100).name, 'Goal reached');
});

test('logging a month on plan adds money, grows the streak and gives more XP each time', () => {
  const app = loadApp();
  const p = app.defaultPlan();
  p.saved = 0; p.monthly = 300; p.streak = 0; p.xp = 0;
  app.logMonth(p, 300);
  assert.strictEqual(p.saved, 300); assert.strictEqual(p.streak, 1); assert.strictEqual(p.xp, 15);
  app.logMonth(p, 350);
  assert.strictEqual(p.saved, 650); assert.strictEqual(p.streak, 2); assert.strictEqual(p.xp, 35);
});

test('saving less than planned breaks the streak but still counts the money', () => {
  const app = loadApp();
  const p = app.defaultPlan();
  p.saved = 0; p.monthly = 300; p.streak = 3; p.xp = 0;
  app.logMonth(p, 100);
  assert.strictEqual(p.saved, 100); assert.strictEqual(p.streak, 0); assert.strictEqual(p.xp, 5);
});

test('rewards come from the bank strengths found in the analysis, unlocked at 25, 50 and 75%', () => {
  const app = loadApp();
  const r = app.rewards(app.state, 55);
  assert.deepStrictEqual(Array.from(r, x => x.factor), ['mortgage', 'advice', 'tax']);
  assert.deepStrictEqual(Array.from(r, x => x.unlocked), [true, true, false]);
});
