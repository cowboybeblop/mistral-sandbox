// nuanceurs.js — énergie en dégradés continus : bruit précalculé, déformé, qui défile d'un nombre entier de tours par boucle.
// Une couche d'énergie = un bloc GLSL « forme » qui dit où est l'énergie (e), dans quel sens elle coule (s) et où est le cœur (k).
export const COMMUN = `
precision highp float;
uniform float ph, pls, force; uniform vec3 T0, T1, T2, T3; uniform sampler2D bruit, prof; uniform vec2 ecran;
const float PI = 3.14159265, TAU = 6.2831853;
float h1(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
vec4 N(vec2 p){ return textureLod(bruit, p, 0.); }
vec2 pol(vec2 p, vec2 c){ p -= c; return vec2(atan(p.x, p.y) / TAU * 24., length(p)); } // angle (24 = un tour) et rayon
float trait(float d, float l){ float w = fwidth(d); return smoothstep(l + w, l - w * .2, abs(d)) + .35 * exp(-abs(d) / (l * 5. + .02)); }
// distance au bord des cellules : fractures
float cellule(vec2 p){ vec2 i = floor(p), f = fract(p), mg, mr; float m = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), c = i + g, r = g + .15 + .7 * vec2(h1(dot(c, vec2(7.13, 3.71))), h1(dot(c, vec2(2.37, 9.17)) + 5.)) - f; float d = dot(r, r); if (d < m) { m = d; mr = r; mg = g; } } m = 9.;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { vec2 g = mg + vec2(x, y), c = i + g, r = g + .15 + .7 * vec2(h1(dot(c, vec2(7.13, 3.71))), h1(dot(c, vec2(2.37, 9.17)) + 5.)) - f; if (dot(mr - r, mr - r) > 1e-4) m = min(m, dot(.5 * (mr + r), normalize(r - mr))); } return m; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float seg(vec2 p, vec2 a, vec2 b){ vec2 q = p - a, d = b - a; return length(q - d * clamp(dot(q, d) / dot(d, d), 0., 1.)); }
float boite(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
// distance au corps, vue de face
float corps(vec2 p){ p.x = abs(p.x); float d = boite(p - vec2(0., 4.72), vec2(.6), .3); d = min(d, boite(p - vec2(0., 3.15), vec2(.97, .97), .15));
  d = min(d, min(seg(p, vec2(1.45, 3.7), vec2(1.8, 2.75)), seg(p, vec2(1.8, 2.75), vec2(1.95, 1.7))) - .47); return min(d, min(seg(p, vec2(.5, 2.1), vec2(.74, 1.2)), seg(p, vec2(.74, 1.2), vec2(.86, .3))) - .48); }
// la matière s'efface en douceur quand elle touche le corps
float douce(float z, float ep){ float c = texture2D(prof, gl_FragCoord.xy / ecran).r; return smoothstep(0., ep, c - z); }
float corpsla(){ return step(texture2D(prof, gl_FragCoord.xy / ecran).r, 900.); }
`;
export const VS_PLAN = `varying vec2 vP, vUv; varying float vZ; uniform vec4 cadre; void main(){ vUv = uv; vP = vec2((uv.x - .5) * cadre.x, uv.y * cadre.y + cadre.z); vec4 q = modelViewMatrix * vec4(position, 1.); vZ = -q.z; gl_Position = projectionMatrix * q; }`;
const BORD = `float bord = smoothstep(.0, .13, vUv.x) * smoothstep(1., .87, vUv.x) * smoothstep(1., .86, vUv.y) * smoothstep(0., .05, vUv.y);`;
// V = vitesses entières (large, moyen, filaments) ; TU = (torsion large, torsion fine, érosion, finesse des filaments)
export const FLUX = forme => COMMUN + `uniform vec4 V, TU, G; varying vec2 vP, vUv; varying float vZ;
${forme}
void main(){ vec2 s, p0 = vP; if (V.w > .5) p0.x = abs(p0.x); float e, k = 0.; forme(p0, s, e, k);
  vec2 a = N(vec2(s.x / 24., s.y * .028 - ph * V.x)).rb - .5, b = N(vec2(s.x * 3. / 24. + a.x * .35, s.y * .062 - ph * V.y)).br - .5;
  float ap = G.y; vec2 w = a * TU.x + b * TU.y; forme(p0 + w * ap * smoothstep(-.5, 4., abs(s.y)), s, e, k); vec2 q = s + w * .6;
  float n = N(vec2(q.x * 4. / 24., q.y * .05 - ph * V.y)).r, f = N(vec2(q.x * TU.w / 24., q.y * .042 - ph * V.z)).g, g = N(vec2(q.x * 3. / 24., q.y * .2 - ph * V.z * 2.)).a;
  float d = clamp(e + (n - .5) * TU.z + (g - .5) * .16 * TU.z, 0., 1.), I = d * d * (3. - 2. * d); ${BORD} I *= bord;
  float fi = pow(f, 3.5), fin = pow(f, 9.);
  float nn = n * n; vec3 c = T1 * I * (.10 + 1.5 * nn) + T2 * I * I * (.02 + 2.2 * fi) * (.35 + k) + T3 * (fin * I * I * (.5 + 1.4 * k) + k * k * I * (.05 + .9 * fi));
  float o = I * G.x * douce(vZ, G.z); if (G.w > .5) o *= 1. - corpsla() * .92 * smoothstep(1.2, 2.6, vP.y);
  o *= force * pls; gl_FragColor = vec4(c * o, min(o, 1.) * .28); }`;
