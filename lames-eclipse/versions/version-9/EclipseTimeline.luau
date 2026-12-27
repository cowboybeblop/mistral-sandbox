--!nocheck
-- LAMES D'ECLIPSE : toute l'attaque est une fonction du temps, lue par le jeu et par l'apercu video.
-- 11 planches de formes differentes sur des plans, aiguilles en Neon, vrais blocs pour le sol.
local Raie = {}
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local rad, sin, cos, pi, floor = math.rad, math.sin, math.cos, math.pi, math.floor
local TAU = 2 * pi

local T = { lance = 0.20, salve = 0.36, fige = 0.66, impact = 0.74, libre = 1.2, fin = 2.5 }
Raie.T, Raie.DUREE, Raie.LIBRE = T, T.fin, T.libre
Raie.RAYON = 19 -- hitbox (studs)
Raie.PORTEE = 34 -- distance de visee du prototype
-- colonnes, lignes, largeur et hauteur d'une cellule (pixels)
Raie.PLANCHES = {
	griffeA = { 2, 2, 512, 512 }, griffeB = { 2, 2, 512, 512 }, griffeC = { 2, 2, 512, 512 }, eclat = { 2, 2, 512, 512 }, lameB = { 2, 2, 512, 512 }, gerbes = { 2, 2, 512, 512 },
	traits = { 4, 2, 128, 512 }, points = { 4, 4, 256, 256 }, fumee = { 4, 4, 256, 256 }, sol = { 2, 2, 512, 512 }, anneaux = { 2, 2, 512, 512 },
}
Raie.ORDRE = { "points", "griffeA", "eclat", "griffeB", "sol", "traits", "fumee", "griffeC", "lameB", "gerbes", "anneaux" }
Raie.SECOURS = { griffeC = "griffeA", lameB = "griffeA", gerbes = "sol", anneaux = "sol" } -- si la memoire manque
local rgb = Color3.fromRGB
local BLANC, ROSE, VIOLET, NOIR, OR, PALE, NUIT, POUSSIERE, CREME = 1, 2, 3, 4, 5, 6, 7, 8, 9
Raie.TEINTES = { rgb(255, 255, 255), rgb(255, 62, 190), rgb(136, 52, 255), rgb(9, 2, 18), rgb(255, 176, 48), rgb(255, 176, 236), rgb(52, 16, 104), rgb(172, 173, 182), rgb(255, 222, 168) }

local function ph(t, a, b) return math.clamp((t - a) / (b - a), 0, 1) end
local function mix(a, b, k) return a + (b - a) * k end
local function out(k) return 1 - (1 - k) ^ 3 end
local function vite(k) return 1 - (1 - k) ^ 5 end
local function inn(k) return k * k * k end
local function doux(k) return k * k * (3 - 2 * k) end
local function dos(k) return 1 + 2.7 * (k - 1) ^ 3 + 1.7 * (k - 1) ^ 2 end
local function h(i, k) return (math.abs(sin(i * 12.9898 + (k or 0) * 78.233)) * 43758.5453) % 1 end
local function hs(i, k) return h(i, k) * 2 - 1 end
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
local C0 = V(0, 6, 0) -- coeur de l'attaque
local E = 1.3 -- echelle de tous les effets
-- la salve : instant, planche, centre, taille, inclinaisons, elan (radians), aplatissement
local SALVE = {
	{ 0.36, "griffeB", V(-2, 8, 2), 44, { 0.25, 0.2, 0.5 }, 0.9, 0.9 }, { 0.46, "traits", V(1, 8, 1), 60, { 0, 0.2, 0.85 }, 0, 1 }, { 0.55, "griffeA", V(2, 10, 1), 50, { -0.2, -0.3, -1.0 }, -1.5, 0.85 },
}

---------------------------------------------------------------- PLANS : la face avant (-Z) porte l'image
local function face(pos, cam, roulis) return CFrame.lookAt(pos, cam) * A(0, 0, roulis or 0) end
local function axe(pos, dir, cam) -- haut de l'image le long de dir, tourne vers la camera
	local v = cam - pos
	v -= dir * v:Dot(dir)
	local l = v.Magnitude > 0.01 and v.Unit or dir:Cross(V(1, 0, 0)).Unit
	return CFrame.fromMatrix(pos, l:Cross(dir), dir, -l)
