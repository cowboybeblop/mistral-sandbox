// Terres Pliées — pliures des modèles en papier.
import * as T from '../lib/three.bundle.js';

/* repère les arêtes pliées d'un modèle : chaque sommet reçoit sa distance aux trois côtés de son triangle (loin si le côté est plat) */
export function plis(g0) {
  const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = p.count, B = new Float32Array(n * 4), E = new Map(), A = new T.Vector3(), Q = new T.Vector3(), C = new T.Vector3(), N = [], key = (i) => Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3), K = []; for (let i = 0; i < n; i++) K.push(key(i));
  const ek = (a, b) => K[a] < K[b] ? K[a] + '|' + K[b] : K[b] + '|' + K[a];
  for (let t = 0; t < n; t += 3) { A.fromBufferAttribute(p, t); Q.fromBufferAttribute(p, t + 1).sub(A); C.fromBufferAttribute(p, t + 2).sub(A); const v = new T.Vector3().crossVectors(Q, C); N.push(v, v.length()); v.normalize(); for (let k = 0; k < 3; k++) { const e = ek(t + (k + 1) % 3, t + (k + 2) % 3); if (!E.has(e)) E.set(e, []); E.get(e).push(t / 3); } }
  for (let t = 0; t < n; t += 3) { const f = t / 3, v = N[f * 2], area = N[f * 2 + 1]; for (let k = 0; k < 3; k++) { const a = t + (k + 1) % 3, b = t + (k + 2) % 3, L = Math.hypot(p.getX(a) - p.getX(b), p.getY(a) - p.getY(b), p.getZ(a) - p.getZ(b)) || 1e-6, o = E.get(ek(a, b)).filter(q => q !== f), fold = !o.length || o.some(q => N[q * 2].dot(v) < .985); for (let q = 0; q < 3; q++) B[(t + q) * 4 + k] = fold ? (q === k ? area / L : 0) : 9; } for (let q = 0; q < 3; q++) B[(t + q) * 4 + 3] = 1 + f % 97; }
  g.setAttribute('aBar', new T.BufferAttribute(B, 4)); return g;
}
