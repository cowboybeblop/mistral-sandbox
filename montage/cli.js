#!/usr/bin/env node
// CLI de montage, pensée pour Claude : chaque commande renvoie UN objet JSON sur stdout ({ok:true,...} ou {ok:false,error}).
const path = require('path');
const E = require('./engine');

function parseArgs(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2), nx = argv[i + 1];
      if (nx === undefined || (nx.startsWith('--') && !/^--?\d/.test(nx))) opt[k] = true; else { opt[k] = nx; i++; }
    } else pos.push(a);
  }
  return { pos, opt };
}
const reply = (o, code = 0) => { process.stdout.write(JSON.stringify(o, null, 2) + '\n'); process.exit(code); };

const HELP = `montage <commande> [--project montage.json]
  new [--name N] [--size 1920x1080] [--fps 30]     crée le projet
  add <video...> [--at N] [--in s] [--out s]       ajoute des clips (les .webm sont convertis en mp4 propre dans ./media)
  info                                             résumé + timeline (ids, débuts, durées)
  probe <video>                                    durée, taille, audio d'un fichier
  split --at <s>                                   coupe le clip qui est à cet instant de la timeline
  trim <id> [--in s] [--out s]                     garde [in,out] (secondes du fichier source)
  remove <id>      move <id> --to <position>
  speed <id> <0.25-8>      volume <id> <0-4>
  transition <id> <type|none> [--duration 0.5]     fondu enchaîné etc. entre le clip PRÉCÉDENT et <id> (les 2 se chevauchent)
  transitions                                      liste des types de transition
  fade <id> [--in s] [--out s]                     fondu depuis / vers le noir (image + son) au début / à la fin du clip
  undo      redo                                   annuler / rétablir (partagé avec la fenêtre)
  text "Texte" [--start s] [--end s] [--x expr] [--y expr] [--size 64] [--color white]
  untext <id>
  output [--size WxH] [--fps N]
  render <sortie.mp4> [--quality draft|standard|high]   exporte (mp4 H.264/AAC)
  snapshot --at 1.5[,3,...] [--out dossier]        image(s) de la timeline à ces instants
  sheet [--count 12] [--cols 4] [--out planche.jpg]  planche-contact de toute la timeline`;

(async () => {
  const { pos, opt } = parseArgs(process.argv.slice(2));
  const cmd = pos.shift();
  const file = path.resolve(opt.project || 'montage.json');
  if (!cmd || cmd === 'help' || opt.help) { process.stdout.write(HELP + '\n'); process.exit(0); }
  try {
    if (cmd === 'transitions') return reply({ ok: true, transitions: E.TRANSITIONS });
    if (cmd === 'probe') return reply({ ok: true, ...(await E.probe(pos[0])) });
    if (cmd === 'new') {
      const [w, h] = String(opt.size || '1920x1080').split('x').map(Number);
      if (!(w > 0 && h > 0)) throw new Error('--size attendu au format 1920x1080');
      const p = E.newProject(opt.name || 'Montage', [w, h], Number(opt.fps) || 30);
      E.save(file, p, { record: false }); E.resetHistory(file); return reply({ ok: true, project: file, output: p.output });
    }
    const p = E.load(file);
    if (cmd === 'undo' || cmd === 'redo') {
      const r = E[cmd](file), t = E.timeline(r.project);
      return reply({ ok: true, [cmd]: 'fait', total_duration: t.total, clips: t.clips.length, can_undo: r.left_undo, can_redo: r.left_redo });
    }
    const done = extra => { E.save(file, p); const t = E.timeline(p); reply({ ok: true, ...extra, total_duration: t.total, clips: t.clips.length }); };
    switch (cmd) {
      case 'info': return reply({ ok: true, project: file, name: p.name, output: p.output, ...E.timeline(p), texts: p.texts });
      case 'add': {
        if (!pos.length) throw new Error('add <video...>');
        const added = [];
        for (const f of pos) { const c = await E.addClip(p, file, f, { at: opt.at != null && added.length === 0 ? opt.at : undefined, in: opt.in, out: opt.out }); added.push({ id: c.id, src: c.src, duration: c.out - c.in }); }
        return done({ added });
      }
      case 'split': return done(E.split(p, opt.at));
      case 'trim': E.trim(p, pos[0], { in: opt.in, out: opt.out }); return done({ id: pos[0] });
      case 'remove': E.removeClip(p, pos[0]); return done({ removed: pos[0] });
      case 'move': E.moveClip(p, pos[0], opt.to); return done({ moved: pos[0] });
      case 'speed': E.setSpeed(p, pos[0], pos[1]); return done({ id: pos[0], speed: Number(pos[1]) });
      case 'volume': E.setVolume(p, pos[0], pos[1]); return done({ id: pos[0], volume: Number(pos[1]) });
      case 'transition': E.setTransition(p, pos[0], { type: pos[1], duration: opt.duration }); {
        const eff = E.timeline(p).clips.find(x => x.id === pos[0]).transition_in;
        return done({ id: pos[0], transition: eff, ...(eff && eff.duration < eff.requested ? { warning: `durée réduite à ${eff.duration} s (clips trop courts)` } : {}) });
      }
      case 'fade': E.setFade(p, pos[0], { in: opt.in, out: opt.out }); return done({ id: pos[0] });
      case 'text': { const t = E.addText(p, { text: pos[0], start: opt.start, end: opt.end, x: opt.x, y: opt.y, size: opt.size, color: opt.color }); return done({ text: t }); }
      case 'untext': E.removeText(p, pos[0]); return done({ removed: pos[0] });
      case 'output': {
        let w, h; if (opt.size) [w, h] = String(opt.size).split('x').map(Number);
        E.setOutput(p, { width: w, height: h, fps: opt.fps }); return done({ output: p.output });
      }
      case 'render': {
        if (!pos[0]) throw new Error('render <sortie.mp4>');
        const r = await E.render(p, path.resolve(pos[0]), { quality: opt.quality || 'standard', onProgress: f => process.stderr.write(`\rrendu ${Math.round(f * 100)}%`) });
        process.stderr.write('\n'); return reply({ ok: true, ...r });
      }
      case 'snapshot': {
        if (opt.at == null) throw new Error('snapshot --at 1.5[,3,...]');
        const dir = path.resolve(opt.out || path.join(path.dirname(file), 'snapshots')), files = [];
        for (const t of String(opt.at).split(',')) files.push(await E.snapshot(p, t, path.join(dir, `snap-${Number(t).toFixed(2)}s.jpg`)));
        return reply({ ok: true, snapshots: files });
      }
      case 'sheet': return reply({ ok: true, ...(await E.sheet(p, path.resolve(opt.out || path.join(path.dirname(file), 'planche.jpg')), { count: Number(opt.count) || 12, cols: Number(opt.cols) || 4 })) });
      default: throw new Error(`commande inconnue : ${cmd} (voir : montage help)`);
    }
  } catch (e) { reply({ ok: false, error: e.message }, 1); }
})();