end
local function visible(cf, cam) -- retourne le plan si on le voit de dos
	return cf.LookVector:Dot(cam - cf.Position) < 0 and cf * A(0, pi, 0) or cf
end

-- sol : CFrame au centre de la zone, avant = direction du lanceur. main : main droite. cam : position camera.
-- Meme ordre d'appel a chaque image : l'objet n°i est toujours le meme.
function Raie.etat(t, sol, main, cam, sortie)
	local r, n = sortie or {}, 0
	local g = floor(t * 24 + 1e-6)
	local function p(feuille, cellule, cf, l, ha, transp, eclat, teinte)
		n += 1
		local e = r[n]
		if not e then e = { feuille = feuille }; r[n] = e end
		e.visible = cellule and transp < 0.98 and l > 0.05 and ha > 0.05 or false
		if e.visible then e.cellule, e.cf, e.l, e.h, e.transp, e.eclat, e.teinte = cellule, cf, l * E, ha * E, math.max(transp, 0), math.min(eclat or 1.4, 2.3), teinte or BLANC end
	end
	local function W(v) return (sol * CF(v * E)).Position end
	local function Z(v) return sol * CF(v * E) end
	local function D(v) return sol:VectorToWorldSpace(v) end
	local function sur(x, z, y, tour) return sol * CF(x * E, y, z * E) * A(0, tour or 0, 0) * A(-pi / 2, pi, 0) end
	local function vers(pos, d) return pos + (cam - pos).Unit * d * E end -- avance vers la camera
	local ad = sol:VectorToObjectSpace((cam - W(C0)) * V(1, 0, 1)).Unit -- cote camera, a plat
	local base = CFrame.lookAt(V(0, 0, 0), ad)
	-- forme simple qui vit entre t0 et t0 + vie : taille a -> b, disparait apres f
	local function vie(feuille, cellule, t0, duree, cf, a, b, f, eclat, teinte, ratio)
		local k = (t - t0) / duree
		if k < 0 or k >= 1 then p(feuille, nil) return end
		local s = mix(a, b, vite(k))
		p(feuille, cellule, type(cf) == "function" and cf(k) or cf, s, s * (ratio or 1), mix(0, 1, ph(k, f or 0.4, 1) ^ 1.4), eclat, teinte)
	end
	local function etoile(t0, duree, pos, s, teinte, cellule, roulis) -- grandit d'un coup puis s'affine
		local k = (t - t0) / duree
		if k < 0 or k >= 1 then p("points", nil) return end
		local q = s * (k < 0.25 and out(k / 0.25) or 1 - ((k - 0.25) / 0.75) ^ 1.6)
		p("points", cellule or 1, face(pos, cam, roulis), q, q, 0, 3, teinte)
	end
	local PO, I0 = Raie.PORTEE / E, T.impact
	local pied = V(0, 0, PO)

	-- un arc de lumiere : il s'ouvre d'un coup, tourne, puis s'eteint
	local function arc(cellule, t0, duree, centre, a, taille, tour, ratio, teint)
		local q = (t - t0) / duree
		if q < 0 or q >= 1 then p("lameB", nil) return end
		local z = taille * mix(0.7, 1.12, vite(q))
		p("lameB", cellule, visible(Z(centre) * base * A(a[1], a[2], a[3] + tour * vite(q)), cam), z, z * ratio, teint == NOIR and 0 or 0.9 * ph(q, 0.72, 1), 1.8, teint)
	end
	-- une griffe : ouverte d'un coup, pleine, puis elle se dechire (4 images)
	local function griffe(feuille, t0, duree, cf, taille, ratio)
		local k = (t - t0) / duree
		if k < 0 or k >= 1 then p(feuille, nil) return end
		local z = taille * mix(0.72, 1.08, vite(k))
		p(feuille, k < 0.16 and 1 or k < 0.56 and 2 or k < 0.80 and 3 or 4, visible(cf(vite(k)), cam), z, z * (ratio or 1), 0, 1.35)
	end
	local function eclat(t0, duree, pos, s, h2) -- fleur de petales plantee dans le sol, face au joueur
		local k = (t - t0) / duree
		if k < 0 or k >= 1 then p("eclat", nil) return end
		local z = s * mix(0.86, 1.08, vite(k))
		p("eclat", k < 0.10 and 1 or k < 0.46 and 2 or k < 0.76 and 3 or 4, axe(W(pos + V(0, 0.29 * z * h2, 0)), V(0, 1, 0), cam), z, z * h2, 0, 1.4)
	end
	local function poussiere(i, t0, duree, pos, s, monte, transp) -- bouffee claire au ras du sol
		local k = (t - t0) / duree
		if k < 0 or k >= 1 then p("fumee", nil) return end
		local z = s * mix(0.55, 1.35, out(k))
		p("fumee", (i % 2) * 4 + 1 + floor(k ^ 0.9 * 3.99), face(W(pos + V(0, z * 0.24 + monte * out(k), 0)), cam, hs(i, 301) * 0.35), z * 1.2, z, mix(transp or 0.22, 0.85, ph(k, 0.35, 1)), 1, POUSSIERE)
	end
	local function lambeau(i, t0, duree, pos, vit, s) -- morceau d'encre a bord vif qui s'envole
		local k = (t - t0) / duree
		if k < 0 or k >= 1 then p("fumee", nil) return end
		p("fumee", 9 + (i % 2) * 4 + floor(k * 3.99), face(W(pos + vit * out(k)), cam, i * 2.4 + hs(i, 303) * 1.4 * k), s * mix(0.8, 1.15, k), s * mix(0.8, 1.15, k), 0, 1.2)
	end
	-- 1. GARDE : la lame s'allume, l'encre s'etale sous les pieds
	local L = T.lance
	griffe("griffeA", 0.04, 0.17, function(k) return Z(V(0, 3, PO)) * base * A(-0.9, 0.2, 1 + 2.6 * k) end, 15, 0.9)
	etoile(0.05, 0.18, vers(main, 1), 10, BLANC, 1, 0.2)
	vie("sol", 3, 0.05, 0.42, sur(0, PO, 0.10, 0.6), 6, 17, 0.9, 1, NOIR)
	-- 2. COUP : trois griffes partent du geste, une grande lame file vers la cible
	griffe("griffeB", L - 0.01, 0.20, function(k) return Z(V(0, 4, PO - 3)) * base * A(-0.5, 0.2, 0.9 - 1.0 * k) end, 25, 0.9)
	for i = 1, 4 do poussiere(i, L + 0.02 * i, 0.42, V(hs(i, 305) * 5, 0, PO + hs(i, 306) * 4), 5 + 3 * h(i, 307), 0.6, 0.15) end
	local vp = ph(t, L + 0.03, T.salve + 0.02)
	local zf = mix(PO - 3, 0.5, vp)
	p("griffeC", vp > 0 and vp < 1 and (vp < 0.3 and 1 or 2), visible(Z(V(0, 4.5 + 3 * vp, zf)) * A(-0.5, 0, 0) * A(0, 0, 0.5 - 0.9 * vp), cam), 28, 24, 0, 1.35)
	for i = 1, 3 do -- trainees laissees sur le trajet : deux cristaux, un trait noir
		local q = ph(t, L + 0.03 * i, L + 0.15 + 0.05 * i)
		local z1, z2 = mix(PO, 0, ph(t, L, T.salve)), mix(PO, 2, inn(q))
		p("traits", q > 0 and q < 1 and (i == 2 and 5 or 1), axe(W(V(hs(i, 6) * 2.4, 2.2 + 1.4 * i, (z1 + z2) / 2)), D(V(0, 0.04, -1).Unit), cam), ({ 4.6, 1.6, 2.2 })[i] * (1 - 0.7 * q), (math.max(z2 - z1, 0) + 4) * ({ 1, 0.7, 0.45 })[i], 0, 1.3, i == 2 and NOIR or BLANC)
	end
	for i = 1, 5 do -- poussiere et lambeaux arraches le long du trajet
		local ou = PO * (1 - i / 6)
		poussiere(i, L + 0.05 + 0.024 * i, 0.45, V(hs(i, 308) * 3, 0, ou), 4 + 3 * h(i, 309), 0.8, 0.2)
		if i % 2 == 1 then lambeau(i, L + 0.06 + 0.024 * i, 0.30, V(hs(i, 310) * 3, 3 + 2 * h(i, 311), ou), V(hs(i, 312) * 3, 3, 2), 4.5 + 2 * h(i, 313)) end
	end
	-- 3. TROIS COUPS : trois griffes, une croix de cristal, une grande griffe
	for i, s in SALVE do
		local t0, feuille, centre, taille, a = s[1], s[2], s[3], s[4], s[5]
		if feuille == "traits" then
			for k = 0, 1 do
				local q = (t - t0 - 0.02 * k) / 0.16
				local vu = q >= 0 and q < 1
				q = math.clamp(q, 0, 1)
				local an = a[3] * (k == 0 and 1 or -0.8)
				p("traits", vu and 1, axe(W(centre + V(0, 0, k)), D(base:VectorToWorldSpace(V(-sin(an), cos(an), a[2])).Unit), cam), taille * (0.20 - 0.05 * k) * (1 - q ^ 2) + 0.15, taille * (1 - 0.18 * k) * mix(0.6, 1.08, vite(q)), 0, 1.35)
			end
		else
			griffe(feuille, t0, 0.22, function(k) return Z(centre) * base * A(a[1], a[2], a[3] - s[6] * 0.5 + s[6] * k) end, taille, s[7])
		end
		arc(1 + i % 2, t0 + 0.03, 0.20, centre + V(hs(i, 8) * 3, 1, 0), { hs(i, 9) * 0.9, hs(i, 10) * 0.8, i * 2.1 }, taille * 0.6, 1.3, 0.8, PALE)
		for k = 1, 3 do lambeau(i * 3 + k, t0 + 0.03, 0.26 + 0.12 * h(k, 315 + i), V(hs(k, 316 + i) * 5, 5 + 4 * h(k, 317 + i), 2), V(hs(k, 318 + i) * 9, 4 + 5 * hs(k, 319 + i), 0), 4 + 4 * h(k, 320 + i)) end
		poussiere(i, t0 + 0.02, 0.40, V(hs(i, 322) * 7, 0, 2), 8, 0.6, 0.15)
		etoile(t0 + 0.01, 0.13, vers(W(V(hs(i, 11) * 2, 4 + hs(i, 12) * 2, 1)), 4), ({ 10, 15, 12 })[i], BLANC, 1, hs(i, 16) * 0.5)
	end
	-- 4. SOUFFLE COURT : deux griffes se referment, l'encre s'ouvre sous la cible
	local F, I = T.fige, T.impact
	for i = 1, 2 do
		local q = ph(t, F - 0.04 * i, I + 0.02)
		local s = mix(({ 50, 32 })[i], 18, inn(q))
		p(i == 1 and "griffeA" or "griffeC", q > 0 and q < 1 and 2, visible(Z(V(0, 10, 0)) * base * A(hs(i, 31) * 0.5, 0.3 * i, i * 2.4 + 3 * q), cam), s, s * 0.9, 0, 1.3)
	end
	vie("sol", 3, F - 0.02, 0.14, sur(0, 0, 0.09, 2.2), 14, 34, 0.95, 1, NOIR)
	-- 5. IMPACT : la fleur eclate au sol, une croix de cristal la traverse, les griffes sortent tout autour
	local et = ph(t, I, I + 0.09)
	p("points", et > 0 and et < 1 and 1, face(vers(W(V(0, 8, 0)), 15), cam, 0.42), mix(90, 50, et), 40 * (1 - et ^ 2), 0, 2.2, BLANC)
	eclat(I + 0.01, 0.42, V(0, -1, 0), 78, 0.92)
	eclat(I + 0.09, 0.34, V(-9, -1, 5), 42, 0.8)
	eclat(I + 0.15, 0.32, V(11, -1, 3), 34, 0.9)
	for i, s in { { 0.02, 0.86, 104, 17, 0.22 }, { 0.06, -0.72, 88, 13, 0.20 } } do -- croix de cristal
		local q = (t - I - s[1]) / s[5]
		local vu = q > 0 and q < 1
		q = math.clamp(q, 0, 1)
		p("traits", vu and 1, axe(W(V(hs(i, 420) * 3, 11, 3)), D(base:VectorToWorldSpace(V(sin(s[2]), cos(s[2]), 0.15 * i))).Unit, cam), s[4] * (1 - q ^ 2.2) + 0.1, s[3] * mix(0.6, 1.08, vite(q)), 0, 1.4)
	end
	for i, s in { -- planche, depart, duree, centre, taille, inclinaisons, elan
		{ "griffeA", 0.05, 0.42, V(-13, 12, 2), 66, { -0.1, -0.35, 0.5 }, 1.0 }, { "griffeC", 0.10, 0.36, V(13, 11, -2), 60, { 0.2, 0.3, -1.2 }, -0.8 },
		{ "griffeB", 0.16, 0.38, V(8, 10, 5), 58, { -0.2, 0.4, -0.2 }, -0.9 }, { "griffeA", 0.24, 0.34, V(-6, 9, 8), 40, { 0.3, -0.2, 2.2 }, 1.4 }, { "griffeC", 0.30, 0.30, V(-15, 7, 6), 38, { -0.3, -0.5, 1.0 }, 0.8 },
	} do griffe(s[1], I + s[2], s[3], function(k) return Z(s[4]) * base * A(s[6][1], s[6][2], s[6][3] + s[7] * k) end, s[5], 0.92) end
	for i = 1, 5 do -- quelques arcs fins, pour l'air
		arc(({ 1, 4, 2, 1, 4 })[i], I + 0.03 + 0.05 * i, 0.20 + 0.10 * h(i, 402), V(hs(i, 403) * 8, 3 + 6 * h(i, 404), hs(i, 405) * 5), { hs(i, 406) * 1.1, hs(i, 407) * 0.9, 0.2 + 2.6 * h(i, 408) }, mix(34, 72, h(i, 409)), hs(i, 410) * 1.5, mix(0.6, 1, h(i, 411)), i % 2 == 0 and PALE or BLANC)
	end
	for i = 1, 22 do -- feuilles de lumiere qui partent, ralentissent et s'amincissent
		local d = dome(i, 40, 0.02)
		local f = 0.32 + 0.80 * h(i, 42) ^ 1.4
		local u = t - I - 0.03 - 0.10 * h(i, 48)
		local z = math.clamp(u / f, 0, 1)
		local pos = V(0, 4, 0) + d * (10 + 26 * h(i, 43)) * out(z) - V(0, 5 * z * z, 0)
		local s = mix(1.6, 6.5, h(i, 44) ^ 2) * (1 - z ^ 2)
		p("points", u > 0 and u < f and pos.Y > 0 and 6 + i % 3, face(W(pos), cam, i + 3 * z * hs(i, 45)), s * mix(0.6, 1, h(i, 46)), s * 1.3, 0, 1.8, ({ BLANC, BLANC, NOIR, PALE, BLANC, BLANC, NOIR })[1 + i % 7])
	end
	for i = 1, 11 do -- couronne de poussiere
		local a = i / 11 * TAU + hs(i, 330) * 0.3
		local r2 = mix(15, 27, h(i, 331))
		poussiere(i, I + 0.04 + 0.14 * h(i, 332), 0.55 + 0.55 * h(i, 333), V(cos(a) * r2, 0, sin(a) * r2), mix(7, 14, h(i, 334)), 1 + 3 * h(i, 335))
	end
	for i = 1, 11 do -- lambeaux d'encre qui montent
		local a = i * 2.4
		local r2 = 4 + 12 * h(i, 340)
		lambeau(i, I + 0.14 + 0.30 * h(i, 341), 0.45 + 0.45 * h(i, 342), V(cos(a) * r2, 5 + 7 * h(i, 343), sin(a) * r2 * 0.6), V(cos(a) * 9, 7 + 8 * h(i, 344), sin(a) * 4), mix(5, 14, h(i, 345) ^ 1.5))
	end
	-- sol : fissures en racines, encre projetee qui se troue
	local q = t - I
	local tache = vite(ph(q, 0, 0.08))
	p("sol", q > 0 and q < 0.98 and (q < 0.62 and 1 or 4), sur(0, 0, 0.08, 0.5), mix(30, 62, tache), mix(30, 62, tache), 0, 1, NOIR)
	p("sol", q > 0.03 and q < 1.75 and 2, sur(0, 0, 0.14, 1.2), 46 * tache, 46 * tache, ph(q, 1.35, 1.75), 1, NOIR)
	p("sol", q > 0.02 and q < 0.42 and 2, sur(0, 0, 0.18, 1.2), 46 * tache, 46 * tache, ph(q, 0.16, 0.42), 1.9, ROSE)
	vie("anneaux", 2, I + 0.02, 0.16, sur(0, 0, 0.42, t * 6), 34, 76, 0.6, 1.7, PALE)
	for i = 1, 9 do -- scintillements
		local d = dome(i, 52, 0)
		etoile(I + 0.16 + 0.85 * h(i, 54), 0.14 + 0.12 * h(i, 55), W(V(0, 3, 0) + d * V(22, 15, 16) * (0.5 + 0.5 * h(i, 56))), 2 + 7 * h(i, 57) ^ 2, BLANC, 1, 0.1 * hs(i, 58))
	end
	for i = 1, 16 do -- braises rondes qui flottent
		local u = t - I - 0.12 - 0.5 * h(i, 350)
		local f = 0.7 + 0.7 * h(i, 351)
		local k = math.clamp(u / f, 0, 1)
		local a = i * 2.4 + 0.6 * k
		local s = mix(0.7, 1.7, h(i, 352)) * (1 - k) ^ 0.6
		p("points", u > 0 and u < f and 5, face(W(V(cos(a) * (5 + 17 * h(i, 353)), 1.5 + 13 * h(i, 354) * out(k) + 2 * h(i, 355), sin(a) * (4 + 11 * h(i, 353)))), cam), s, s, 0, 1.9, i % 3 == 0 and PALE or ROSE)
	end
	return r, n
