// glsl.js — textures 2D animées, dessinées par formule. Tout boucle sur la phase ph (0 → 1).
// Sortie de chaque effet : vec4(couleur, opacité). « add » règle le mélange : 0 = peinture opaque, 1 = lumière pure.
export const TETE = `
precision highp float;
uniform float ph, alpha, add, boost, seed, niv; uniform vec3 c0, c1, c2, c3; uniform vec4 A, B; uniform sampler2D tex;
varying vec2 vUv;
const float PI = 3.14159265, TAU = 6.2831853;
float h1(float n){ return fract(sin(n * 12.9898 + seed * 3.17) * 43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + seed * 7.31) * 43758.5453); }
float pn(vec2 p, vec2 per){ vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); vec2 a = mod(i, per), b = mod(i + 1., per);
  return mix(mix(h2(a), h2(vec2(b.x,a.y)), f.x), mix(h2(vec2(a.x,b.y)), h2(b), f.x), f.y); }
float fbm(vec2 p, vec2 per){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * pn(p, per); p *= 2.; per *= 2.; a *= .5; } return s / .9375; }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
// peinture façon dessin animé : contour d'encre, corps, clair, cœur fin
vec4 cel(float f, float bas){ float e = min(fwidth(f) * 1.1 + .004, .09);
  vec3 c = mix(c0, mix(c1, c0, bas), smoothstep(.09 - e, .09 + e, f)); c = mix(c, c1, smoothstep(.2 - e, .2 + e, f) * .75);
  c = mix(c, c2, smoothstep(.40 - e, .40 + e, f)); c = mix(c, c3, smoothstep(.70 - e, .70 + e, f)); return vec4(c, smoothstep(0., e * 2., f)); }
`;
export const FIN = `void main(){ vec4 r = effet(vUv); float a = clamp(r.a * alpha, 0., 1.); gl_FragColor = vec4(r.rgb * boost * a, a * (1. - add)); }`;
export const EFFETS = {
  // image dessinée : A.x = part de c1 dans la teinte (0 = couleurs d'origine)
  image: `vec4 effet(vec2 u){ vec4 t = texture2D(tex, u); if (t.a > 0.) t.rgb /= max(t.a, .001); return vec4(mix(t.rgb, t.rgb * c1, A.x), t.a); }`,
  // aura de combat : un œuf de lumière hérissé de langues pointues qui filent vers le haut. Unités : l'image fait 15 × 15.
  // A = (hauteur, demi-largeur, longueur des langues, tours) B = (ondulation, zigzag, symétrie 0/1, 1 = calque de devant)
  ki: `float ov(float y){ float t = clamp(y / A.x, 0., 1.); return A.y * (t < .3 ? mix(.66, 1., sin(t / .3 * PI * .5)) : pow(max(0., 1. - pow((t - .3) / .7, 1.7)), .85)); }
  float lame(vec2 q, vec2 b, float ang, float L, float w, float s, float on){ vec2 d = rot(ang) * (q - b); float t = d.y / L; if (t < -.15 || t > 1.) return -1.; float tt = max(t, 0.);
    d.x += sin(tt * 4.2 - TAU * on) * B.x * tt * L * .16 + (abs(fract(tt * 3. + on) - .5) - .25) * B.y * tt * L * .4; d.x -= s * tt * tt * L * .16; return w * pow(1. - tt, .8) * smoothstep(-.15, .12, t) - abs(d.x); }
  vec4 effet(vec2 u){ vec2 p = vec2((u.x - .5) * 15., u.y * 15. - .5); float n = pn(vec2(p.x * 1.3, p.y * .8 - ph * 8.), vec2(64., 8.)); vec2 q = p; if (B.z > .5) q.x = abs(q.x);
    q.x += (n - .5) * .3 * B.x; float d = min(ov(q.y) - abs(q.x), q.y + .12 + .25 * cos(q.x * 1.1));
    if (B.w > .5) { d = -1.; for (float i = 0.; i < 13.; i++) { float r = h1(i + 7.), r2 = h1(i + 51.), x = B.z > .5 ? i / 12. : (i + r * .6) / 6.3 - 1., v = fract(ph * A.w * 2. + r2); // devant : petites flammes au ras des pieds
      d = max(d, lame(q, vec2(x * A.y * .95, -.3 + .6 * x * x), x * .3, (1.1 + 1.6 * r) * (.7 + .5 * abs(x)) * (.35 + .65 * smoothstep(0., .4, v) * smoothstep(1., .5, v)), .42 + .2 * r2, sign(x), r + ph * 2.)); } }
    else for (float i = 0.; i < 38.; i++) { float r = h1(i + 2.), r2 = h1(i + 41.), s = B.z > .5 ? 1. : (mod(i, 2.) < .5 ? 1. : -1.), v = fract((i + .5 * r) / 38. + ph * A.w), y = v * v * A.x * .4 + v * A.x * .46 - .1;
      float vie = smoothstep(0., .1, v) * smoothstep(1., .84, v), L = A.z * (.55 + .75 * r) * vie; if (L < .05) continue;
      d = max(d, lame(q, vec2(s * (ov(y) - .3 * smoothstep(0., .4, v)), y), s * mix(1.02, -.12, smoothstep(0., .95, v)), L, .3 + .34 * r2 * vie, s, r + ph * 2.)); }
    if (B.w < .5) for (float i = 0.; i < 7.; i++) { float s = (i - 3.) / 3., r = h1(i + 77.); if (B.z > .5) { if (i > 3.) break; s = i / 3.; } float a = 1. - abs(s);
      float L = A.z * (1. + 1.05 * a) * (.86 + .22 * sin(TAU * (ph * (A.w + floor(r * 2.)) + r))); d = max(d, lame(q, vec2(s * A.y * .62, A.x * (.5 + .16 * a)), s * .2, L, .42 + .36 * a, 0., r + ph * 2.)); }
    if (d < 0.) return vec4(0.); float e = fwidth(d) * 1.1 + .01, fil = pn(vec2(q.x * 3.4 + (n - .5) * 1.5, p.y * .55 - ph * 8.), vec2(64., 8.));
    float dd = d + (fil - .5) * .5 * smoothstep(.1, .5, d); vec3 c = mix(c0, c1, smoothstep(.07 - e, .07 + e, d)); c = mix(c, c2, smoothstep(.24 - e, .24 + e, dd)); c = mix(c, c3, smoothstep(.6 - e, .6 + e, dd));
    float creux = smoothstep(.7, 1.7, d), a = mix(1., .3, creux); c = mix(c, c2, creux * .85); float trait = smoothstep(.66, .72, fil) * creux; c = mix(c, c3, trait); a = mix(a, .8, trait); if (B.w > .5) a *= smoothstep(-.42, .35, p.y - .6 * q.x * q.x / (A.y * A.y)); return vec4(c, a * smoothstep(0., e * 1.5, d)); }`,
  // flammes en langues : A = (nb de langues, largeur, bruit, tours de montée) B = (écart, ondulation, creux au centre, pointe)
  flammes: `vec4 effet(vec2 u){ float x = u.x * 2. - 1., x0 = x, y = (u.y - .085 * x * x / max(B.x * B.x, .1)) / (1. - .085), f = -1.; if (y < 0.) return vec4(0.);
    float k = A.w, n = fbm(vec2(x * 5., y * 4. - ph * 8. * k), vec2(64., 8.)), n2 = pn(vec2(x * 30. + n * 6., y * 5. - ph * 8. * k), vec2(256., 8.));
    x += (n - .5) * .24 * smoothstep(.04, .5, y);
    for (float i = 0.; i < 26.; i++) { float fin = step(A.x, i); if (i >= A.x * 2.) break; float j = i - fin * A.x, s = (j + .5 + fin * .5) / A.x * 2. - 1.; if (abs(s) > 1.) continue; float r = h1(i + 1.), q = h1(i + 31.);
      float h = (1. - pow(abs(s), 1.6) * .6) * (.74 + .26 * r) * (1. - .42 * fin * q) * (1. + .1 * sin(TAU * (ph * (1. + floor(q * 2.99)) + r)));
      float t = clamp(y / h, 0., 1.), w = A.y * (.7 + .5 * q) * (1. - .45 * fin) * pow(1. - t, B.w * 1.15) * (.5 + 1.9 * t * (1. - t)) ;
      float cx = s * B.x * (.86 + .5 * t - .62 * t * t) + sin(t * 5.5 - TAU * (ph * 2. * k + q)) * B.y * t;
      float d = y < h ? 1. - abs(x - cx) / max(w, .001) : -1.; f = max(f, d * (1. - t * .3)); }
    float pied = 1. - abs(x0) / (B.x * 1.12); f = max(f, min(pied * 1.6, (.17 + (n - .5) * .2 - y) * 5.));
    f += (n - .5) * A.z * (.3 + y) + (n2 - .5) * .2; f = min(f, .95 - y * .22);
    float g = fbm(vec2(x * 7., y * 5. - ph * 8. * k + 3.), vec2(64., 8.)); f = max(f, (g - .72 - abs(x) * .2 - y * .08) * 3. - (1. - smoothstep(.35, .55, y)));
    f -= B.z * exp(-x0 * x0 * 16.) * (1. - smoothstep(.1, .62, y)); f -= (1. - smoothstep(0., .05, y)) * .5; f -= smoothstep(.88, 1., u.y); f -= smoothstep(.74, .99, abs(x0)) * 1.3;
    vec4 c = cel(f, y * .75); c.rgb *= .84 + .32 * n2; return c; }`,
  // lueur ronde douce
  lueur: `vec4 effet(vec2 u){ float r = length(u * 2. - 1.); float a = pow(max(0., 1. - r), 1.8); return vec4(mix(c1, c2, a), a); }`,
  // rayons : A = (nombre, finesse, tours, rayon intérieur)
  rayons: `vec4 effet(vec2 u){ vec2 p = u * 2. - 1.; float r = length(p), a = atan(p.y, p.x) / TAU + ph * A.z; float s = 0.;
    for (float i = 0.; i < 3.; i++) { float n = A.x * (1. + i * .5), g = a * n + i * .37, id = mod(floor(g), n), k = h1(id + i * 50.); float w = abs(fract(g) - .5) * 2.; float L = (.55 + .45 * k) * (.9 + .1 * sin(TAU * (ph * 2. + k)));
      s = max(s, smoothstep(A.y, 0., w - (1. - A.y) * .2 + r * .35) * smoothstep(L, L * .35, r) * (.4 + .6 * k)); }
    s *= smoothstep(A.w, A.w + .08, r); return vec4(mix(c1, c2, s), s); }`,
  // éclairs : A = (nombre, amplitude, images par boucle, épaisseur) B.x : 0 = verticaux, 1 = rayonnants
  eclairs: `vec4 effet(vec2 u){ vec2 p = u * 2. - 1.; float f = -1., g = 0.; float im = floor(ph * A.z);
    for (float i = 0.; i < 9.; i++) { if (i >= A.x) break; float t = mod(im + floor(h1(i) * 7.), A.z), v = floor(t / 3.), on = step(.42, h1(i * 7. + v * 3.1)); float dec = 1. - mod(t, 3.) / 3.;
      vec2 q = p; float L, x0; if (B.x > .5) { float an = TAU * (i + h1(i + v * 9.)) / A.x; q = rot(an) * p; q = vec2(q.y, q.x); L = .55 + .4 * h1(i + v); x0 = 0.; } else { q.y = p.y * .5 + .5; L = .7 + .3 * h1(i + v); x0 = (h1(i * 3. + v) * 2. - 1.) * .72; }
      if (q.y < 0. || q.y > L) continue; float c = x0, a = A.y, fr = 5.; for (int o = 0; o < 4; o++) { float s = q.y * fr, k = floor(s); float z = i * 91. + v * 17. + float(o) * 37.; c += (mix(h1(z + k), h1(z + k + 1.), fract(s)) - .5) * a; fr *= 2.1; a *= .52; }
      c -= B.x > .5 ? (h1(i * 91. + v * 17.) - .5) * A.y * (1. - smoothstep(0., .1, q.y)) : 0.;
      float w = A.w * (1. - q.y / L * .75) * (.5 + dec), d = 1. - abs(q.x - c) / w; if (on > .5) { f = max(f, d); g = max(g, exp(-abs(q.x - c) / (w * 5.)) * dec); }
      float s1 = .25 + .4 * h1(i + v * 5.); if (q.y > s1 && on > .5) { float dy = q.y - s1, cb = c + dy * (h1(i + v) > .5 ? 1.2 : -1.2); f = max(f, 1. - abs(q.x - cb) / (w * .5 * max(0., 1. - dy * 4.) + .0005)); } }
    vec4 r = cel(f, 0.); float hal = g * .55 * (1. - r.a); return vec4(mix(c1, r.rgb, r.a), max(r.a, hal)); }`,
  // fumée peinte : A = (échelle, seuil, -, rayon) B.x : 0 colonne, 1 anneau vu de face
  fumee: `vec4 effet(vec2 u){ vec2 p = u * 2. - 1.; float n = fbm(vec2(p.x * A.x + sin(p.y * 3. + ph * TAU) * .25, p.y * A.x - ph * 4.), vec2(64., 4.)); float m = fbm(vec2(p.x * A.x * 2. + n * 3., p.y * A.x * 2. - ph * 8.), vec2(64., 8.));
    float d = B.x > .5 ? 1. - abs(length(p) - A.w) / .34 : 1. - pow(abs(p.x) / A.w, 2.) - smoothstep(.2, 1., p.y); float f = d * .55 + (n - .5) * 1.5 + (m - .5) * .5 - A.y; f -= smoothstep(.62, .98, B.x > .5 ? length(p) : length(vec2(p.x, max(p.y, 0.))) + (n - .5) * .3) * 1.7;
    vec4 c = cel(f, .2); c.a *= smoothstep(-1., -.7, p.y); return c; }`,
  // soleil noir : disque, liseré, couronne de filaments ; A = (rayon, longueur, tours)
  eclipse: `vec4 effet(vec2 u){ vec2 p = u * 2. - 1.; float r = length(p), a = atan(p.y, p.x) / TAU; float n = fbm(vec2(a * 24., r * 5. - ph * 8.), vec2(24., 8.)), n2 = pn(vec2(a * 90. + n * 4., r * 3. - ph * 4.), vec2(90., 4.)); float n3 = fbm(vec2(a * 8. + ph * 8. , 2.), vec2(8., 8.));
    float L = A.y * (.35 + 1.1 * n3 * n3 * 1.6), f = 1. - (r - A.x) / L + (n - .5) * 1.1 + (n2 - .5) * .5; f = r < A.x ? -1. : min(f, 1.) ; vec4 c = cel(f * .9, .0);
    float li = exp(-abs(r - A.x) / .012); c.rgb = mix(c.rgb, c3, li); c.a = max(c.a * step(A.x, r), li); if (r < A.x) { float t = smoothstep(A.x * .7, A.x, r); c.rgb = mix(c0 * .35, mix(c0, c1, .55), t * t * (.5 + n * .8)); c.rgb = mix(c.rgb, c3, li); c.a = 1.; } return c; }`,
  // galaxie : A = (bras, enroulement, tours, noyau)
  galaxie: `vec4 effet(vec2 u){ vec2 p = u * 2. - 1.; float r = length(p), a = atan(p.y, p.x); float s = a * A.x + log(r + .03) * A.y - TAU * ph * A.z * A.x; float b = .5 + .5 * cos(s);
    vec2 q = rot(-TAU * ph * A.z - log(r + .05) * A.y / A.x) * p; float n = fbm(q * 5. + 20., vec2(512.)), n2 = fbm(q * 16. + 60., vec2(512.)); float d = pow(b, 1.4) * smoothstep(1., .25, r) ; float f = d * .62 + (n - .5) * 1.25 * smoothstep(1.05, .5, r) + (n2 - .5) * .45 * smoothstep(1., .4, r) - .1 + exp(-r * r / A.w) * .9; f -= smoothstep(.75, 1., r);
    vec4 c = cel(f, .25); c.a *= smoothstep(-.05, .35, f); float st = smoothstep(.93, 1., h2(floor(q * 60.))) * smoothstep(.45, .1, length(fract(q * 60.) - .5)) * smoothstep(1., .6, r); c.rgb = mix(c.rgb, c3, st); c.a = max(c.a, st); c.rgb *= .8 + .5 * n2; return c; }`,
  // rideau d'aurore : A = (plis, hauteur du bord, finesse)
  aurore: `vec4 effet(vec2 u){ float x = u.x, y = u.y; float b = A.y + .1 * sin(TAU * (x * A.x + ph) + seed) + .05 * sin(TAU * (x * A.x * 2.3 - ph * 2.)); float n = pn(vec2(x * A.z + sin(TAU * (x * 3. + ph)) * 1.5, ph * 4.), vec2(512., 4.)), n2 = pn(vec2(x * A.z * 3.5, ph * 6.), vec2(512., 6.));
    float t = (y - b) / (1. - A.y); float a = t < 0. ? exp(t * 26.) : exp(-t * (1.8 + 3. * (1. - n))) ; a *= .3 + .75 * n + .25 * n2; a *= smoothstep(0., .18, x) * smoothstep(1., .82, x) * smoothstep(1., .75, y); vec3 c = mix(c2, c1, clamp(t * 1.7, 0., 1.)); c = mix(c, c0, clamp(t * 1.4 - .5, 0., 1.)); c = mix(c, c3, exp(-abs(t) * 34.) * .8); return vec4(c, a); }`,
  // coup de pinceau circulaire : A = (rayon, épaisseur, tours, part du cercle)
  enso: `vec4 effet(vec2 u){ vec2 p = rot(-TAU * ph * A.z) * (u * 2. - 1.); float r = length(p), a = fract(atan(p.y, p.x) / TAU + 1.); float s = a / A.w; float w = A.y * (.35 + .9 * pow(1. - s, .7)) * smoothstep(0., .04, s); float R = A.x + .03 * sin(a * TAU * 2.); float d = 1. - abs(r - R) / max(w, .001);
    float po = pn(vec2((r - R) * 75. + 90., a * 5.), vec2(999.)), po2 = pn(vec2((r - R) * 190. + 90., a * 9.), vec2(999.)); float f = d * .8 + (po - .62) * (.35 + 1.5 * s) + (po2 - .5) * .4; f = s > 1. ? -1. : f; vec4 c = cel(f, 0.); return c; }`,
  // anneaux d'onde au sol : A = (nombre par boucle, épaisseur, rythme, rayon min)
  onde: `vec4 effet(vec2 u){ vec2 p = u * 2. - 1.; float r = length(p), a = atan(p.y, p.x) / TAU; float n = fbm(vec2(a * 14. + 14., r * 4.), vec2(14., 64.)); float f = -1., o = 0.; for (float i = 0.; i < 4.; i++) { if (i >= A.x) break; float t = fract(ph * A.z + i / A.x); float e = 1. - pow(1. - t, 2.4), R = mix(A.w, .93, e); float d = 1. - abs(r - R + (n - .5) * .05) / (A.y * (1. - t * .8)); d += (n - .5) * (1.1 + t * 1.5); d -= t * t * 1.1; if (d > f) { f = d; o = 1. - t; } } vec4 c = cel(f, 0.); c.a *= smoothstep(0., .25, o); return c; }`,
  // sol fissuré incandescent : A = (échelle, épaisseur, battements, portée)
  fissures: `vec4 effet(vec2 u){ vec2 p = u * 2. - 1.; float r = length(p); vec2 q = p * A.x + (fbm(p * 5. + 9., vec2(99.)) - .5) * 1.3 + 30.; vec2 g = floor(q), f = fract(q); float d1 = 9., d2 = 9.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 b = vec2(float(i), float(j)), o = vec2(h2(g + b), h2(g + b + 57.)); float d = length(b + o - f); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
    float bat = pow(1. - fract(ph * A.z), 2.), on = exp(-abs(r - (1. - pow(1. - fract(ph * A.z), 2.)) * A.w) * 7.); float w = A.y * (1. - smoothstep(A.w * .25, A.w, r)); float k = 1. - (d2 - d1) / max(w, .0001); float n = pn(p * 60. + 90., vec2(999.)); vec4 c = cel(k * (.7 + .5 * bat + .5 * on) + (n - .5) * .25, 0.); float hal = smoothstep(w * 5., 0., d2 - d1) * (.16 + .3 * bat) * smoothstep(A.w, 0., r); c.rgb = mix(c1, c.rgb, c.a); c.a = max(c.a, hal); return c; }`,
  // rubans : u.x le long, u.y en travers. A = (tours d'écoulement, stries, effilage, motif : 0 eau, 1 écailles, 2 chaîne d'encre)
  ruban: `vec4 effet(vec2 u){ float l = u.x, v = u.y * 2. - 1.; float w = mix(1., smoothstep(0., A.z, l) * smoothstep(1., 1. - A.z, l), step(.001, A.z)); float n = fbm(vec2(l * B.x - ph * 8. * A.x, v * 2. + 8.), vec2(8., 64.)), s = pn(vec2(l * B.x * .8 - ph * 8. * A.x, v * A.y + 40.), vec2(8., 256.)); float f = (1. - abs(v) / max(w, .001)) * .62 + (n - .5) * .7 + (s - .5) * .5; if (w < .02) f = -1.; f -= smoothstep(.8, 1., abs(v)) * .5; return cel(f, .3); }`,
  // corps de dragon : écailles, ventre clair, contour. A.x = nb d'écailles le long
  ecailles: `vec4 effet(vec2 u){ float l = u.x, v = u.y * 2. - 1.; float w = (smoothstep(0., .3, l) * .66 + .05), sp = .34 * w * (1. - abs(fract(l * A.x * .42) - .35) * 1.55); float d = 1. - abs(v) / w; if (d < 0.) { float e2 = (v - w) / max(sp, .001); if (v > 0. && e2 < 1.) return vec4(mix(mix(c3, c1, .3), c0, step(.66, e2)), 1.); return vec4(0.); } float vn = v / w; vec2 q = vec2(l * A.x * 1.7, vn * 3.6); q.x += .5 * mod(floor(q.y), 2.); vec2 f = fract(q) - vec2(.5, .5); float e = length(vec2(f.x + .28, f.y) * vec2(1., 1.1)); float ec = smoothstep(.62, .56, e); float bo = smoothstep(.5, .62, e) ; vec3 c = mix(c1, c2, ec * .6 * smoothstep(-.3, .9, vn + .3) + .25 * f.x); c = mix(c, c0, bo * .75);
    if (vn < -.42) { float b = fract(l * A.x * .5); c = mix(c3, c2, .35 + .4 * b); c = mix(c, c0, smoothstep(.86, .94, b)); } c = mix(c, c3, exp(-pow((vn - .55) * 7., 2.)) * .55 * (.5 + .5 * sin(TAU * (l * 5. - ph * 3.)))); c = mix(c, c0, smoothstep(.17, .1, d * w)); return vec4(c, 1.); }`,
  // vitrail / cristal vu en à-plat brisé : A = (facettes, éclat)
  spirale: `vec4 effet(vec2 u){ vec2 p = u * 2. - 1.; float r = length(p), a = atan(p.y, p.x); float n = fbm(vec2((a / TAU + ph * A.z) * 10. + 10., log(r + .05) * 3. + ph * 8.), vec2(10., 8.)); float s = .5 + .5 * sin(a * A.x + log(r + .02) * A.y + TAU * ph * A.w); float f = s * .8 - .42 + (n - .5) * 1.5 + (pn(vec2((a / TAU + ph * A.z) * 60. + 60., r * 9.), vec2(60., 99.)) - .5) * .35; f -= smoothstep(.7, 1., r) * 1.2; f -= smoothstep(.16, .05, r); return cel(f, .3); }`,
};
