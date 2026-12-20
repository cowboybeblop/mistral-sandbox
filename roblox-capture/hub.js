// Hub multi-agents : N canaux (1 fenêtre de jeu = 1 canal = 1 agent Claude), un seul serveur local.
// Isolation : chaque canal a SON dossier, SON token, SA réservation (bail) et SON interrupteur de contrôle.
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { createStore, atomicWrite } = require('./store');

const NAME_RE = /^[a-z0-9][a-z0-9-]{0,23}$/;   // noms sûrs (pas de ../, pas d'espaces)
const AGENT_RE = /^[\w.-]{1,40}$/;
const LEASE_MS = 120000;                        // un bail expire après 2 min sans commande

function createHub() {
  let root = null, port = 8787, server = null, handler = null, maxRec = 4;
  const channels = new Map();
  const hub = {};

  const folderOf = n => path.join(root, 'agents', n);
  const urlOf = n => `http://127.0.0.1:${port}/c/${n}`;
  const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); };
  const leaseOf = ch => { if (ch.lease && Date.now() - ch.lease.ts > LEASE_MS) ch.lease = null; return ch.lease; };

  // ---------- fichiers lisibles par Claude ----------
  const readme = ch => `# Canal "${ch.name}" - Roblox Capture

Tu es UN agent parmi d'autres. Ce dossier est le tien : ne lis ni n'écris dans les dossiers des autres agents.

## Fichiers (tous dans ce dossier)
- \`latest.jpg\` : la dernière image de ta fenêtre de jeu. Relis-la à chaque fois, elle change en permanence.
- \`frames.json\` : index chronologique (la plus récente est la dernière). \`note\` = message de l'utilisateur à cet instant : sa demande, prioritaire.
  \`reason\` : auto | manuel | note | video.
- \`session-*/frame-XXXX.jpg\` : images précédentes. \`videos/*.webm\` : vidéos (tu ne les lis pas, utilise les images).
- \`control.json\` : adresse + token de TON canal (le token ne marche pas sur un autre canal).

## Réserver le canal (obligatoire avant d'agir, pour ne pas marcher sur un autre agent)
Choisis un nom d'agent unique (ex: \`${ch.name}-1\`), puis (curl) :
- Réserver : \`curl -s -X POST "URL/claim?agent=NOM&token=TOKEN"\` -> 409 si un autre agent l'occupe : ne force pas, change de canal ou attends.
- Garder : toute commande avec \`agent=NOM\` renouvelle le bail ; sinon \`URL/heartbeat\` toutes les ~60 s. Bail perdu après 120 s de silence.
- Libérer en partant : \`curl -s -X POST "URL/release?agent=NOM&token=TOKEN"\`

## Commandes (si l'utilisateur a coché "autoriser Claude à enregistrer" sur CE canal)
URL = ${urlOf(ch.name)}
- \`curl -s URL/status\`
- \`curl -s -X POST "URL/record/start?seconds=30&every=2&agent=NOM&token=TOKEN"\` (max 600 s ; une image toutes les \`every\` s dans frames.json)
- \`curl -s -X POST "URL/record/stop?agent=NOM&token=TOKEN"\`
- \`curl -s -X POST "URL/capture?note=ton+message&agent=NOM&token=TOKEN"\`
- Choisir la zone filmée (recadrage) : 1) \`POST URL/fullframe?...\` écrit \`full.jpg\` = l'image ENTIÈRE de la fenêtre (sans recadrage) ; lis-la.
  2) \`POST "URL/crop?x=0.1&y=0.2&w=0.8&h=0.7&agent=NOM&token=TOKEN"\` (fractions de l'image : x,y = coin haut-gauche, w,h = taille ; ou \`preset=studio|full\`).
  3) \`POST URL/capture\` puis relis latest.jpg pour vérifier que la zone est bonne. Impossible pendant un enregistrement.
Au plus ${maxRec} enregistrements en même temps sur tout le hub : sinon 429, réessaie plus tard.
Liste publique des canaux (sans token) : ${`http://127.0.0.1:${port}/channels`}
`;
  const claudeMd = ch => `# Agent du canal "${ch.name}"