end

---------------------------------------------------------------- AIGUILLES : boules etirees en Neon. 1 blanc, 2 rose, 3 violet, 4 noir, 5 or
Raie.COULEURS = { rgb(255, 255, 255), rgb(255, 70, 195), rgb(140, 60, 255), rgb(8, 2, 16), rgb(255, 184, 60) }
local function teinte(i) local x = h(i, 70); return x < 0.40 and 1 or x < 0.72 and 2 or x < 0.78 and 3 or 4 end
function Raie.billes(t, sol, main, sortie)
	local r, n = sortie or {}, 0
	local function b(vu, pos, dir, l, w, couleur)
		n += 1
		local e = r[n]
		if not e then e = { couleur = couleur }; r[n] = e end
		e.visible = vu and l > 0.03 and w > 0.02 or false
		if e.visible then e.cf, e.taille = CFrame.lookAt(pos, pos + dir), V(w, w, l) end
	end
	local function aspire(nb, graine, t0, t1, centre, loin, l, w)
		for i = 1, nb do
			local d, a = dome(i, graine, -0.5), mix(t0, t1 - 0.12, h(i, graine + 2))
			local q = ph(t, a, a + 0.12)
			b(q > 0 and q < 1, centre + d * mix(loin, 0.5, q * q), d, l * sin(pi * q), w, teinte(i + graine))
		end
	end
	aspire(8, 72, 0.02, T.lance, main, 8, 2.4, 0.13)
	aspire(14, 76, T.fige - 0.04, T.impact + 0.02, sol * C0, 28, 10, 0.26)
	local function gerbe(nb, graine, t0, centre, portee, longueur, larg, bas, chute)
		for i = 1, nb do
			local d = dome(i, graine, bas)
			local q = ph(t, t0 + 0.03 * h(i, graine + 2), t0 + 0.30 + 0.5 * h(i, graine + 3) ^ 2)
			local ou = sol * (centre + d * (1.5 + portee * mix(0.4, 1, h(i, graine + 4)) * out(q)) - V(0, chute * q * q, 0))
			b(q > 0 and q < 1, ou, sol:VectorToWorldSpace((d - V(0, chute * 0.08 * q, 0)).Unit), longueur * mix(0.35, 1.4, h(i, graine + 5) ^ 2) * (1 - q ^ 1.5), larg * mix(0.5, 1.2, h(i, graine + 6)) * (1 - 0.7 * q), teinte(i + graine))
		end
	end
	gerbe(10, 81, T.lance, V(0, 3, Raie.PORTEE), 11, 3.4, 0.2, -0.2, 3)
	for i, s in SALVE do gerbe(7, 90 + i * 9, s[1] + 0.02, V(0, 5, 0), 17, 6, 0.26, -0.3, 2) end
	gerbe(34, 211, T.impact + 0.02, V(0, 4, 0), 46, 12, 0.42, 0.0, 6)
	for i = 1, 34 do -- etincelles lentes qui retombent
		local d, q = dome(i, 221, 0.12), t - T.impact - 0.06
		local f = 0.45 + 0.65 * h(i, 223)
		local v = d * (22 + 34 * h(i, 224)) + V(0, 5, 0)
		local pos = V(0, 4, 0) + v * q - V(0, 13 * q * q, 0)
		b(q > 0 and q < f and pos.Y > 0.1, sol * pos, sol:VectorToWorldSpace((v - V(0, 26 * q, 0)).Unit), (1.2 + 3.4 * h(i, 225) ^ 2) * (1 - q / f) + 0.2, (0.14 + 0.24 * h(i, 225) ^ 2) * (1 - q / f) + 0.04, ({ 1, 2, 2, 4, 1, 2 })[1 + i % 6])
	end
	return r, n
