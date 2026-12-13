// Usage : node tests/ui_faux_binance.js <dossier app> <dossier captures> [secondes]   (COST=0.003 pour des frais faibles, PHI=0.3 mémoire de la série)
// Test de l'onglet Trade fictif dans Chromium avec un faux Binance (REST + WebSocket), bougies 1s avec mémoire à court terme.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const APP = process.argv[2], OUT = process.argv[3] || '.', WAIT = +(process.argv[4] || 45);
const PHI = +(process.env.PHI || 0.3);

// série déterministe, prolongée à la demande jusqu'à maintenant
const T0 = Math.floor(Date.now() / 1000) - 12000, ser = []; let seed = 42, prev = 0, p = 60000;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const g = () => { let u = 0; for (let k = 0; k < 6; k++) u += rnd(); return (u - 3) / Math.sqrt(0.5); };
function extend(to) {
  while (T0 + ser.length <= to) {
    const r = PHI * prev + 0.0006 * g(); prev = r; const o = p; let hi = o, lo = o, x = o;
    for (let k = 0; k < 8; k++) { x *= 1 + r / 8 + 0.0002 * g(); hi = Math.max(hi, x); lo = Math.min(lo, x); }
    p = x; const v = 2 + 3 * rnd(); ser.push({ t: T0 + ser.length, o, h: hi, l: lo, c: x, v, V: v * (0.5 + 0.3 * Math.tanh(r * 800)) });
  }
}
const arr = (k) => [k.t * 1000, String(k.o), String(k.h), String(k.l), String(k.c), String(k.v), k.t * 1000 + 999, String(k.v * k.c), 10, String(k.V), String(k.V * k.c), '0'];

(async () => {
  const srv = spawn(process.execPath, [path.join(APP, '..', 'serveur.js'), '8123'], { stdio: 'pipe' });
  await new Promise(r => setTimeout(r, 700));
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  const errors = [];
  await ctx.route(u => !/^(localhost|127\.0\.0\.1)$/.test(new URL(u).hostname), async (route) => {
    const u = new URL(route.request().url());
    if (/\/klines$/.test(u.pathname)) {
      const now = Math.floor(Date.now() / 1000); extend(now);
      const lim = Math.min(1000, +(u.searchParams.get('limit') || 500)), end = u.searchParams.get('endTime') ? Math.floor(+u.searchParams.get('endTime') / 1000) : now;
      const hiI = Math.min(ser.length - 1, end - T0), loI = Math.max(0, hiI - lim + 1), out = hiI >= 0 ? ser.slice(loI, hiI + 1).map(arr) : [];
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(out) });
    }
    return route.fulfill({ status: 404, body: 'non simulé' });
  });
  await ctx.routeWebSocket(/binance\.com/, ws => {
    const timer = setInterval(() => {
      const now = Math.floor(Date.now() / 1000); extend(now); const k = ser[now - T0];
      ws.send(JSON.stringify({ stream: 'btcusdt@kline_1s', data: { k: { t: k.t * 1000, o: String(k.o), h: String(k.h), l: String(k.l), c: String(k.c), v: String(k.v), V: String(k.V), n: 10, q: String(k.v * k.c), x: false } } }));
    }, 300);
    ws.onClose(() => clearInterval(timer));
  });
  const page = await ctx.newPage();
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.goto('http://localhost:8123/index.html?symbol=BTCUSDT&tf=1s&market=spot');
  await page.waitForTimeout(2500);
  await page.click('#tabs button[data-t="bot"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + '/bot_avant.png' });
  if (process.env.TACTIC) { await page.click('#btCfgBtn'); await page.selectOption('#btTactic', process.env.TACTIC); await page.click('#btCfgBtn'); }
  if (process.env.COST) { await page.click('#btCfgBtn'); await page.fill('#btCost', process.env.COST); await page.dispatchEvent('#btCost', 'change'); await page.click('#btCfgBtn'); }
  await page.click('#btStart');
  const t0 = Date.now();
  await page.waitForFunction(() => window.BOT && window.BOT.state().R.ready, null, { timeout: 120000 });
  console.log('prêt en', ((Date.now() - t0) / 1000).toFixed(1), 's');
  try { await page.waitForFunction(() => window.BOT.state().acct.pos, null, { timeout: WAIT * 1000 }); await page.waitForTimeout(4000); await page.screenshot({ path: OUT + '/bot_position.png' }); console.log('position ouverte'); } catch (e) { console.log('pas de position dans le délai'); }
  await page.waitForTimeout(WAIT * 1000);
  const st = await page.evaluate(() => { const s = window.BOT.state(); return { pill: document.querySelector('#btPill').textContent, msg: document.querySelector('#btMsg').textContent, trades: s.acct.trades.length, pos: !!s.acct.pos, eq: s.acct.eq, validated: s.R.sum && s.R.sum.validated, hold: s.R.sum && s.R.sum.hold, pct: s.R.sum && s.R.sum.pct, qps: s.R.qps, src: s.R.src, counters: s.R.sum && s.R.sum.counters, log: s.acct.trades.slice(-3).map(t => t.log.map(l => l.text)), poslog: s.acct.pos && s.acct.pos.log.map(l => l.text) }; });
  console.log(JSON.stringify(st, null, 1));
  await page.screenshot({ path: OUT + '/bot_direct.png' });
  await page.screenshot({ path: OUT + '/bot_page.png', fullPage: false });
  await page.evaluate(() => document.querySelector('#btVal').scrollIntoView());
  await page.waitForTimeout(300);
  await page.screenshot({ path: OUT + '/bot_bas.png' });
  await page.click('#btCfgBtn'); await page.evaluate(() => document.querySelector('#tab-bot').scrollTo(0, 0)); await page.waitForTimeout(200);
  await page.screenshot({ path: OUT + '/bot_reglages.png' });
  console.log('erreurs console :', errors.filter(e => !/404|non simulé|Failed to load resource/.test(e)).slice(0, 15));
  await browser.close(); srv.kill(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
