const { createHub } = require('../hub.js');
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const root = fs.mkdtempSync(require('path').join(require('os').tmpdir(), 'hub-'));
const P = 18790;
const req = (method, p, host = `127.0.0.1:${P}`) => new Promise(r => {
  const q = http.request({ host: '127.0.0.1', port: P, path: p, method, headers: { Host: host } }, res => {
    let b = ''; res.on('data', d => b += d); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch {} r([res.statusCode, j, b]); });
  }); q.end();
});
(async () => {
  const hub = createHub(); hub.setRoot(root);
  const calls = [];
  hub.setCommandHandler(async (name, cmd) => { calls.push([name, cmd.action]); return { ok: true, name }; });
  // noms piégés
  for (const bad of ['../x', 'A B', '', 'a/b', '-x', 'x'.repeat(30)]) assert(!hub.addChannel(bad).ok, 'refusé: ' + bad);
  assert(hub.addChannel('agent-1').ok && hub.addChannel('agent-2').ok && hub.addChannel('agent-3').ok);
  assert(!hub.addChannel('agent-1').ok, 'doublon');
  assert(!hub.removeChannel('principal').ok);
  // dossiers + scripts
  for (const n of ['principal', 'agent-1', 'agent-2']) for (const f of ['README_CLAUDE.md', 'CLAUDE.md', 'control.json']) assert(fs.existsSync(path.join(root, 'agents', n, f)), n + '/' + f);
  assert(/agent-2/.test(fs.readFileSync(path.join(root, 'lancer-tous.cmd'), 'utf8')));
  assert((await hub.startServer(P)).ok);
  const tok = n => JSON.parse(fs.readFileSync(path.join(root, 'agents', n, 'control.json'))).token;
  const [t1, t2, t3] = ['agent-1', 'agent-2', 'agent-3'].map(tok);
  assert(t1 !== t2 && t2 !== t3, 'tokens distincts');
  // liste publique sans token
  const [, list, raw] = await req('GET', '/channels');
  assert.equal(list.channels.length, 4); assert(!raw.includes(t1), 'aucun token dans /channels');
  // contrôle désactivé => 403
  assert.equal((await req('POST', `/c/agent-1/capture?token=${t1}`))[0], 403);
  hub.setControl('agent-1', true); hub.setControl('agent-2', true); hub.setControl('agent-3', true);
  // isolation des tokens
  assert.equal((await req('POST', `/c/agent-2/capture?token=${t1}`))[0], 401, 'token agent-1 refusé sur agent-2');
  // bail exclusif
  assert.equal((await req('POST', `/c/agent-1/claim?agent=alice&token=${t1}`))[0], 200);
  const c = await req('POST', `/c/agent-1/claim?agent=bob&token=${t1}`); assert.equal(c[0], 409); assert(/alice/.test(c[1].error));
  assert.equal((await req('POST', `/c/agent-1/capture?agent=bob&token=${t1}`))[0], 409, 'bob ne commande pas le canal d\'alice');
  assert.equal((await req('POST', `/c/agent-1/capture?token=${t1}`))[0], 409, 'sans nom : refusé tant que réservé');
  assert.equal((await req('POST', `/c/agent-1/capture?agent=alice&token=${t1}`))[0], 200);
  assert.equal((await req('POST', `/c/agent-2/claim?agent=bob&token=${t2}`))[0], 200, 'bob prend un autre canal');
  assert.equal((await req('POST', `/c/agent-1/release?agent=bob&token=${t1}`))[0], 409);
  assert.equal((await req('POST', `/c/agent-1/release?agent=alice&token=${t1}`))[0], 200);
  assert.equal((await req('POST', `/c/agent-1/claim?agent=bob&token=${t1}`))[0], 200, 'libre après release');
  // zone : validation côté serveur
  const okc = await req('POST', `/c/agent-3/crop?x=0.1&y=0.2&w=0.8&h=0.7&token=${t3}`); assert.equal(okc[0], 200);
  assert.deepEqual(calls[calls.length - 1][1], 'crop');
  for (const bad of ['x=-1&y=0&w=1&h=1', 'x=0.5&y=0&w=0.9&h=1', 'x=0&y=0&w=0.01&h=1', 'x=a&y=0&w=1&h=1', '']) assert.equal((await req('POST', `/c/agent-3/crop?${bad}&token=${t3}`))[0], 400, 'crop refusé: ' + bad);
  assert.equal((await req('POST', `/c/agent-3/crop?preset=studio&token=${t3}`))[0], 200);
  assert.equal((await req('POST', `/c/agent-3/fullframe?token=${t3}`))[0], 200);
  assert.equal((await req('POST', `/c/agent-1/crop?preset=full&agent=intrus&token=${t1}`))[0], 409, 'crop soumis au bail');
  // limite d'enregistrements simultanés
  hub.setMaxRec(2);
  hub.setState('principal', { recording: true }); hub.setState('agent-2', { recording: true });
  assert.equal((await req('POST', `/c/agent-3/record/start?token=${t3}`))[0], 429);
  hub.setState('agent-2', { recording: false });
  assert.equal((await req('POST', `/c/agent-3/record/start?seconds=5&token=${t3}`))[0], 200);
  // sources prises / doublons
  hub.setState('agent-1', { sourceId: 'window:1:0' }); hub.setState('agent-2', { sourceId: 'window:1:0' });
  assert.equal(hub.takenSources('agent-3')['window:1:0'] !== undefined, true);
  assert(hub.list().filter(x => x.duplicate).length === 2);
  // frames isolées par canal
  hub.store('agent-1').addFrame(Buffer.from('A1')); hub.store('agent-2').addFrame(Buffer.from('B2'));
  assert.equal((await req('GET', '/c/agent-1/latest.jpg'))[2], 'A1'); assert.equal((await req('GET', '/c/agent-2/latest.jpg'))[2], 'B2');
  assert.equal((await req('GET', '/c/agent-1/frames/..%2f..%2fagent-2%2fcontrol.json'))[0], 404);
  assert.equal((await req('GET', '/c/agent-1/status'))[1].lease, 'bob');
  assert.equal((await req('GET', '/c/nope/status'))[0], 404);
  assert.equal((await req('POST', `/c/agent-1/capture?token=${t1}`, 'evil.com:' + P))[0], 403, 'host rebinding');
  // dizaine de canaux
  for (let i = 4; i <= 12; i++) assert(hub.addChannel('agent-' + i).ok);
  assert.equal(hub.list().length, 13);
  // relecture après redémarrage
  const hub2 = createHub(); hub2.setRoot(root); assert.equal(hub2.list().length, 13);
  // port déjà pris par une autre instance -> on prend le suivant, sans toucher à la 1re
  const hubB = createHub(); hubB.setRoot(fs.mkdtempSync(path.join(require('os').tmpdir(), 'hubB-')));
  const rb = await hubB.startServer(P); assert(rb.ok && rb.url.endsWith(String(P + 1)), 'fallback de port: ' + rb.url);
  assert.equal((await req('GET', '/channels'))[1].channels.length, 13, 'la 1re instance répond toujours');
  hubB.stopServer();
  hub.stopServer();
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'agents/agent-1/control.json'))).server_running, false);
  console.log('HUB TESTS OK (13 canaux)');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