// fumée sombre : masque la lumière derrière elle, ses bords prennent un peu de teinte
export const FUMEE = forme => COMMUN + `uniform vec4 V, TU, G; varying vec2 vP, vUv; varying float vZ;
${forme}
void main(){ vec2 s, p0 = vP; if (V.w > .5) p0.x = abs(p0.x); float e, k = 0.; forme(p0, s, e, k);
  vec2 a = N(vec2(s.x / 24., s.y * .02 - ph * V.x)).rb - .5, b = N(vec2(s.x * 3. / 24. - a.y * .4, s.y * .05 - ph * V.x)).br - .5; vec2 w = a * TU.x + b * TU.y; forme(p0 + w, s, e, k); vec2 q = s + w * .8;
  float n = N(vec2(q.x * 2. / 24., q.y * .045 - ph * V.y)).r, m = N(vec2(q.x * 5. / 24. + n * .3, q.y * .11 - ph * V.y * 2.)).b;
  float d = smoothstep(.0, .75, e + (n - .5) * TU.z + (m - .5) * .5); ${BORD} d *= bord * G.x * douce(vZ, 1.5); float lis = smoothstep(.5, .85, m) * (1. - d) * d * 4.;
  vec3 c = T0 * (.5 + .8 * m) + T1 * (lis * .22 + k * .5) * TU.w; gl_FragColor = vec4(c * d, d); }`;