end

---------------------------------------------------------------- SOL QUI CASSE : blocs souleves en cercle, puis debris en l'air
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
	for i = 1, 25 do -- couronne : 15 grandes dalles couchees vers l'exterieur, 10 plus petites dedans
		local dehors = i <= 15
		local a = (dehors and i / 15 or (i + 0.5) / 10) * TAU + hs(i, 230) * 0.14
		local s = dehors and mix(8.5, 13.5, h(i, 231)) or mix(4, 7.5, h(i, 231))
		local k = dos(ph(t, I + 0.02 + 0.04 * h(i, 232), I + 0.13)) * (1 - inn(ph(t, 1.75 + 0.35 * h(i, 233), 2.1 + 0.35 * h(i, 233))))
		b(t > I + 0.02 and k > 0.01, sol * A(0, a, 0) * CF(0, mix(-s, s * mix(0.02, 0.16, h(i, 229)), k), (dehors and 25 or 17) + 4 * h(i, 234)) * A(mix(0.30, 0.85, h(i, 235)), hs(i, 236) * 0.30, hs(i, 237) * 0.22), V(s, mix(2, 3.6, h(i, 238)), s * mix(0.6, 0.95, h(i, 239))))
	end
	local function jet(i, t0, centre, fort, gros)
		local a, q = h(i, 240) * TAU, t - t0
		local v0 = V(cos(a) * mix(4, 20, h(i, 241)) * fort, mix(20, 48, h(i, 242)) * fort, sin(a) * mix(4, 20, h(i, 241)) * fort)
		local s = gros and mix(3, 5.4, h(i, 243)) or mix(0.6, 2.2, h(i, 243))
		local fin = v0.Y / 42
		local u = math.clamp(q, 0, fin)
		local k = 1 - ph(q, fin + 0.4 * h(i, 244), fin + 0.4 * h(i, 244) + 0.12)
		b(q > 0 and k > 0.02, sol * CF(centre + V(cos(a), 0, sin(a)) * 5 * fort + v0 * u - V(0, 42 * u * u, 0) + V(0, s * 0.35, 0)) * A(u * 7 * h(i, 245) + i, u * 6 * h(i, 246), i), V(s, s * mix(0.4, 1, h(i, 247)), s * mix(0.7, 1.1, h(i, 248))) * k)
	end
	for i = 1, 16 do jet(i, I + 0.03, V(0, 0, 0), 1.1, i <= 6) end
	for i = 27, 30 do jet(i, T.lance, V(0, 0, Raie.PORTEE), 0.4, false) end
	return r, n
