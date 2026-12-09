// Loads the <script> from index.html into a sandbox so its logic can be tested in Node.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadApp() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const js = html.match(/<script>([\s\S]*)<\/script>/)[1];
  const el = () => ({ innerHTML: '', textContent: '', value: '', classList: { add() {}, remove() {} } });
  const ctx = {
    localStorage: { getItem: () => null, setItem() {} },
    document: { addEventListener() {}, querySelector: el, querySelectorAll: () => [], getElementById: () => null },
    location: { origin: 'https://example.test', pathname: '/' },
    window: { scrollTo() {} },
    setTimeout, clearTimeout, URL, Date, Math, JSON, Number, String, Object, Set, isNaN
  };
  vm.createContext(ctx);
  vm.runInContext(js + `
;globalThis.app = {planBoard, realityOf, realisticMonths, tierOf, perksFor, completeChallenge, groupProgress, contribute, balances, leaderboard, defaultSocial, requiredMonthly, savingsRate, cutPlan, monthsToGoal, levelOf, logMonth, rewards, defaultPlan, quadrant, setSegment, opportunities, entrantThreat, substituteThreat, warnings, verdict, example,
  get state(){ return state; }};`, ctx);
  return ctx.app;
}
module.exports = { loadApp };
