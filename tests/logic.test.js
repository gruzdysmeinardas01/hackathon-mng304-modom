const test = require('node:test');
const assert = require('node:assert');
const { loadApp } = require('./load-app');

const f = (app, id) => app.state.factors.find(x => x.id === id);

test('first-job segment: mortgage is a "win here" factor, opening an account is "match the basics"', () => {
  const app = loadApp();
  assert.strictEqual(app.state.segment, 'firstjob');
  assert.strictEqual(app.quadrant(f(app, 'mortgage')), 'win');
  assert.strictEqual(app.quadrant(f(app, 'open')), 'basics');
});

test('changing the customer segment changes what matters', () => {
  const app = loadApp();
  app.setSegment(app.state, 'abroad');
  assert.strictEqual(f(app, 'fx').imp, 5);
  assert.strictEqual(f(app, 'mortgage').imp, 1);
  assert.strictEqual(app.quadrant(f(app, 'mortgage')), 'extra');
});

test('opportunities are ranked by importance times the bank\'s lead', () => {
  const app = loadApp();
  assert.deepStrictEqual(Array.from(app.opportunities(app.state), x => x.id).slice(0, 3), ['mortgage', 'advice', 'tax']);
});

test('no opportunities when fintech is equal or better everywhere', () => {
  const app = loadApp();
  app.state.factors.forEach(x => { x.bank = 2; x.fin = 3; });
  assert.strictEqual(app.opportunities(app.state).length, 0);
  assert.ok(app.warnings(app.state).some(w => w.bias === 'No advantage that matters'));
});

test('threat of new entrants: 4 of 4 yes is high, 2 is medium, 1 is low', () => {
  const app = loadApp();
  assert.strictEqual(app.entrantThreat({ fast: true, cheapSwitch: true, multiApp: true, referrals: true }), 'High');
  assert.strictEqual(app.entrantThreat({ fast: true, cheapSwitch: true }), 'Medium');
  assert.strictEqual(app.entrantThreat({ fast: true }), 'Low');
});

test('copycat warning when the idea builds on something fintech already does better', () => {
  const app = loadApp();
  Object.assign(app.state.idea, { title: 'Our own fast app', factor: 'open', shareable: true });
  const w = app.warnings(app.state).find(w => w.bias === 'Copycat');
  assert.ok(w && w.level === 'stop');
  assert.strictEqual(app.verdict(app.state).key, 'rethink');
});

test('strong opportunity: builds on a bank strength that matters, and people would share it', () => {
  const app = loadApp();
  Object.assign(app.state.idea, { title: 'First Flat Plan', factor: 'mortgage', shareable: true });
  assert.strictEqual(app.verdict(app.state).key, 'strong');
});

test('word-of-mouth warning when nobody would tell a friend', () => {
  const app = loadApp();
  Object.assign(app.state.idea, { title: 'First Flat Plan', factor: 'mortgage', shareable: false });
  assert.ok(app.warnings(app.state).some(w => w.bias === 'No word of mouth'));
  assert.strictEqual(app.verdict(app.state).key, 'promising');
});

test('no verdict until there is an idea', () => {
  const app = loadApp();
  assert.strictEqual(app.verdict(app.state).key, 'open');
});
