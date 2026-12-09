const test = require('node:test');
const assert = require('node:assert');
const { loadApp } = require('./load-app');

const tipOf = (app, id) => app.state.tips.find(t => t.id === id);

test('finished ETF example: evidence 100, hype 0, verdict buy up to 300', () => {
  const app = loadApp(), t = tipOf(app, 't3');
  assert.strictEqual(app.evidenceScore(t), 100);
  assert.strictEqual(app.hypeScore(t), 0);
  assert.strictEqual(app.verdict(t).key, 'buy');
  assert.strictEqual(app.verdict(t).title, 'Buy, up to €300');
});

test('unchecked TikTok tip with one-sided Stocktwits crowd scores hype above evidence', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  assert.strictEqual(app.evidenceScore(t), 0);
  assert.ok(app.hypeScore(t) > 50);
  const biases = app.warnings(t).map(w => w.bias);
  assert.ok(biases.includes('Herding: the crowd is one-sided'));
  assert.ok(biases.includes('Confirmation bias'));
});

test('confirmation bias warning when all evidence supports the hypothesis', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  t.check.evidence.push({ text: 'x', src: 'report', dir: 'for' });
  const w = app.warnings(t).find(w => w.bias === 'Confirmation bias');
  assert.ok(w && w.level === 'stop');
});

test('bet too big when worst-case loss exceeds what the club can afford', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  Object.assign(t.check.risk, { amount: 300, maxLoss: 50 });
  t.check.risk.cases.worst.chg = -50;
  const w = app.warnings(t).find(w => w.bias === 'Bet too big');
  assert.ok(w);
  assert.match(w.todo, /€100 or less/);
});

test('no probabilities means uncertainty, not risk', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  t.check.risk.noProb = true;
  assert.ok(app.warnings(t).some(w => w.bias === 'Uncertainty, not risk'));
});

test('groupthink when everyone votes the same and nobody argued against', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  for (const m of app.state.club.members) t.check.vote.votes[m] = { choice: 'buy', conf: 90 };
  t.check.vote.revealed = true;
  assert.ok(app.warnings(t).some(w => w.bias === 'Groupthink'));
});

test('hype stronger than evidence means wait 48 hours, even if everyone votes buy', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  for (const m of app.state.club.members) t.check.vote.votes[m] = { choice: 'buy', conf: 90 };
  t.check.vote.revealed = true;
  assert.strictEqual(app.verdict(t).title, 'Wait 48 hours');
});

test('votes from people no longer in the club are not counted', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  t.check.vote.votes = {
    Ana: { choice: 'skip', conf: 60 }, Jonas: { choice: 'skip', conf: 60 },
    Ieva: { choice: 'buy', conf: 60 }, Lukas: { choice: 'buy', conf: 60 }, Matas: { choice: 'buy', conf: 60 },
    Former: { choice: 'skip', conf: 60 }, Former2: { choice: 'skip', conf: 60 }
  };
  const { counts, maj } = app.majority(t.check);
  assert.deepStrictEqual({ ...counts }, { buy: 3, wait: 0, skip: 2 });
  assert.strictEqual(maj, 'buy');
});

test('a former member with 100% confidence does not trigger an overconfidence warning', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  for (const m of app.state.club.members) t.check.vote.votes[m] = { choice: 'wait', conf: 70 };
  for (let i = 0; i < 10; i++) t.check.vote.votes['Former' + i] = { choice: 'buy', conf: 100 };
  t.check.vote.revealed = true;
  assert.ok(!app.warnings(t).some(w => w.bias === 'Overconfidence'));
});

test('a pasted post link tells the app where the tip came from', () => {
  const app = loadApp();
  assert.strictEqual(app.sourceFromUrl('https://www.tiktok.com/@max/video/123'), 'tiktok');
  assert.strictEqual(app.sourceFromUrl('https://vm.tiktok.com/ZMabc/'), 'tiktok');
  assert.strictEqual(app.sourceFromUrl('https://www.instagram.com/reel/abc/'), 'instagram');
  assert.strictEqual(app.sourceFromUrl('https://youtu.be/xyz'), 'youtube');
  assert.strictEqual(app.sourceFromUrl('https://www.youtube.com/shorts/xyz'), 'youtube');
  assert.strictEqual(app.sourceFromUrl('https://www.reuters.com/markets/x'), null);
  assert.strictEqual(app.sourceFromUrl('not a link'), null);
});

test('only http and https links are kept, so a pasted script cannot run', () => {
  const app = loadApp();
  assert.strictEqual(app.safeUrl('https://www.tiktok.com/@max/video/1'), 'https://www.tiktok.com/@max/video/1');
  assert.strictEqual(app.safeUrl('tiktok.com/@max/video/1'), 'https://tiktok.com/@max/video/1');
  assert.strictEqual(app.safeUrl('javascript:alert(1)'), '');
  assert.strictEqual(app.safeUrl(''), '');
});