// plan libre : un bloc GLSL « vec4 effet(vec2 p, vec2 u) » qui rend couleur et opacité (opacité 0 = lumière pure)
export const LIBRE = effet => COMMUN + `uniform vec4 V, TU, G; varying vec2 vP, vUv; varying float vZ;
${effet}
void main(){ vec4 r = effet(vP, vUv); gl_FragColor = r * force * (G.z > 0. ? douce(vZ, G.z) : 1.); }`;
// ——— volumes : métal sombre et matière spectrale
export const VS_VOL = `varying vec3 vN, vW, vO, vL; varying vec2 vUv; varying float vZ; void main(){ vUv = uv; vO = position; vL = normal; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vec4 q = viewMatrix * w; vZ = -q.z; gl_Position = projectionMatrix * q; }`;
const VOL = COMMUN + `varying vec3 vN, vW, vO, vL; varying vec2 vUv; varying float vZ; uniform vec4 G, V; `;
export const METAL = (emi = '', av = '') => VOL + av + `
vec3 ciel(vec3 r){ float h = r.y; vec3 c = mix(vec3(.012, .013, .018), vec3(.10, .105, .125), smoothstep(-.1, .9, h)); c += vec3(.95, .95, 1.) * smoothstep(.80, .97, dot(r, normalize(vec3(-.55, .62, .56)))) * 1.1; c += vec3(.5) * smoothstep(.86, .98, dot(r, normalize(vec3(.8, .25, .5)))) * .5;
  c += (T1 * .8 + T2 * .5) * smoothstep(.1, -.9, h) * .7 * pls; c += T2 * smoothstep(-.2, -1., r.z) * .5 * pls; return c; }
vec3 emission(vec3 o, vec2 u, vec3 n){ vec3 e = vec3(0.); ${emi} return e; }
void main(){ vec3 n = normalize(vN), E = normalize(cameraPosition - vW); if (dot(n, E) < 0.) n = -n; float us = N(vO.xy * .13 + vO.z * .11).b, gr = N(vO.xy * .9 + vO.z * .7).a; n = normalize(n + (vec3(us, gr, us) - .5) * vec3(.14, .03, .14));
  float fr = pow(1. - max(dot(n, E), 0.), 4.); vec3 c = ciel(reflect(-E, n)) * mix(.42, 1.1, fr) * (.55 + .7 * us) + vec3(.012); c += T1 * fr * .7 * pls; c += emission(vO, vUv, normalize(vL));
  if (G.y > 0.) { float l = max(dot(n, normalize(vec3(-.45, .72, .62))), 0.); c = mix(c, vec3(.05, .046, .045) * (.25 + 1.6 * l) * (.5 + us) + (T1 * .5 + T2 * .2) * max(-n.y * .7 + .3, 0.) * .35 * pls, G.y) + emission(vO, vUv, normalize(vL)) * G.y; } float a = G.x; gl_FragColor = vec4(c * a, a); }`;
export const SPECTRE = (emi = 'e = 0.;', av = '') => VOL + av + `
void main(){ vec3 n = normalize(vN), E = normalize(cameraPosition - vW); float fr = pow(1. - abs(dot(n, E)), 1.6), e = 0., mm = 1.; vec3 o = vO; vec2 u = vUv; ${emi}
  float a = N(vec2(vW.x * .06 + vW.z * .05, vW.y * .05 - ph)).r, f = N(vec2(vW.x * .16 + a * .3, vW.y * .07 - ph)).g, m = smoothstep(G.y, G.y + .3, a + G.z) * mm;
  float l = (fr * .85 + .10 + e) * (.45 + 1.1 * f) * m; vec3 c = T1 * l + T2 * l * l * .9 + T3 * pow(l, 3.) * .5; float oc = m * G.w * (.35 + .65 * fr); c = c * G.x * force * pls + T0 * oc; gl_FragColor = vec4(c, oc); }`;
export const SOL = COMMUN + `varying vec2 vP; uniform vec4 L; uniform float creux; void main(){ float r = length(vP); vec4 b = N(vP * .05), g = N(vP * .31); vec3 a = vec3(.040, .041, .048) * (.62 + .5 * b.r + .35 * g.a);
  vec2 q = vP + (b.rb - .5) * .25; vec2 j = abs(fract(rot(.4) * q / 3.6) - .5); float jo = smoothstep(.5, .487, max(j.x, j.y)); a *= mix(.45, 1., jo);
  float om = exp(-r * r * .22); vec3 lum = (T1 * .8 + T2 * .35) * exp(-r * L.x) * L.y * pls * (.6 + .8 * b.b); vec3 c = a * (1. - .7 * om) + a * lum * 9. + lum * .035; float fo = smoothstep(17., 5., r); gl_FragColor = vec4(c * fo, fo); }`;
