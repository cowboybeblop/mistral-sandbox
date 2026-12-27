--!nocheck
-- RAIE D'ORAGE, version 3 : toute l'attaque est une fonction du temps, lue par le jeu et par l'apercu video.
-- Images 2D sur des plans (flammes, croissants, eclats), aiguilles en Neon, vrais blocs pour le sol qui casse.
local Raie = {}
local V, CF = Vector3.new, CFrame.new
local rad, sin, cos, pi = math.rad, math.sin, math.cos, math.pi
local TAU = 2 * pi

local T = { lance = 0.42, impact = 1.34, libre = 2.05, fin = 4.4 }
Raie.T, Raie.DUREE, Raie.LIBRE = T, T.fin, T.libre
Raie.RAYON = 20 -- hitbox (studs)
Raie.PORTEE = 36 -- distance de visee du prototype
-- colonnes, lignes, largeur et hauteur d'une cellule (pixels)
Raie.PLANCHES = {
	bouffe1 = { 4, 4, 256, 256 }, bouffe2 = { 4, 4, 256, 256 }, langue = { 4, 4, 256, 256 }, eclats = { 2, 2, 512, 512 }, arcs = { 2, 2, 512, 512 },
	eclairs = { 4, 2, 256, 512 }, sol = { 2, 2, 512, 512 }, petits = { 4, 4, 256, 256 }, raie = { 4, 1, 256, 512 },
}
Raie.ORDRE = { "bouffe1", "petits", "eclats", "raie", "arcs", "langue", "sol", "eclairs", "bouffe2" }
Raie.SECOURS = { bouffe2 = "bouffe1" } -- si la memoire manque