end

---------------------------------------------------------------- CAMERA, COULEURS, LUMIERE, CIBLES
function Raie.camera(t) -- decalage, roulis, FOV en plus
	local s = t >= T.lance and 0.5 * math.exp(-(t - T.lance) * 8) or 0
	if t > T.salve and t < T.fige then s += 0.22 end
	if t >= T.impact then s += 1.5 * math.exp(-(t - T.impact) * 6) end
	local d = V(sin(t * 71) + 0.5 * sin(t * 113 + 1), sin(t * 83 + 2) + 0.5 * sin(t * 127), 0) * 0.45 * s
	return d, 0.02 * s * sin(t * 59), cle(t, { { 0, 0 }, { T.lance, -5 }, { T.lance + 0.1, 6, out }, { T.fige, 2 }, { T.impact, -9, inn }, { T.impact + 0.08, 9, out }, { 1.3, 0 } })
end
-- ColorCorrectionEffect : luminosite, contraste, saturation, teinte
function Raie.correction(t)
	local I = T.impact
	if t >= I + 0.02 and t < I + 0.055 then return -0.20, 1.1, -0.25, Color3.new(0.90, 0.70, 1) end -- image d'impact, un seul flash en deux tons
	local fige = ph(t, T.fige - 0.03, T.fige + 0.04) * (t < I and 1 or 0)
	local suite = t >= I + 0.08 and math.exp(-(t - I - 0.08) * 7) or 0
	return -0.05 * fige - 0.03 * suite, 0.12 * fige + 0.12 * suite, -0.1 * fige, Color3.new(1, 1 - 0.04 * suite, 1)