export const FOND = COMMUN + `varying vec2 vUv; void main(){ vec2 p = (vUv - vec2(.5, .44)) * vec2(1.05, 1.); float r = length(p); vec3 c = mix(vec3(.062, .066, .080), vec3(.010, .011, .015), smoothstep(.0, .72, r)); c += (N(vUv * .35).r - .5) * .010; c = mix(c, c * (.55 + T1 * 1.4), .4); gl_FragColor = vec4(c, 1.); }`;
export const CORPS = VOL + `uniform vec4 L; void main(){ vec3 n = normalize(vN), E = normalize(cameraPosition - vW); float cle = max(dot(n, normalize(vec3(-.45, .72, .62))), 0.), fr = 1. - max(dot(n, E), 0.); float gr = N(vO.xy * .5 + vO.z * .4).a;
  vec3 al = vec3(.085, .084, .095) * (.90 + .2 * gr); float de = .55 + .45 * smoothstep(.3, 5., vW.y); vec3 c = al * (.12 + .10 * n.y + 1.35 * cle * cle) * de * (1. - .35 * smoothstep(-.5, 2., vW.x)); c += al * .5 * (T1 + T2) * max(abs(n.x) - .2, 0.) * 6. * L.z * pls; vec3 H = normalize(normalize(vec3(-.45, .72, .62)) + E); c += vec3(.10) * pow(max(dot(n, H), 0.), 28.);
  float bas = max(-n.y * .6 + .35, 0.) * exp(-vW.y * .38), cote = pow(fr, 2.2); vec3 au = T1 * .8 + T2 * .45; float fl = .8 + .4 * N(vec2(vW.x * .08, vW.y * .06 - ph * 2.)).r; c += au * (al * 9. * bas + cote * .62) * L.z * pls * fl; c += T3 * pow(fr, 5.) * .35 * L.z * pls; gl_FragColor = vec4(c, 1.); }`;
// traits de braise : cœur net, bord doux
export const BRAISE = COMMUN + `varying vec3 vC; varying vec2 vQ; varying float vA, vZ; void main(){ vec2 q = vQ; float d = max(0., 1. - length(q)); float l = pow(d, 1.6) * 1.2 + pow(d, 5.) * 2.; gl_FragColor = vec4(mix(T2, T3, d * d) * l * vA * force * douce(vZ, .4), 0.); }`;
export const RUBAN = (effet = '') => COMMUN + `uniform vec4 V, TU, G; varying vec2 vUv; varying float vZ, vF, vK; void main(){ vec2 u = vUv; float y = u.y * 2. - 1.; float o = textureLod(bruit, vec2(u.x * .4 * G.y, u.y * .10 + .3) - vec2(ph * V.x, 0.), 4.).r; float yy = u.y + (o - .5) * .5;
  float f = textureLod(bruit, vec2(u.x * .16 * G.y - ph * V.x, yy * TU.y), 2.).g, n = textureLod(bruit, vec2(u.x * .5 * G.y - ph * V.x, yy * .3), 4.).r; float l = smoothstep(1., .35, abs(y) + (n - .5) * .5) * smoothstep(0., .22, u.x) * smoothstep(1., .72, u.x);
  float pli = .35 + .65 * vF; vec3 c = T1 * l * (.25 + .9 * n) + T2 * l * (pow(f, 2.5) * .95 + .16 * n) + T3 * l * (pow(f, 8.) * 1.3 + pow(1. - vF, 5.) * .35); ${effet} float a = l * TU.x; gl_FragColor = vec4(c * pli * G.x * force * pls + T0 * a, a) * douce(vZ, .9) * vK; }`;
export const FINAL = COMMUN + `uniform sampler2D tDiffuse; uniform vec4 L; varying vec2 vUv; void main(){ vec2 u = vUv; vec2 q = (u - vec2(.5, .45)) * vec2(1., 1.); float m = exp(-dot(q * vec2(3.2, 2.), q * vec2(3.2, 2.))); vec2 w = N(vec2(u.x * .9, u.y * .7 - ph)).rb - .5; float c0 = step(texture2D(prof, u).r, 900.);
  u += w * .010 * m * L.w * (1. - c0); vec3 c = texture2D(tDiffuse, u).rgb; c *= 1.25; float l = max(c.r, max(c.g, c.b)); float t = pow(l, 1.12) * (1. + l * .05) / (1. + pow(l, 1.12) * .80); c *= t / max(l, 1e-4); c = mix(vec3(dot(c, vec3(.3, .55, .15))), c, .88); c = mix(c, vec3(t), smoothstep(.62, 1.1, t) * .75);
  c *= 1. - .35 * dot(vUv - .5, vUv - .5) * 2.; c = pow(max(c, 0.), vec3(1. / 2.2)); c += (h1(dot(gl_FragCoord.xy, vec2(.7131, 1.137))) - .5) / 255. * 2.; gl_FragColor = vec4(c, 1.); }`;
