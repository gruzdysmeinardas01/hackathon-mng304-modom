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
    document: { addEventListener() {}, querySelector: el, querySelectorAll: () => [] },
    location: { origin: 'https://example.test', pathname: '/' },
    window: { scrollTo() {} },
    setTimeout, clearTimeout, URL, Date, Math, JSON, Number, String, Object, Set, isNaN
  };
  vm.createContext(ctx);
  vm.runInContext(js + `
;globalThis.app = {evidenceScore, hypeScore, warnings, verdict, majority, riskCalc, newCheck, example, sourceFromUrl: typeof sourceFromUrl === "function" ? sourceFromUrl : undefined, safeUrl: typeof safeUrl === "function" ? safeUrl : undefined,
  renderCheck, tug, setView(v){ view = v; },
  get state(){ return state; }};`, ctx);
  return ctx.app;
}
module.exports = { loadApp };