end
Raie.LUEUR = rgb(255, 110, 215)
function Raie.lumiere(t)
	if t < T.lance then return V(0, 3, Raie.PORTEE), 0.15 * ph(t, 0, T.lance) end
	if t < T.impact then return V(0, 7, mix(Raie.PORTEE, 0, ph(t, T.lance, T.salve))), 0.2 end
	return V(0, 8, 0), 0.5 * math.exp(-(t - T.impact) * 3.5)
end
-- position, bascule, tour, flash blanc
function Raie.cible(p0, cote, t)
	local I = T.impact
	local haut = out(ph(t, T.salve, 0.46)) * (1 - inn(ph(t, I, I + 0.02)))
	local coups = 0
	for i, s in SALVE do if t >= s[1] and t < s[1] + 0.05 then coups = i end end
	local loin = p0 + (p0.Magnitude > 0.5 and p0.Unit or V(cote, 0, 0)) * 13
	local q, ret = ph(t, I + 0.05, 1.35), doux(ph(t, 2.1, 2.35))
	local pos = (p0 * (1 - 0.35 * haut)):Lerp(loin, out(q)):Lerp(p0, ret) + V(coups > 0 and hs(coups, 250) * 0.5 or 0, 3.6 * haut + 4 * 12 * q * (1 - q), 0)
	return pos, cote * (0.35 * haut * (coups % 2 == 0 and 1 or -1)) + cote * (pi / 2 + TAU) * q * (1 - ret) - (q >= 1 and cote * TAU * (1 - ret) or 0), 0, t > I and 1 - ph(t, I + 0.08, I + 0.3) or coups > 0 and 0.8 or 0