local function ph(t, a, b) return math.clamp((t - a) / (b - a), 0, 1) end
local function mix(a, b, k) return a + (b - a) * k end
local function out(k) return 1 - (1 - k) ^ 3 end
local function inn(k) return k * k * k end
local function doux(k) return k * k * (3 - 2 * k) end
local function dos(k) return 1 + 2.7 * (k - 1) ^ 3 + 1.7 * (k - 1) ^ 2 end
local function h(i, k) return (math.abs(sin(i * 12.9898 + (k or 0) * 78.233)) * 43758.5453) % 1 end
local function cle(t, ks)
	if t <= ks[1][1] then return ks[1][2] end
	for i = 2, #ks do
		if t < ks[i][1] then return mix(ks[i - 1][2], ks[i][2], (ks[i][3] or doux)(ph(t, ks[i - 1][1], ks[i][1]))) end
	end
	return ks[#ks][2]
end
local function dome(i, k, bas) -- direction au hasard vers le haut
	local a, y = h(i, k) * TAU, mix(bas or 0.05, 1, h(i, k + 1))
	local r = math.sqrt(math.max(1 - y * y, 0))
	return V(cos(a) * r, y, sin(a) * r)
end

---------------------------------------------------------------- VOL DE LA RAIE
local A0, A1, A2, A3 = V(0, 3, Raie.PORTEE - 1), V(-25, 34, 30), V(15, 42, 2), V(0, 1, 0)
local function chemin(u) local v = 1 - u; return A0 * (v ^ 3) + A1 * (3 * v * v * u) + A2 * (3 * v * u * u) + A3 * (u ^ 3) end
local function avance(t) local k = ph(t, T.lance, T.impact); return k + 0.72 * sin(TAU * k) / TAU end -- vite, lent en haut, vite
local function vol(t)
	local u = avance(t)
	local p, d = chemin(u), chemin(math.min(u + 0.01, 1)) - chemin(math.max(u - 0.01, 0))
	return p, d.Unit
end

function Raie.grandeur(t) return mix(0.35, 1, out(ph(t, T.lance, T.lance + 0.22))) * 1.5 end
-- corps de la raie : suit la trajectoire, mais se cabre en haut pour montrer son dos
function Raie.corps(t)
	local pos, dir = vol(t)
	local w = doux(ph(t, 0.55, 0.78)) * (1 - doux(ph(t, 1.0, 1.14)))
	local d = dir:Lerp(V(-0.12, 1, -0.42).Unit, w * 0.92).Unit
	local cote = dir:Cross(V(0, 1, 0)).Unit:Lerp(V(0.95, 0, -0.3).Unit, w)
	cote = (cote - d * cote:Dot(d)).Unit
	return CFrame.fromMatrix(pos, cote, cote:Cross(d).Unit, -d) * CFrame.Angles(0, 0, 0.35 * sin(t * 7) * (1 - w))
end

---------------------------------------------------------------- PLANS : la face avant (-Z) porte l'image
local function face(pos, cam, roulis) return CFrame.lookAt(pos, cam) * CFrame.Angles(0, 0, roulis or 0) end
local function axe(pos, dir, cam) -- haut de l'image le long de dir, tourne vers la camera
	local v = cam - pos
	v -= dir * v:Dot(dir)
	local l = v.Magnitude > 0.01 and v.Unit or dir:Cross(V(1, 0, 0)).Unit
	return CFrame.fromMatrix(pos, l:Cross(dir), dir, -l)
end
local function visible(cf, cam) -- retourne le plan si on le voit de dos
	return cf.LookVector:Dot(cam - cf.Position) < 0 and cf * CFrame.Angles(0, pi, 0) or cf
end

-- sol : CFrame au centre de la zone, avant = direction du lanceur. main : main droite. cam : position camera.
-- Meme ordre d'appel a chaque image : l'objet n°i est toujours le meme.
function Raie.etat(t, sol, main, cam, sortie)
	local r, n = sortie or {}, 0
	local E = 1 -- echelle : l'impact est dessine 1,45 fois plus grand
	local g = math.floor(t * 20 + 1e-6)
	local function p(feuille, cellule, cf, l, ha, transp, eclat)
		n += 1
		local e = r[n]
		if not e then e = { feuille = feuille }; r[n] = e end
		e.visible = cellule and transp < 0.98 and l > 0.05 and ha > 0.05 or false
		if e.visible then e.cellule, e.cf, e.l, e.h, e.transp, e.eclat = cellule, cf, l * E, ha * E, math.max(transp, 0), eclat or 1.4 end
	end
	local function W(v) return (sol * CF(v * E)).Position end
	local function D(v) return sol:VectorToWorldSpace(v) end
	local function sur(x, z, y, tour) return sol * CF(x * E, y, z * E) * CFrame.Angles(0, tour or 0, 0) * CFrame.Angles(-pi / 2, pi, 0) end
	-- flamme animee : 16 dessins pendant sa vie
	local function flamme(feuille, t0, vie, pos, taille, roulis, eclat)
		local k = (t - t0) / vie
		if k < 0 or k >= 1 then p(feuille, nil) return end
		p(feuille, 1 + math.floor(k * 15.99), face(W(pos(k)), cam, roulis), taille * mix(0.8, 1.1, k), taille * mix(0.8, 1.1, k), ph(k, 0.94, 1), eclat)
	end
	local function eclat(t0, vie, pos, a, b, roulis)
		local k = (t - t0) / vie
		if k < 0 or k >= 1 then p("eclats", nil) return end
		local s = mix(a, b, out(k))
		p("eclats", 1 + math.floor(k * 3.99), face(pos, cam, roulis), s, s, ph(k, 0.8, 1), 2.4)
	end
	local pied = V(0, 0, Raie.PORTEE)

	-- 1. preparation : etoile, croissants qui se resserrent, petits eclairs
	local k = ph(t, 0.04, T.lance)
	local vif = t > 0.04 and t < T.lance + 0.03
	p("petits", vif and 7, face(main, cam, t * 3), mix(3, 15, k ^ 1.5), mix(3, 15, k ^ 1.5), 0, 2)
	p("petits", vif and 8, face(main, cam), mix(2, 9, k), mix(2, 9, k), 0.25, 1.6)
	for i = 1, 5 do
		local q = ph(t, 0.03 + i * 0.045, 0.24 + i * 0.045)
		local s = mix(17, 5, out(q))
		p("arcs", q > 0 and q < 1 and (i % 2 == 0 and 2 or 1), visible(sol * CF(pied + V(0, 2.6, 0)) * CFrame.Angles(h(i, 1) * 1.2 - 0.6, h(i, 2) * TAU, i * 2 + t * 9), cam), s, s, 1 - sin(pi * q) ^ 0.5, 1.6)
	end
	for i = 1, 3 do
		local d = dome(i + g * 7, 3)
		p("eclairs", vif and h(i, g) > 0.35 and 1 + (g + i * 3) % 8, axe(main + d * 2.6, d, cam), 2.6, 6, 0, 2)
	end
	-- 2. lancer : gros eclat, anneaux au sol, flammes noires et bleues
	eclat(T.lance, 0.2, W(pied + V(0, 3, -2)), 16, 27, 0.4)
	for i = 1, 3 do
		local q = ph(t, T.lance + i * 0.03, T.lance + 0.34 + i * 0.05)
		local s = mix(6, 22 + i * 5, out(q))
		p("arcs", q > 0 and q < 1 and ({ 3, 2, 1 })[i], sur(0, Raie.PORTEE, 0.12 + i * 0.03, i * 2.2 + t * 3), s, s, q ^ 2, 1.5)
	end
	for i = 1, 9 do
		local a = i / 9 * TAU
		flamme(i % 2 == 0 and "bouffe1" or "bouffe2", T.lance + h(i, 5) * 0.08, 0.45 + h(i, 6) * 0.25, function(q) return pied + V(cos(a), 0, sin(a)) * mix(1.5, 5.5, out(q)) + V(0, 1.4 + 2 * q, 0) end, 4 + 3 * h(i, 7), h(i, 8) - 0.5)
	end
	for i = 1, 6 do
		local q = ph(t, T.lance, T.lance + 0.28 + 0.1 * h(i, 9))
		local ha = mix(8, 20, out(q)) * mix(0.6, 1, h(i, 10))
		p("petits", q > 0 and q < 1 and 9 + i % 4, axe(W(pied + V(h(i, 11) * 9 - 4.5, ha * 0.5 + 3 * q, h(i, 12) * 6 - 3)), V(0, 1, 0), cam), 4, ha, q ^ 2, 1.5)
	end
	-- 3. vol : trainee en brins bleus et noirs, flammes laissees derriere
	local NB = 34
	for i = 1, NB do
		local tb = T.lance + (i - 0.5) / NB * (T.impact - T.lance)
		local q = (t - tb) / 0.42
		if q < 0 or q >= 1 then p("petits", nil) else
			local a, d = vol(tb)
			local b = chemin(avance(tb + 0.03))
			local l = (b - a).Magnitude * 4.4 + 5
			local cote = d:Cross(V(0, 1, 0)).Unit
			local dec = cote * (h(i, 13) - 0.5) * 7 + V(0, (h(i, 14) - 0.5) * 3.5, 0)
			p("petits", 13 + (i * 3) % 4, axe(W(a + dec - d * l * 0.4), D(d), cam), mix(9, 3, q), l, q ^ 2.2, 1.6)
		end
	end
	for i = 1, 16 do
		local tb = T.lance + (i - 0.3) / 16 * (T.impact - T.lance)
		local a = vol(tb)
		flamme(i % 2 == 0 and "bouffe1" or "bouffe2", tb, 0.42 + 0.2 * h(i, 15), function(q) return a + V((h(i, 16) - 0.5) * 6, (h(i, 17) - 0.5) * 5 - 2 * q, (h(i, 18) - 0.5) * 5) end, 5 + 4 * h(i, 19), h(i, 20) * 1.4 - 0.7)
	end
	-- la raie : quatre panneaux articules, ailes qui battent, visibles des deux cotes
	local enVol = t >= T.lance + 0.02 and t < T.impact + 0.02
	local pos, dir = vol(t)
	local ec = Raie.grandeur(t)
	local corps = sol * Raie.corps(t)
	local batt = cle(t, { { T.lance, -0.9 }, { 0.62, 0.7, out }, { 0.84, -0.15 }, { 1.06, 0.3 }, { T.impact, 1.0, inn } })
	local L, H = 7 * ec, 14 * ec
	for _, c in { -1, 1 } do
		local int = corps * CFrame.Angles(0, 0, c * batt * 0.55)
		local bout = int * CF(c * L, 0, 0) * CFrame.Angles(0, 0, c * batt * 0.9)
		for j, a in { int, bout } do
			local cellule = c < 0 and 3 - j or 2 + j
			local haut = a * CF(c * L / 2, 0, 0) * CFrame.Angles(-pi / 2, pi, 0) -- image vers le haut, tete vers l'avant
			p("raie", enVol and cellule, haut * CF(0, 0, -0.03), L, H, 0, 1.25)
			p("raie", enVol and 5 - cellule, haut * CFrame.Angles(0, pi, 0) * CF(0, 0, -0.03), L, H, 0, 1.25)
		end
	end
	local pm = W(pos)
	for i = 1, 4 do
		local d = dome(i + g * 5, 21, -0.8)
		p("eclairs", enVol and h(i, g + 3) > 0.3 and 1 + (g + i * 3) % 8, axe(pm + d * 7, d, cam), 5, 13, 0, 2)
	end
	local ap = ph(t, 0.76, 1.0)
	p("petits", ap > 0 and ap < 1 and 7, face(pm + (cam - pm).Unit * 4 + D(dir) * 5, cam, 0.3), 22 * sin(pi * ap), 22 * sin(pi * ap), 0, 2.2)

	-- 4. impact
	local I = T.impact
	E = 1.45
	eclat(I, 0.26, W(V(0, 6, 0)), 40, 70, 0.2)
	eclat(I + 0.09, 0.24, W(V(0, 4, 0)), 22, 50, 1.3)
	local b = ph(t, I, I + 0.22)
	p("petits", b > 0 and b < 1 and 8, face(W(V(0, 5, 0)), cam), mix(30, 75, b), mix(30, 75, b), b ^ 1.5, 2)
	local coeur = ph(t, I + 0.05, I + 1.25) -- le coeur reste blanc
	for i = 1, 3 do p("petits", coeur > 0 and coeur < 1 and 8, face(W(V((i - 2) * 8, 3, (i % 2) * 5)), cam), 24 - 6 * coeur, 15 - 4 * coeur, mix(0.1, 1, coeur ^ 1.6), 2.2) end
	for i = 1, 3 do -- colonnes de flammes au centre
		flamme("langue", I + 0.03 + i * 0.07, 0.75, function() return V((i - 2) * 6, 15 - i, (i % 2) * 3) end, 32 - 2 * i, 0, 2)
	end
	for i = 1, 12 do
		local a, s = i / 12 * TAU + h(i, 22), 13 + 8 * h(i, 23)
		flamme("langue", I + 0.05 + h(i, 24) * 0.2, 0.55 + 0.3 * h(i, 25), function() return V(cos(a) * 10.5, s * 0.47, sin(a) * 10.5) end, s, -cos(a) * 0.22, 1.9)
	end
	for i = 1, 46 do -- bouffees : une grosse vague, puis des reprises plus basses
		local un = i <= 26
		local a, rr = h(i, 26) * TAU, 12.5 * math.sqrt(h(i, 27))
		local y = un and (1 - (rr / 14) ^ 2) * 12 * h(i, 28) + 3 or 2.5 + 3 * h(i, 28)
		flamme(i % 2 == 0 and "bouffe1" or "bouffe2", I + (un and 0.05 + 0.32 * h(i, 29) or 0.45 + 0.6 * h(i, 29)), un and 0.8 + 0.45 * h(i, 30) or 0.6 + 0.4 * h(i, 30), function(q) return V(cos(a) * (rr + 3.5 * out(q)), y + 5 * q, sin(a) * (rr + 3.5 * out(q))) end, un and 11 + 8 * h(i, 31) or 7.5 + 5 * h(i, 31), h(i, 32) * 1.2 - 0.6, 1.9)
	end
	for i = 1, 16 do -- traits verticaux
		local a, rr, q = h(i, 33) * TAU, 3 + 14 * h(i, 34), ph(t, I + 0.04 * h(i, 35), I + 0.34 + 0.22 * h(i, 36))
		local ha = mix(14, 34, out(q)) * mix(0.6, 1.25, h(i, 37))
		p("petits", q > 0 and q < 1 and 9 + i % 4, axe(W(V(cos(a) * rr, ha * 0.5 + 8 * q, sin(a) * rr)), V(cos(a) * 0.16, 1, sin(a) * 0.16).Unit, cam), 7, ha, q ^ 2, 1.7)
	end
	for i = 1, 9 do -- croissants dans tous les sens
		local q = ph(t, I + 0.02 + i * 0.022, I + 0.32 + i * 0.035)
		local s = mix(18, 42 + 10 * h(i, 38), out(q))
		p("arcs", q > 0 and q < 1 and (i % 3 == 0 and 2 or 1), visible(sol * CF(0, 3, 0) * CFrame.Angles((h(i, 39) - 0.5) * 1.5, h(i, 40) * TAU, h(i, 41) * TAU + t * 5), cam), s, s, q ^ 2.2, 1.7)
	end
	local dq = ph(t, I + 0.06, I + 0.42)
	p("arcs", dq > 0 and dq < 1 and 4, face(W(V(0, 3, 0)), cam), mix(24, 66, out(dq)), mix(24, 66, out(dq)), mix(0.35, 1, dq), 1.1)
	for i = 1, 3 do -- anneaux au sol
		local q = ph(t, I + i * 0.05, I + 0.45 + i * 0.09)
		local s = mix(14, 62 - i * 6, out(q))
		p("arcs", q > 0 and q < 1 and ({ 3, 2, 3 })[i], sur(0, 0, 0.3 + i * 0.05, i * 1.9 + t * 2), s, s, q ^ 1.8, 1.7)
	end
	local pq = ph(t, I + 0.05, I + 1.0)
	p("sol", pq > 0 and pq < 1 and 4, sur(0, 0, 0.5, 0.7), mix(20, 84, out(pq)), mix(20, 84, out(pq)), mix(0.15, 1, pq), 1)
	for i = 1, 9 do -- eclairs qui partent du cratere, puis courent dedans
		local long = i > 5
		local d = dome(i + (long and g or math.floor(g / 2)) * 11, 42, long and 0.1 or 0.3)
		local l = long and 8 or 24
		p("eclairs", t > I and t < I + (long and 1.3 or 0.5) and h(i, g + 9) > (long and 0.6 or 0.3) and 1 + (g + i * 5) % 8, axe(W(V((h(i, g) - 0.5) * (long and 18 or 6), 1, (h(i, g + 1) - 0.5) * (long and 18 or 6))) + d * l * 0.5, d, cam), l * 0.45, l, 0, 2.2)
	end
	-- 5. trace : tache, fissures, braises qui retombent avec leur fumee
	local reste = 1 - ph(t, 3.5, 4.1)
	p("sol", t > I + 0.03 and 3, sur(0, 0, 0.07, 0.4), 34, 34, 1 - 0.85 * reste, 1)
	p("sol", t > I + 0.03 and 1, sur(0, 0, 0.11, 0), 27, 27, 1 - reste, 1)
	p("sol", t > I + 0.03 and 2, sur(0, 0, 0.15, 0), 27, 27, ph(t, I + 0.5, I + 1.6), 2)
	for i = 1, 7 do
		local a = i / 7 * TAU + h(i, 43)
		local v0 = V(cos(a) * (9 + 9 * h(i, 44)), 34 + 14 * h(i, 45), sin(a) * (9 + 9 * h(i, 44)))
		local t0 = I + 0.12 + 0.12 * h(i, 46)
		local function ici(q) return V(cos(a) * 4, 4, sin(a) * 4) + v0 * q - V(0, 25 * q * q, 0) end
		local q = t - t0
		local vit = v0 - V(0, 50 * q, 0)
		local vole = q > 0 and q < 1.5 and ici(q).Y > 0
		p("petits", vole and 9 + i % 2, vole and axe(W(ici(q)), D(vit.Unit), cam), 1.7, 6, ph(q, 1.2, 1.5), 2)
		for j = 1, 9 do
			local s = (t - t0 - j * 0.11) / 0.85
			local ou = ici(j * 0.11)
			p("petits", s > 0 and s < 1 and ou.Y > 0 and 1 + (i + j) % 4, face(W(ou + V(0, 1.5 * math.max(s, 0), 0)), cam, i + j + s), 2.6 + 3.4 * s, 2.6 + 3.4 * s, mix(0.05, 1, s ^ 1.3), 1)
		end
	end
	for i = 1, 10 do -- fumee noire qui monte a la fin
		local a, s = i / 10 * TAU, (t - 1.95 - 0.5 * h(i, 47)) / (0.9 + 0.5 * h(i, 48))
		p("petits", s > 0 and s < 1 and 1 + i % 4, face(W(V(cos(a) * 7 * h(i, 49), 3 + 8 * s, sin(a) * 7 * h(i, 49))), cam, i + s), 8 + 7 * s, 8 + 7 * s, 1 - 0.6 * sin(pi * math.clamp(s, 0, 1)), 1)
	end
	return r, n
end

---------------------------------------------------------------- AIGUILLES : boules etirees en Neon. couleur 1 blanc, 2 ciel, 3 bleu, 4 noir
Raie.COULEURS = { Color3.fromRGB(255, 255, 255), Color3.fromRGB(130, 215, 255), Color3.fromRGB(35, 110, 255), Color3.fromRGB(5, 5, 12) }
local function teinte(i) local x = h(i, 60); return x < 0.42 and 1 or x < 0.66 and 2 or x < 0.8 and 3 or 4 end
function Raie.billes(t, sol, main, sortie)
	local r, n = sortie or {}, 0
	local function b(vu, pos, dir, l, w, couleur)
		n += 1
		local e = r[n]
		if not e then e = { couleur = couleur }; r[n] = e end
		e.visible = vu and l > 0.03 and w > 0.02 or false
		if e.visible then e.cf, e.taille = CFrame.lookAt(pos, pos + dir), V(w, w, l) end
	end
	for i = 1, 16 do -- aspirees vers la main
		local d, t0 = dome(i, 50, -0.4), 0.02 + 0.24 * h(i, 52)
		local q = ph(t, t0, t0 + 0.2)
		b(q > 0 and q < 1, main + d * mix(9, 0.5, q * q), d, 2.6 * sin(pi * q), 0.22, teinte(i))
	end
	local function gerbe(nb, graine, t0, centre, portee, longueur, larg, bas)
		for i = 1, nb do
			local d = dome(i, graine, bas)
			local q = ph(t, t0 + 0.03 * h(i, graine + 2), t0 + 0.34 + 0.3 * h(i, graine + 3))
			local ou = sol * (centre + d * (1.5 + portee * mix(0.45, 1, h(i, graine + 4)) * out(q)) - V(0, 5 * q * q, 0))
			b(q > 0 and q < 1, ou, sol:VectorToWorldSpace(d), longueur * mix(0.5, 1.3, h(i, graine + 5)) * (1 - q ^ 1.5), larg * (1 - 0.7 * q), teinte(i + graine))
		end
	end
	gerbe(28, 61, T.lance, V(0, 2.5, Raie.PORTEE), 14, 4.2, 0.42, -0.05)
	gerbe(60, 71, T.impact + 0.01, V(0, 2, 0), 46, 10, 0.95, 0.02)
	for i = 1, 24 do -- semees pendant le vol
		local tb = T.lance + (i - 0.5) / 24 * (T.impact - T.lance)
		local q = ph(t, tb, tb + 0.4)
		local a, d = vol(tb)
		b(q > 0 and q < 1, sol * (a + dome(i, 81, -1) * (2 + 5 * out(q)) - V(0, 4 * q * q, 0)), sol:VectorToWorldSpace(d), 3.4 * (1 - q), 0.3, teinte(i + 90))
	end
	for i = 1, 22 do -- braises lentes
		local d, q = dome(i, 91, 0.3), ph(t, T.impact + 0.2, T.impact + 1.1 + 1.1 * h(i, 93))
		b(q > 0 and q < 1, sol * (d * (8 + 24 * out(q) * h(i, 94)) + V(sin(t * 3 + i), 3 * q, 0)), V(0, 1, 0), 0.5 * (1 - q), 0.5 * (1 - q), i % 3 == 0 and 1 or 2)
	end
	-- corps et yeux de la raie
	local enVol = t >= T.lance + 0.02 and t < T.impact + 0.02
	local ec, corps = Raie.grandeur(t), sol * Raie.corps(t)
	b(enVol, corps.Position, corps.LookVector, 11.5 * ec, 2.4 * ec, 4)
	for _, c in { -1, 1 } do for _, y in { -1, 1 } do b(enVol, corps * (V(c * 0.95, y * 0.8, -4.1) * ec), corps.LookVector, 1.6 * ec, 0.6 * ec, 1) end end
	return r, n
end

---------------------------------------------------------------- SOL QUI CASSE : dalles soulevees, puis blocs en l'air
function Raie.blocs(t, sol, sortie)
	local r, n = sortie or {}, 0
	local I = T.impact
	local function b(vu, cf, taille)
		n += 1
		local e = r[n] or {}
		r[n] = e
		e.visible = vu
		if vu then e.cf, e.taille = cf, taille end
	end
	for i = 1, 34 do
		local dedans = i <= 15
		local a = dedans and i / 15 * TAU or (i - 15) / 19 * TAU + 0.1
		a += (h(i, 100) - 0.5) * 0.16
		local rr = (dedans and 16 or 22) + 2 * h(i, 101)
		local k = dos(ph(t, I + 0.02 + (dedans and 0 or 0.05), I + 0.17)) * (1 - inn(ph(t, 3.45 + 0.3 * h(i, 102), 4.05)))
		local taille = dedans and V(6.6 + 1.4 * h(i, 103), 2.2, 7 + 3 * h(i, 104)) or V(7 + 2 * h(i, 103), 1.8, 6 + 2.5 * h(i, 104))
		local pente = (dedans and 0.75 or 0.38) + 0.25 * h(i, 105)
		b(t > I + 0.02 and k > 0.01, sol * CFrame.Angles(0, a, 0) * CF(0, mix(-4.5, dedans and 1.2 or 0.4, k), rr) * CFrame.Angles(pente * k, (h(i, 106) - 0.5) * 0.5, (h(i, 107) - 0.5) * 0.3), taille)
	end
	local function jet(i, t0, centre, fort, gros)
		local a, q = h(i, 110) * TAU, t - t0
		local v0 = V(cos(a) * mix(5, 24, h(i, 111)) * fort, mix(30, 66, h(i, 112)) * fort, sin(a) * mix(5, 24, h(i, 111)) * fort)
		local s = gros and mix(3.6, 5.6, h(i, 113)) or mix(0.8, 2.6, h(i, 113))
		local fin = v0.Y / 45 -- retombe
		local u = math.clamp(q, 0, fin)
		local k = 1 - ph(q, fin + 0.6 * h(i, 114), fin + 0.6 * h(i, 114) + 0.4)
		b(q > 0 and k > 0.02, sol * CF(centre + V(cos(a), 0, sin(a)) * 4 * fort + v0 * u - V(0, 45 * u * u, 0) + V(0, s * 0.35, 0)) * CFrame.Angles(u * 7 * h(i, 115) + i, u * 6 * h(i, 116), i), V(s, s * mix(0.35, 1, h(i, 117)), s * mix(0.7, 1.1, h(i, 118))) * k)
	end
	for i = 1, 40 do jet(i, I + 0.03, V(0, 0, 0), 1.15, i <= 7) end
	for i = 41, 52 do jet(i, T.lance, V(0, 0, Raie.PORTEE), 0.55, false) end
	return r, n
end

---------------------------------------------------------------- CAMERA, COULEURS, LUMIERE, CIBLES
function Raie.camera(t) -- decalage, roulis, FOV en plus
	local s = 0.35 * ph(t, 0.1, T.lance) * (t < T.lance and 0.3 or 0) + (t >= T.lance and 0.9 * math.exp(-(t - T.lance) * 7) or 0) + (t >= T.impact and 2.1 * math.exp(-(t - T.impact) * 4.6) or 0)
	local d = V(sin(t * 71) + 0.5 * sin(t * 113 + 1), sin(t * 83 + 2) + 0.5 * sin(t * 127), 0) * 0.5 * s
	return d, 0.02 * s * sin(t * 59), cle(t, { { 0, 0 }, { T.lance, -7 }, { T.lance + 0.1, 9, out }, { 1.0, 6 }, { T.impact, 0 }, { T.impact + 0.08, 14, out }, { 2.2, 0 } })
end
-- ColorCorrectionEffect : luminosite, contraste, saturation, teinte
function Raie.correction(t)
	local lance = t >= T.lance and math.exp(-(t - T.lance) * 9) or 0
	local noir = t >= T.impact + 0.03 and t < T.impact + 0.19
	if noir then return -0.30, 4.5, -0.55, Color3.new(0.86, 0.95, 1) end
	local suite = t >= T.impact + 0.19 and math.exp(-(t - T.impact - 0.19) * 5) or 0
	local vol_ = ph(t, T.lance, 0.7) * (1 - ph(t, T.impact, T.impact + 0.5))
	return -0.10 * lance - 0.03 * vol_ - 0.10 * suite, 0.45 * lance + 0.12 * vol_ + 0.5 * suite, 0.1 * vol_, Color3.new(1 - 0.16 * vol_ - 0.1 * suite, 1 - 0.07 * vol_, 1)
end
function Raie.lumiere(t)
	if t < T.lance then return V(0, 3, Raie.PORTEE), 0.5 * ph(t, 0, T.lance) end
	if t < T.impact then local p = vol(t); return p, 0.8 end
	return V(0, 7, 0), 2.6 * math.exp(-(t - T.impact) * 1.9)
end
-- position, bascule, tour, flash blanc
function Raie.cible(p0, cote, t)
	local I = T.impact
	local loin = p0 + (p0.Magnitude > 0.5 and p0.Unit or V(cote, 0, 0)) * 17
	local q = ph(t, I + 0.12, 2.3)
	local ret = doux(ph(t, 3.5, 4.0))
	local pos = p0:Lerp(loin, out(q)):Lerp(p0, ret) + V(0, 4 * 15 * q * (1 - q), 0)
	return pos, cote * (pi / 2 + TAU) * q * (1 - ret) - (q >= 1 and cote * TAU * (1 - ret) or 0), 0, t > I and 1 - ph(t, I + 0.1, I + 0.32) or 0
end
-- CFrame monde des pieds de la cible. rot = orientation de depart
function Raie.placer(sol, d, bascule, tour, rot)
	local bas = 2.1 * sin(bascule) ^ 2 * (1 - math.clamp(d.Y / 4, 0, 1))
	local tourne = sol.Rotation * CFrame.Angles(0, tour, 0) * CFrame.Angles(bascule, 0, 0) * sol.Rotation:Inverse()
	return CF((sol * CF(d)).Position + V(0, 2.6 - bas, 0)) * tourne * rot * CF(0, -2.6, 0)
end

---------------------------------------------------------------- POSES R15 (degres)
local P = {
	idle = { Waist = { -4, -8, 0 }, Neck = { 2, 6, 0 }, RightShoulder = { -8, 0, 8 }, RightElbow = { 22, 0, 0 }, LeftShoulder = { 12, 0, -8 }, LeftElbow = { 26, 0, 0 }, RightHip = { 0, 0, 2 }, RightKnee = { 0, 0, 0 }, LeftHip = { 0, 0, -2 }, LeftKnee = { 0, 0, 0 }, baisse = 0 },
	charge = { Waist = { 14, -46, 0 }, Neck = { -6, 40, 0 }, RightShoulder = { -70, 0, 36 }, RightElbow = { 96, 0, 0 }, LeftShoulder = { 76, 0, -12 }, LeftElbow = { 20, 0, 0 }, RightHip = { -34, 0, 8 }, RightKnee = { -34, 0, 0 }, LeftHip = { 52, 0, -8 }, LeftKnee = { -66, 0, 0 }, baisse = -0.62 },
	saut = { Waist = { 20, -40, 0 }, Neck = { -18, 30, 0 }, RightShoulder = { 165, 0, -14 }, RightElbow = { 50, 0, 0 }, LeftShoulder = { 60, 0, -30 }, LeftElbow = { 30, 0, 0 }, RightHip = { -20, 0, 6 }, RightKnee = { -80, 0, 0 }, LeftHip = { 70, 0, -6 }, LeftKnee = { -95, 0, 0 }, baisse = 2.2 },
	frappe = { Root = { -8, 0, 0 }, Waist = { -44, 20, 0 }, Neck = { 34, -12, 0 }, RightShoulder = { 48, 0, 0 }, RightElbow = { 8, 0, 0 }, LeftShoulder = { -64, 0, -30 }, LeftElbow = { 20, 0, 0 }, RightHip = { -12, 0, 10 }, RightKnee = { -88, 0, 0 }, LeftHip = { 104, 0, -10 }, LeftKnee = { -92, 0, 0 }, baisse = -1.25 },
	leve = { Waist = { 14, -16, 0 }, Neck = { 20, 8, 0 }, RightShoulder = { 160, 0, 12 }, RightElbow = { 10, 0, 0 }, LeftShoulder = { -26, 0, -34 }, LeftElbow = { 34, 0, 0 }, RightHip = { -22, 0, 9 }, RightKnee = { -16, 0, 0 }, LeftHip = { 30, 0, -9 }, LeftKnee = { -34, 0, 0 }, baisse = -0.2 },
	abat = { Root = { -6, 0, 0 }, Waist = { -34, 34, 0 }, Neck = { 26, -26, 0 }, RightShoulder = { 40, 0, -26 }, RightElbow = { 8, 0, 0 }, LeftShoulder = { -52, 0, -36 }, LeftElbow = { 24, 0, 0 }, RightHip = { -46, 0, 9 }, RightKnee = { -22, 0, 0 }, LeftHip = { 58, 0, -9 }, LeftKnee = { -70, 0, 0 }, baisse = -0.72 },
}
local CLES = { { 0, "idle" }, { 0.26, "charge", out }, { 0.36, "charge" }, { T.lance, "leve", inn }, { T.impact - 0.18, "leve" }, { T.impact - 0.04, "abat", inn }, { 1.85, "abat" }, { 2.3, "idle" } }
local OS = { "Root", "Waist", "Neck", "RightShoulder", "RightElbow", "LeftShoulder", "LeftElbow", "RightHip", "RightKnee", "LeftHip", "LeftKnee" }
local ZERO = { 0, 0, 0 }
function Raie.pose(t)
	local ks, a, b, k = CLES, nil, nil, 1
	a, b = ks[#ks][2], ks[#ks][2]
	for i = 2, #ks do
		if t < ks[i][1] then a, b, k = ks[i - 1][2], ks[i][2], (ks[i][3] or doux)(ph(t, ks[i - 1][1], ks[i][1])); break end
	end
	local r, x = {}, {}
	for _, n in OS do
		local u, v = P[a][n] or ZERO, P[b][n] or ZERO
		x[n] = mix(u[1], v[1], k)
		r[n] = CFrame.Angles(0, rad(mix(u[2], v[2], k)), 0) * CFrame.Angles(0, 0, rad(mix(u[3], v[3], k))) * CFrame.Angles(rad(x[n]), 0, 0)
	end
	r.Root = CF(0, mix(P[a].baisse, P[b].baisse, k), 0) * r.Root
	for _, c in { "Right", "Left" } do -- cheville : le pied reste a plat, sauf talon leve
		r[c .. "Ankle"] = CFrame.Angles(rad(math.clamp(-(x[c .. "Hip"] + x[c .. "Knee"] + x.Root), -45, 45)), 0, 0)
	end
	return r
end

return Raie