Tu pilotes/observes UNE fenêtre Roblox via l'app Roblox Capture. Dossier de travail = ce dossier.
1. Lis README_CLAUDE.md puis control.json.
2. Réserve le canal (claim) avec un nom d'agent unique. Si 409 : un autre agent l'a, ne force pas.
3. Lis latest.jpg et frames.json, résume en 3 lignes ce que tu vois.
4. Quand l'utilisateur dit "regarde" : relis latest.jpg + frames.json (jamais de mémoire ancienne), compare les 2-3 dernières images.
5. Image floue ou insuffisante : demande-lui F9 / une nouvelle capture plutôt que d'inventer.
6. Plan : constat visuel, problèmes par priorité, étapes courtes, accord de l'utilisateur AVANT toute modification de scripts/fichiers.
7. Reste dans ton dossier : jamais ../ vers les autres agents. Libère le canal (release) en terminant.
`;
  const writeControl = ch => {
    ch.store.writeFile('control.json', JSON.stringify({
      channel: ch.name, url: urlOf(ch.name), token: ch.token,
      server_running: !!server, control_enabled: ch.control,
      note: "Token valable UNIQUEMENT pour ce canal. Voir README_CLAUDE.md."
    }, null, 2));
  };
  const writeChannelFiles = ch => {
    ch.store.writeFile('README_CLAUDE.md', readme(ch));
    ch.store.writeFile('CLAUDE.md', claudeMd(ch));
    writeControl(ch);
  };
  const scriptOf = n => n ? path.join(root, `lancer-${n}.cmd`) : path.join(root, 'lancer-tous.cmd');
  const writeScripts = () => {
    const names = [...channels.keys()];
    for (const n of names) atomicWrite(scriptOf(n), `@echo off\r\ntitle Agent ${n}\r\ncd /d "${folderOf(n)}"\r\nclaude\r\n`);
    atomicWrite(scriptOf(null), '@echo off\r\n' + names.map(n => `start "agent-${n}" /d "${folderOf(n)}" cmd /k claude\r\n`).join(''));
  };
  const writeRoot = () => {
    atomicWrite(path.join(root, 'hub.json'), JSON.stringify({
      channels: [...channels.keys()], port,
      note: 'Un dossier par agent dans agents/. Liste en direct : http://127.0.0.1:' + port + '/channels'
    }, null, 2));
    atomicWrite(path.join(root, 'ORCHESTRATOR.md'), `# Chef d'orchestre (optionnel)
