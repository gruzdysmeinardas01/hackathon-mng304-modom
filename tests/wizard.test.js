const test = require('node:test');
const assert = require('node:assert');
const { loadApp } = require('./load-app');

test('reality meter: €84 of €590 left after essentials is realistic', () => {
  const app = loadApp(), r = app.realityOf(84, 590);
  assert.strictEqual(r.key, 'realistic'); assert.strictEqual(r.pct, 14);
});
test('reality meter: €250 of €590 is a stretch', () => {
  assert.strictEqual(loadApp().realityOf(250, 590).key, 'stretch');
});
test('reality meter: €403 of €590 is risky (68%)', () => {
  const r = loadApp().realityOf(403, 590);
  assert.strictEqual(r.key, 'risky'); assert.strictEqual(r.pct, 68);
});
test('reality meter: more than what is left is not realistic', () => {
  assert.strictEqual(loadApp().realityOf(700, 590).key, 'unrealistic');
  assert.strictEqual(loadApp().realityOf(100, 0).key, 'unrealistic');
});
test('earliest realistic deadline keeps the monthly need at or under 60% of what is left: 41 months', () => {
  const app = loadApp();
  assert.strictEqual(app.realisticMonths({ target: 15000, saved: 500, income: 1400, essentials: 810 }), 41);
});
test('a new plan starts in the guided setup with essentials of €810', () => {
  const p = loadApp().defaultPlan();
  assert.strictEqual(p.setupDone, false);
  assert.strictEqual(p.essentials, 810);
});

test('one question is enough: €590 left after bills gives the same 41-month realistic deadline', () => {
  const app = loadApp();
  assert.strictEqual(app.realisticMonths({ target: 15000, saved: 500, free: 590 }), 41);
});
