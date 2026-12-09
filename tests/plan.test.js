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

function budget(app) {
  const p = app.defaultPlan();
  Object.assign(p, { target: 15000, saved: 500, months: 36, income: 1400 });
  p.cats = [
    { id: 'rent', name: 'Rent', amount: 500, maxCut: 0 },
    { id: 'food', name: 'Groceries', amount: 250, maxCut: 0.2 },
    { id: 'eatout', name: 'Cafés and eating out', amount: 120, maxCut: 0.5 },
    { id: 'transport', name: 'Transport', amount: 60, maxCut: 0.2 },
    { id: 'shopping', name: 'Clothes and shopping', amount: 100, maxCut: 0.5 },
    { id: 'fun', name: 'Fun and going out', amount: 80, maxCut: 0.5 },
    { id: 'subs', name: 'Subscriptions', amount: 30, maxCut: 0.5 },
    { id: 'other', name: 'Other', amount: 60, maxCut: 0.3 }
  ];
  return p;
}

test('needed each month: €14,500 left over 36 months is €403', () => {
  const app = loadApp(), p = budget(app);
  assert.strictEqual(app.requiredMonthly(p), 403);
});

test('saving rate: €403 of €1,400 income is 29%', () => {
  const app = loadApp(), p = budget(app);
  assert.strictEqual(app.savingsRate(p), 29);
});

test('cut plan: the €203 gap is shared out as a % of each flexible sector, rent untouched', () => {
  const app = loadApp(), p = budget(app);
  const c = app.cutPlan(p);
  assert.strictEqual(c.gap, 203);
  assert.strictEqual(c.feasible, true);
  const by = id => c.cuts.find(x => x.id === id);
  assert.strictEqual(by('rent').cut, 0);
  assert.strictEqual(by('eatout').pct, 41);
  assert.ok(c.cuts.reduce((a, x) => a + x.cut, 0) >= 203);
});

test('no cuts needed when free money already covers the goal', () => {
  const app = loadApp(), p = budget(app);
  p.months = 100;
  const c = app.cutPlan(p);
  assert.strictEqual(c.gap, 0);
  assert.ok(c.cuts.every(x => x.cut === 0));
});

test('impossible in 12 months: says it needs at least 33 months', () => {
  const app = loadApp(), p = budget(app);
  p.months = 12;
  const c = app.cutPlan(p);
  assert.strictEqual(c.feasible, false);
  assert.strictEqual(c.minMonths, 33);
});

test('logging a month moves the deadline one month closer', () => {
  const app = loadApp(), p = app.defaultPlan();
  p.months = 36;
  app.logMonth(p, 403);
  assert.strictEqual(p.months, 35);
});