Un agent "chef" peut lancer Claude Code ici (à la racine) pour superviser tous les canaux en LECTURE :
- \`hub.json\` : liste des canaux. \`agents/<nom>/latest.jpg\` et \`frames.json\` : ce que voit chaque agent.
- Vue en direct sans token : ${`http://127.0.0.1:${port}`}/channels
- Il ne commande jamais le canal d'un autre agent sans le réserver (claim) comme tout le monde.
`);
    writeScripts();
  };

  const mkChannel = name => {
    const ch = { name, store: createStore(), token: crypto.randomBytes(16).toString('hex'), control: false, lease: null, state: {} };
    ch.store.setBase(folderOf(name));
    channels.set(name, ch);
    writeChannelFiles(ch);
    return ch;
  };

  // ---------- gestion des canaux ----------
  hub.getRoot = () => root;
  hub.folderOf = n => folderOf(n);
  hub.scriptOf = scriptOf;
  hub.store = n => channels.get(n) && channels.get(n).store;
  hub.setCommandHandler = fn => { handler = fn; };
  hub.setMaxRec = n => { maxRec = Math.min(20, Math.max(1, +n || 4)); channels.forEach(writeChannelFiles); return maxRec; };

  hub.setRoot = (dir, keep = []) => {
    root = dir; fs.mkdirSync(path.join(root, 'agents'), { recursive: true });
    let names = [];
    try { names = JSON.parse(fs.readFileSync(path.join(root, 'hub.json'))).channels || []; } catch {}
    channels.clear();
    for (const n of new Set(['principal', ...names, ...keep])) if (NAME_RE.test(n)) mkChannel(n);
    writeRoot();
    return root;
  };
  hub.addChannel = name => {
    name = String(name || '').trim().toLowerCase();
    if (!NAME_RE.test(name)) return { ok: false, error: 'Nom invalide : 1-24 caractères, a-z 0-9 et tirets (ex: agent-1).' };
    if (channels.has(name)) return { ok: false, error: 'Ce canal existe déjà.' };
    mkChannel(name); writeRoot();
    return { ok: true, name, folder: folderOf(name) };
  };
  hub.removeChannel = name => {
    if (name === 'principal') return { ok: false, error: 'Le canal principal ne peut pas être retiré.' };
    if (!channels.delete(name)) return { ok: false, error: 'Canal inconnu.' };
    writeRoot();           // le dossier et les images restent sur le disque
    return { ok: true };
  };
  hub.setControl = (name, on) => { const ch = channels.get(name); if (ch) { ch.control = !!on; writeControl(ch); } };
  hub.setState = (name, st) => { const ch = channels.get(name); if (ch) ch.state = st || {}; };
  hub.clearState = name => hub.setState(name, {});
  // sources déjà prises par d'AUTRES canaux (pour ne pas filmer deux fois la même fenêtre)
  hub.takenSources = me => {
    const t = {};
    channels.forEach(ch => { if (ch.name !== me && ch.state.sourceId) t[ch.state.sourceId] = ch.name; });
    return t;
  };
  hub.info = () => ({ root, port, serverOn: !!server, maxRec });
  hub.list = () => {
    const count = {};
    channels.forEach(ch => { if (ch.state.sourceId) count[ch.state.sourceId] = (count[ch.state.sourceId] || 0) + 1; });
    return [...channels.values()].map(ch => ({
      name: ch.name, folder: folderOf(ch.name), url: urlOf(ch.name), control: ch.control,
      lease: leaseOf(ch) ? { agent: ch.lease.agent, idle_s: Math.round((Date.now() - ch.lease.ts) / 1000) } : null,
      state: ch.state, duplicate: !!(ch.state.sourceId && count[ch.state.sourceId] > 1)
    }));
  };
  const recordingCount = except => [...channels.values()].filter(c => c.name !== except && c.state.recording).length;

  // ---------- bail exclusif : un seul agent par canal ----------
  function lease(ch, agent, claim) {
    const l = leaseOf(ch);
    if (l && l.agent !== agent) return { ok: false, status: 409, error: agent ? `canal occupé par l'agent "${l.agent}" (libre après ${Math.max(0, Math.round((LEASE_MS - (Date.now() - l.ts)) / 1000))} s sans activité de sa part)` : `canal réservé par "${l.agent}" : ajoute agent=<ton nom> (après claim)` };
    if (!l && claim && !agent) return { ok: false, status: 400, error: 'agent=<nom unique> obligatoire pour réserver' };
    if (!l && agent) ch.lease = { agent, ts: Date.now() };
    else if (l) l.ts = Date.now();
    return { ok: true };
  }

  // ---------- serveur ----------
  async function post(ch, rest, url, req, res) {
    if (!ch.control) return send(res, 403, { ok: false, error: "contrôle désactivé sur ce canal : l'utilisateur doit cocher 'autoriser Claude à enregistrer' dans la fenêtre du canal" });
    const tk = req.headers['x-token'] || url.searchParams.get('token');
    if (tk !== ch.token) return send(res, 401, { ok: false, error: 'token invalide pour ce canal (voir control.json de ton dossier)' });
    const q = url.searchParams;
    const agent = q.get('agent') || '';
    if (agent && !AGENT_RE.test(agent)) return send(res, 400, { ok: false, error: 'agent invalide (lettres, chiffres, . _ - ; 40 max)' });

    if (rest === '/claim' || rest === '/heartbeat') {
      const r = lease(ch, agent, rest === '/claim');
      return send(res, r.ok ? 200 : r.status, r.ok ? { ok: true, agent, lease_seconds: LEASE_MS / 1000 } : r);
    }
    if (rest === '/release') {
      const l = leaseOf(ch);
      if (l && l.agent !== agent) return send(res, 409, { ok: false, error: `ce canal appartient à "${l.agent}"` });
      ch.lease = null; return send(res, 200, { ok: true });
    }
    const cmds = {
      '/record/start': () => ({ action: 'start', seconds: Math.min(600, Math.max(1, +q.get('seconds') || 60)), every: Math.min(60, Math.max(1, +q.get('every') || 2)) }),
      '/record/stop': () => ({ action: 'stop' }),
      '/capture': () => ({ action: 'capture', note: (q.get('note') || '').slice(0, 500) }),
      '/fullframe': () => ({ action: 'fullframe' }),
      '/crop': () => {
        const preset = q.get('preset');
        if (preset === 'studio' || preset === 'full') return { action: 'crop', preset };
        const [x, y, w, hh] = ['x', 'y', 'w', 'h'].map(k => parseFloat(q.get(k)));
        if (![x, y, w, hh].every(Number.isFinite) || x < 0 || y < 0 || w < 0.05 || hh < 0.05 || x + w > 1.001 || y + hh > 1.001)
          return { error: "crop invalide : x,y,w,h en fractions de l'image (0 à 1), w et h >= 0.05, x+w <= 1 et y+h <= 1 ; ou preset=studio|full" };
        return { action: 'crop', x, y, w, h: hh };
      }
    };
    if (!cmds[rest]) return send(res, 404, { ok: false, error: 'commande inconnue' });
    const r = lease(ch, agent, false);
    if (!r.ok) return send(res, r.status, r);
    if (!handler) return send(res, 503, { ok: false, error: 'app non prête' });
    const cmd = cmds[rest]();
    if (cmd.error) return send(res, 400, { ok: false, error: cmd.error });
    if (cmd.action === 'start' && recordingCount(ch.name) >= maxRec)
      return send(res, 429, { ok: false, error: `limite atteinte : ${maxRec} enregistrements simultanés sur le hub, réessaie dans un moment` });
    return send(res, 200, await handler(ch.name, cmd));
  }

  async function get(ch, rest, res) {
    if (rest === '/status') {
      const st = handler ? await handler(ch.name, { action: 'status' }) : {};
      const l = leaseOf(ch);
      return send(res, 200, { ...st, channel: ch.name, control_enabled: ch.control, lease: l ? l.agent : null, videos: ch.store.listVideos() });
    }
    const base = ch.store.getBase();
    let file = null, type = 'application/octet-stream';
    if (rest === '/latest.jpg') { file = path.join(base, 'latest.jpg'); type = 'image/jpeg'; }
    else if (rest === '/frames.json') { file = path.join(base, 'frames.json'); type = 'application/json'; }
    else if (/^\/frames\/session-[\w-]+\/frame-\d+\.jpg$/.test(rest)) { file = path.join(base, rest.slice(8)); type = 'image/jpeg'; }
    if (!file || !fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    fs.createReadStream(file).pipe(res);
  }

  hub.startServer = (p = 8787) => new Promise(resolve => {
    if (server) return resolve({ ok: true, url: `http://127.0.0.1:${port}` });
    const first = p;
    const handle = async (req, res) => {
      try {
        const host = req.headers.host || '';        // anti DNS-rebinding
        if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`) { res.writeHead(403); return res.end('bad host'); }
        const url = new URL(req.url, 'http://x');
        const seg = decodeURIComponent(url.pathname).split('/').filter(Boolean);
        if (!seg.length || seg[0] === 'channels')
          return send(res, 200, { channels: hub.list().map(c => ({ name: c.name, url: c.url, lease: c.lease && c.lease.agent, recording: !!c.state.recording, control: c.control })) });
        const ch = seg[0] === 'c' && channels.get(seg[1]);
        if (!ch) return send(res, 404, { ok: false, error: 'canal inconnu (liste : /channels)' });
        const rest = '/' + seg.slice(2).join('/');
        return req.method === 'POST' ? await post(ch, rest, url, req, res) : await get(ch, rest, res);
      } catch (e) { try { send(res, 500, { ok: false, error: e.message }); } catch {} }
    };
    // Port pris (par une autre instance, ex. celle de Claude) : on essaie le suivant, jamais on ne s'en empare.
    const attempt = n => {
      port = first + n;
      const s = http.createServer(handle);
      s.on('error', e => {
        if (e.code === 'EADDRINUSE' && n < 19) return attempt(n + 1);
        resolve({ ok: false, error: e.message });
      });
      s.listen(port, '127.0.0.1', () => {
        server = s;
        channels.forEach(ch => { ch.token = crypto.randomBytes(16).toString('hex'); writeChannelFiles(ch); });  // nouveaux tokens + bonne adresse
        writeRoot();
        resolve({ ok: true, url: `http://127.0.0.1:${port}` });
      });
    };
    attempt(0);
  });
  hub.stopServer = () => {
    if (!server) return;
    server.close(); server = null;
    channels.forEach(ch => { ch.token = crypto.randomBytes(16).toString('hex'); writeControl(ch); });
  };
  return hub;
}

module.exports = { createHub };
