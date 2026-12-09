// Loads the <script> from index.html into a sandbox so its logic can be tested in Node.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function loadApp() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const start = html.indexOf('<script>') + '<script>'.length;
  const end = html.lastIndexOf('</script>');
  const js = html.slice(start, end);
  // Forgiving DOM stub: any property is a no-op function/element, so UI wiring code does not crash in Node.
  const el = () => new Proxy(function () {}, {
    get: (t, k) => k === Symbol.toPrimitive ? () => '' : (k in t ? t[k] : (t[k] = el())),
    set: (t, k, v) => { t[k] = v; return true; },
    apply: () => el()
  });
  const ctx = {
    localStorage: { getItem: () => null, setItem() {} },
    document: { addEventListener() {}, querySelector: el, querySelectorAll: () => [], getElementById: el, body: el(), documentElement: el(), createElement: el },
    location: { origin: 'https://example.test', pathname: '/' },
    window: { scrollTo() {}, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), innerWidth: 400, scrollY: 0 },
    requestAnimationFrame: () => 0, IntersectionObserver: function () { return { observe() {}, unobserve() {}, disconnect() {} }; }, navigator: {},
    setTimeout, clearTimeout, URL, Date, Math, JSON, Number, String, Object, Set, isNaN
  };
  vm.createContext(ctx);
  const exportsCode = ';globalThis.app = {planBoard, realityOf, realisticMonths, tierOf, perksFor, completeChallenge, groupProgress, contribute, balances, leaderboard, defaultSocial, requiredMonthly, savingsRate, cutPlan, monthsToGoal, levelOf, logMonth, rewards, defaultPlan, quadrant, setSegment, opportunities, entrantThreat, substituteThreat, warnings, verdict, example, get state(){ return state; }};';
  vm.runInContext(js + String.fromCharCode(10) + exportsCode, ctx);
  return ctx.app;
}
module.exports = { loadApp };
