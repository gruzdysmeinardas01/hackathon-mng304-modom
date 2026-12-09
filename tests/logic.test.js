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

function voteAll(t, members, choices) {
  members.forEach((m, i) => { t.check.vote.votes[m] = { choice: choices[i], conf: 60 }; });
  t.check.vote.revealed = true;
}

test('anonymous reveal shows totals but not who voted what', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  voteAll(t, app.state.club.members, ['buy', 'buy', 'wait', 'skip', 'buy']);
  app.setView({ name: 'check', tipId: 't1', step: 3, voter: null });
  const html = app.renderCheck();
  assert.match(html, /Buy 3, wait 1, skip 1/);
  assert.doesNotMatch(html, /% sure/);
});

test('named reveal still possible when the club turns anonymous voting off', () => {
  const app = loadApp(), t = tipOf(app, 't1');
  app.state.club.rules.anonymous = false;
  voteAll(t, app.state.club.members, ['buy', 'buy', 'wait', 'skip', 'buy']);
  app.setView({ name: 'check', tipId: 't1', step: 3, voter: null });
  assert.match(app.renderCheck(), /Buy, 60% sure/);
});

test('club rule: evidence needed to buy can be raised to 80', () => {
  const app = loadApp(), t = tipOf(app, 't3');
  t.check.vote.counter = '';           // evidence 100 -> 92, still above 80
  app.state.club.rules.evidenceToBuy = 80;
  assert.strictEqual(app.verdict(t).key, 'buy');
  t.check.evidence.pop();              // swap the fact against for a weak one: still 92
  t.check.evidence.push({ text: 'weak', src: 'social', dir: 'against' });
  app.state.club.rules.evidenceToBuy = 100;
  const v = app.verdict(t);
  assert.strictEqual(v.key, 'wait');
  assert.match(v.why, /100/);
});

test('club rule: two thirds of votes needed, 3 of 5 is not enough', () => {
  const app = loadApp(), t = tipOf(app, 't3');
  app.state.club.rules.votesToBuy = 'twothirds';
  assert.strictEqual(app.verdict(t).key, 'wait');   // example has 3 buy of 5
  app.state.club.rules.votesToBuy = 'half';
  assert.strictEqual(app.verdict(t).key, 'buy');
});

test('club rule: everyone must vote buy', () => {
  const app = loadApp(), t = tipOf(app, 't3');
  app.state.club.rules.votesToBuy = 'all';
  assert.strictEqual(app.verdict(t).key, 'wait');
  for (const m of app.state.club.members) t.check.vote.votes[m].choice = 'buy';
  assert.strictEqual(app.verdict(t).key, 'buy');
});

test('meter has one zero point: hype 90, evidence 0 shows -90, far left of centre', () => {
  const app = loadApp();
  const html = app.tug(90, 0);
  assert.match(html, /−90/);
  assert.match(html, /left:5%/);       // -100 = 0%, 0 = 50%, +100 = 100%
});

test('meter at the zero point when hype equals evidence', () => {
  const app = loadApp();
  const html = app.tug(40, 40);
  assert.match(html, /left:50%/);
  assert.match(html, />0</);
});

test('meter shows +60 right of centre when evidence leads', () => {
  const app = loadApp();
  const html = app.tug(20, 80);
  assert.match(html, /\+60/);
  assert.match(html, /left:80%/);
});