end
-- chiffres de degats au-dessus d'une cible : texte, decalage (studs), taille, transparence ; et vie restante (0 a 1)
Raie.CHIFFRES = #SALVE + 1
function Raie.chiffre(t, k, qui)
	local t0 = (k <= #SALVE and SALVE[k][1] or T.impact) + 0.03 * qui
	local q = (t - t0) / (k <= #SALVE and 0.45 or 0.9)
	if q < 0 or q >= 1 or k <= #SALVE and k % 2 ~= qui % 2 then return nil end -- les petits coups alternent d'une cible a l'autre
	local gros = k > #SALVE
	return string.format("%.1f", gros and 954.8 + 21.3 * qui or 117.9 + 60 * h(k, 260 + qui)), V(hs(k, 261 + qui) * 2.6, 2.2 + 3.4 * out(q), 0), (gros and 1.15 or 0.9) * (1 + 0.4 * math.max(0, 1 - q * 6)), ph(q, 0.6, 1)
end
function Raie.vie(t)
	local v = 1
	for _, s in SALVE do if t >= s[1] then v -= 0.05 end end
	return t >= 2.35 and 1 or t >= T.impact and 0.34 or v
end
-- CFrame monde des pieds de la cible. rot = orientation de depart
function Raie.placer(sol, d, bascule, tour, rot)
	local bas = 2.1 * sin(bascule) ^ 2 * (1 - math.clamp(d.Y / 4, 0, 1))
	local tourne = sol.Rotation * A(0, tour, 0) * A(bascule, 0, 0) * sol.Rotation:Inverse()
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
local CLES = { { 0, "idle" }, { 0.12, "charge", out }, { 0.17, "charge" }, { 0.24, "abat", out }, { 0.34, "abat" }, { 0.42, "charge", out }, { 0.50, "frappe", out }, { 0.58, "abat", out }, { T.fige, "leve", out }, { T.impact - 0.04, "leve" }, { T.impact + 0.02, "frappe", inn }, { 1.15, "frappe" }, { 1.6, "idle" } }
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
