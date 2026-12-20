const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const msg = t => { $('msg').textContent = t; };
for (let i = 1; i <= 10; i++) $('maxrec').add(new Option(i, i, false, i === 4));

async function refresh() {
  const d = await api.hubList();
  $('rootpath').textContent = d.root;
  $('srv').checked = d.serverOn;
  if (document.activeElement !== $('maxrec')) $('maxrec').value = d.maxRec;
  $('rows').innerHTML = '';
  for (const c of d.channels) {
    const tr = document.createElement('tr');
    const st = c.state || {};
    const pills = [
      !c.windowOpen ? '<span class="pill warn">fenêtre fermée</span>' : '',
      st.recording ? '<span class="pill rec">● ' + (st.remote ? 'Claude enregistre' : 'enregistre') + '</span>' : '',
      st.auto ? '<span class="pill ok">auto</span>' : '',
      c.duplicate ? '<span class="pill warn" title="Deux canaux filment la même fenêtre">⚠ doublon</span>' : ''
    ].join(' ');
    tr.innerHTML = `<td><b>${esc(c.name)}</b></td>
      <td>${st.sourceName ? esc(st.sourceName) : '<span class="dim">— à choisir dans la fenêtre —</span>'}</td>
      <td>${pills || '<span class="dim">prêt</span>'}</td>
      <td>${c.lease ? '🤖 ' + esc(c.lease.agent) + ' <small>(' + c.lease.idle_s + ' s)</small>' : '<span class="dim">libre</span>'}</td>
      <td>${c.control ? '<span class="pill ok">autorisé</span>' : '<span class="pill">non</span>'}</td>
      <td class="actions"></td>`;
    const act = tr.querySelector('.actions');
    const btn = (label, fn, title) => { const b = document.createElement('button'); b.textContent = label; if (title) b.title = title; b.onclick = fn; act.append(b, ' '); };
    btn('Ouvrir', () => api.hubOpen(c.name), 'Ouvre / ramène la fenêtre de ce canal');
    btn('📂', () => api.hubFolder(c.name), 'Dossier de cet agent');
    btn('▶ Agent', () => api.hubLaunch(c.name), 'Ouvre un terminal Claude Code dans le dossier de ce canal');
    if (c.name !== 'principal') btn('✕', async () => {
      if (confirm(`Retirer le canal « ${c.name} » ? Son dossier et ses images restent sur le disque.`)) { const r = await api.hubRemove(c.name); if (!r.ok) msg(r.error); refresh(); }
    }, 'Retirer ce canal');
    $('rows').appendChild(tr);
  }
}

$('add').onclick = async () => {
  const r = await api.hubAdd($('name').value);
  msg(r.ok ? `Canal « ${r.name} » créé : choisis sa fenêtre dans la nouvelle fenêtre, puis lance son agent (▶ Agent).` : r.error);
  if (r.ok) $('name').value = '';
  refresh();
};
$('name').addEventListener('keydown', e => e.key === 'Enter' && $('add').click());
$('maxrec').onchange = () => api.hubMaxRec(+$('maxrec').value);
$('srv').onchange = async e => {
  const r = await api.hubServer(e.target.checked);
  if (!r.ok) { e.target.checked = false; msg('Serveur impossible : ' + r.error); } else msg(e.target.checked ? 'Serveur local : ' + r.url : 'Serveur arrêté.');
};
$('root').onclick = async () => { const d = await api.hubRoot(); if (d) { msg('Dossier racine : ' + d); refresh(); } };
$('launchall').onclick = () => api.hubLaunch(null);
refresh(); setInterval(refresh, 1500);
