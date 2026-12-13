/* node sync_macro.js TA_CLE_FRED : écrit les séries FRED dans macro_data.js (le navigateur ne peut pas appeler FRED directement). La clé n'est pas enregistrée. */
const fs = require('fs'), path = require('path'), f = (n) => path.join(__dirname, n), key = process.argv[2] || process.env.FRED_KEY;
if (!key) { console.log('Usage : node sync_macro.js TA_CLE_FRED'); process.exit(1); }
const ids = [...fs.readFileSync(f('app_tabs.js'), 'utf8').split('const FRED = [')[1].split(']];')[0].matchAll(/\['([A-Z0-9_]+)'/g)].map(m => m[1]);
const cache = JSON.parse(fs.readFileSync(f('macro_data.js'), 'utf8').split('window.MACRO_CACHE = ')[1].trim().replace(/;$/, ''));
(async () => {
  for (const id of ids) {
    try {
      const j = await (await fetch(`https://api.stlouisfed.org/fred/series/observations?series_id=${id}&api_key=${key}&file_type=json&observation_start=2023-01-01`)).json();
      cache.fred[id] = j.observations.filter(o => o.value !== '.').map(o => ({ time: Date.parse(o.date + 'T00:00:00Z') / 1000, value: +o.value })); console.log(id, cache.fred[id].length);
    } catch (e) { console.log(id, 'échec', e.message); }
  }
  cache.updated = new Date().toISOString();
  fs.writeFileSync(f('macro_data.js'), '/* généré par sync_macro.js : ne pas modifier à la main */\nwindow.MACRO_CACHE = ' + JSON.stringify(cache) + ';\n');
})();
