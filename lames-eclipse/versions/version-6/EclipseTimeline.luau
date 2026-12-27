--!nocheck
-- LAMES D'ECLIPSE : toute l'attaque est une fonction du temps, lue par le jeu et par l'apercu video.
-- 13 planches de formes differentes sur des plans, aiguilles en Neon, vrais blocs pour le sol.
local Raie = {}
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local rad, sin, cos, pi, floor = math.rad, math.sin, math.cos, math.pi, math.floor
local TAU = 2 * pi

local T = { lance = 0.22, salve = 0.40, fige = 0.80, impact = 0.90, libre = 1.4, fin = 2.4 }
Raie.T, Raie.DUREE, Raie.LIBRE = T, T.fin, T.libre
Raie.RAYON = 19 -- hitbox (studs)
Raie.PORTEE = 34 -- distance de visee du prototype
-- colonnes, lignes, largeur et hauteur d'une cellule (pixels)
Raie.PLANCHES = {
	lameA = { 2, 2, 512, 512 }, lameB = { 2, 2, 512, 512 }, gerbes = { 2, 2, 512, 512 }, eclipse = { 2, 2, 512, 512 }, explosion = { 4, 4, 256, 256 }, flammes = { 4, 4, 256, 256 }, filaments = { 2, 2, 512, 512 },
	traits = { 4, 2, 128, 512 }, points = { 4, 4, 256, 256 }, fumee = { 4, 4, 256, 256 }, sol = { 2, 2, 512, 512 }, anneaux = { 2, 2, 512, 512 }, eclairs = { 4, 2, 256, 512 },
}
Raie.ORDRE = { "points", "lameA", "gerbes", "eclipse", "lameB", "traits", "explosion", "flammes", "anneaux", "sol", "filaments", "eclairs", "fumee" }
Raie.SECOURS = { flammes = "explosion", filaments = "lameB", eclairs = "traits", anneaux = "sol", fumee = "points" } -- si la memoire manque
local rgb = Color3.fromRGB
local BLANC, ROSE, VIOLET, NOIR, OR, PALE, NUIT, POUSSIERE, CREME = 1, 2, 3, 4, 5, 6, 7, 8, 9
Raie.TEINTES = { rgb(255, 255, 255), rgb(255, 62, 190), rgb(136, 52, 255), rgb(9, 2, 18), rgb(255, 176, 48), rgb(255, 176, 236), rgb(52, 16, 104), rgb(150, 146, 140), rgb(255, 222, 168) }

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
-- la salve : instant, type, centre, taille, inclinaisons, couleur
-- genres : A croissant peint, B lignes fines, T lame droite, C coup de pinceau courbe. Le dernier nombre aplatit la forme.
local SALVE = {
	{ 0.40, "A", V(-2, 11, 2), 36, { 0.2, 0.1, 2.5 }, BLANC, 0.70 }, { 0.50, "T", V(1, 8, 1), 62, { 0, 0.2, 0.80 }, PALE, 1 },
	{ 0.58, "A", V(2, 12, 1), 46, { -0.3, -0.4, 0.2 }, BLANC, 0.60 }, { 0.69, "A", V(1, 15, 2), 64, { -0.1, 0.25, 3.7 }, BLANC, 0.85 },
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

	-- 1. PREPARATION : une etoile et deux arcs qui se resserrent, tres court
	for i = 1, 2 do
		local q = ph(t, 0.01 + i * 0.03, 0.17 + i * 0.03)
		local s = mix(15, 4, q * q)
		p("lameB", q > 0 and q < 1 and 1 + i, visible(Z(pied + V(0, 3, 0)) * A(hs(i, 1) * 0.8, h(i, 2) * TAU, i * 2 + t * 11), cam), s, s, 0, 2, i == 2 and ROSE or BLANC)
	end
	etoile(0.07, 0.19, vers(main, 1), 13, BLANC, 1, 0.2)
	-- 2. LANCER : une lame file du joueur a la cible, projections d'encre au depart
	local L = T.lance
	vie("gerbes", 4, L, 0.13, face(W(pied + V(0, 3, -1)), cam, 0.2), 15, 25, 0.9, 1, NOIR)
	vie("gerbes", 2, L, 0.09, face(W(pied + V(0, 3, -2)), cam, 1.4), 9, 17, 0.9, 1.8, PALE)
	vie("sol", 1, L, 0.20, sur(0, PO, 0.15, 2), 10, 17, 0.95, 1, NOIR)
	vie("sol", 4, L + 0.20, 0.16, sur(0, PO, 0.15, 2), 17, 17, 0.95, 1, NOIR)
	do
		local q = ph(t, L + 0.01, L + 0.23)
		local z1, z2 = mix(PO, 0, ph(t, L, T.salve)), mix(PO, 1, inn(q))
		p("traits", q > 0 and q < 1 and 1, axe(W(V(0, 3.6, (z1 + z2) / 2)), D(V(0, 0.04, -1).Unit), cam), 5 * (1 - 0.8 * q), math.max(z2 - z1, 0) + 4, 0, 1.8, PALE)
	end
	local vp = ph(t, L + 0.01, T.salve + 0.01)
	p("lameA", vp > 0 and vp < 1 and 1 + floor(vp * 1.99), visible(Z(V(0, 3.6 + 3 * vp, mix(PO - 2, 0.5, vp))) * A(0.5, 0, 0) * A(0, 0, 2.7 - 5 * vp), cam), 25, 21, 0, 1.4)

	-- 3. SALVE : quatre coups, un seul grand geste a la fois
	for i, s in SALVE do
		local t0, genre, centre, taille, a, coul = s[1], s[2], s[3], s[4], s[5], s[6]
		local q = (t - t0) / (genre == "T" and 0.12 or 0.17)
		local vu = q >= 0 and q < 1
		q = math.clamp(q, 0, 1)
		if genre == "T" then
			local d = D(base:VectorToWorldSpace(V(-sin(a[3]), cos(a[3]), a[2])).Unit)
			p("traits", vu and 1, axe(W(centre), d, cam), taille * 0.11 * (1 - q) ^ 0.7 + 0.15, taille * mix(0.6, 1.1, vite(q)), 0, 1.8, coul)
		else
			local z = mix(0.6, 1.1, vite(q)) * taille
			p("lameA", vu and 1 + floor(q * 3.99), visible(Z(centre) * base * A(a[1], a[2], 0) * A(0, 0, a[3] + mix(-1.9, 0.45, vite(q))), cam), z, z * s[7], 0, 1.4)
		end
		local ou = W(centre + V(hs(i, 11) * 5, hs(i, 12) * 4, hs(i, 13) * 4))
		etoile(t0 + 0.02, 0.15, vers(ou, 4), ({ 7, 13, 9, 5 })[i], BLANC, ({ 1, 3 })[1 + i % 2], hs(i, 16) * 0.5)
		for j = 1, 3 do -- encre et eclats projetes
			local x = i * 7 + j
			local z = (t - t0 - 0.02) / (0.22 + 0.2 * h(x, 17))
			local vz = z > 0 and z < 1
			z = math.clamp(z, 0, 1)
			local d = dome(x, 18, -0.3)
			local ta = (j == 1 and 7 or 2 + 2 * h(x, 19)) * (1 - 0.3 * z)
			p("fumee", vz and floor(h(x, 21) * 3.99) * 4 + 1 + floor(z * 3.99), face(W(centre + d * (3 + 14 * out(z))), cam, x + 2 * z), ta, ta, 0, 1.6, j == 1 and NOIR or j == 2 and ROSE or BLANC)
		end
	end
	p("sol", t > T.salve and t < I0 and 1, sur(0, 0, 0.07, 0.3), mix(16, 32, out(ph(t, T.salve, T.fige))), mix(14, 28, out(ph(t, T.salve, T.fige))), 0, 1, NOIR)

	-- 4. ECLIPSE : tout rentre dans une boule d'encre fendue de lumiere
	local F, I = T.fige, T.impact
	local ec = t > F - 0.02 and t < I + 0.02
	local te = cle(t, { { F - 0.02, 10 }, { F + 0.05, 42, out }, { I + 0.01, 12, inn } })
	p("eclipse", ec and 3, face(vers(W(C0), 2), cam, t * 7), te, te * 0.95, 0, 1.4)

	-- 5. IMPACT : tout part d'un coup, en noir plein et en couleur a plat
	local cx = W(C0)
	local et = ph(t, I, I + 0.09)
	p("points", et > 0 and et < 1 and 1, face(vers(cx, 15), cam, 0.42), mix(120, 70, et), 50 * (1 - et ^ 2), 0, 2.2, BLANC)
	vie("gerbes", 4, I, 0.14, face(W(V(1, 8, -5)), cam, 0.55), 74, 100, 0.95, 1, NOIR)
	for i, s in { { 0.02, V(2, 9, -3), 62, 0.2, 0.30, 1 }, { 0.08, V(-9, 5, 3), 36, 2.4, 0.26, 1 } } do -- eclats a plat
		local z = (t - I - s[1]) / s[5]
		p("explosion", z > 0 and z < 1 and 1 + floor(math.clamp(z, 0, 1) * 7.99), face(vers(W(s[2]), 1), cam, s[4]), s[3], s[3] * 0.92, 0, 1.4)
	end
	do -- lame geante
		local q = ph(t, I + 0.01, I + 0.19)
		local d = D(base:VectorToWorldSpace(V(-0.62, 0.78, 0)).Unit)
		local l, w = 120 * mix(0.6, 1, vite(math.min(q * 1.6, 1))), 13 * (1 - q) ^ 0.6
		p("traits", q > 0 and q < 1 and 1, axe(vers(cx, 5) + d * l * 0.36 * E, d, cam), w, l, 0, 1.9, PALE)
	end
	for i = 1, 13 do -- mur de pointes en couronne, hauteurs tres inegales
		local a = i / 13 * TAU + hs(i, 300) * 0.16
		local q = ph(t, I + 0.05 + 0.03 * h(i, 301), I + 0.34 + 0.16 * h(i, 302))
		local r2, ha = mix(12, 25, out(q)) * mix(0.8, 1.1, h(i, 303)), mix(12, 34, h(i, 304) ^ 1.6) * (q < 0.25 and out(q / 0.25) or 1 - ((q - 0.25) / 0.75) ^ 2)
		p("filaments", q > 0 and q < 1 and 1 + (i * 3 + floor(q * 2)) % 4, axe(W(V(cos(a) * r2, ha * 0.5, sin(a) * r2)), D(V(cos(a) * 0.12, 1, sin(a) * 0.12).Unit), cam), mix(10, 17, h(i, 305)), ha, 0, 1.4)
	end
	do -- une seule grande arche peinte
		local q = (t - I - 0.10) / 0.34
		local vu = q > 0 and q < 1
		q = math.clamp(q, 0, 1)
		local z = 74 * mix(0.65, 1.12, vite(q))
		p("lameA", vu and 1 + floor(q * 3.99), visible(Z(V(1, 10, 0)) * base * A(-0.12, -0.25, 1.25 + 1.4 * vite(q) + 0.35 * q), cam), z, z * 0.92, 0, 1.4)
	end
	for i, s in { -- crocs d'encre, puis bulles chaudes qui noircissent et se trouent
		{ 0.05, "flammes", 0, V(6, 8, 1), 54, -0.55, 0.24 }, { 0.12, "flammes", 1, V(-3, 9, 2), 62, 0, 0.62 }, { 0.16, "explosion", 1, V(12, 6, 3), 44, 0, 0.55 }, { 0.20, "flammes", 1, V(-14, 5, 4), 30, 0.5, 0.48 }, { 0.26, "explosion", 1, V(4, 14, -1), 34, 0.3, 0.60 }, { 0.36, "flammes", 1, V(17, 4, 6), 17, 1.2, 0.42 },
	} do
		local z = (t - I - s[1]) / s[7]
		local vu = z > 0 and z < 1
		z = math.clamp(z, 0, 1)
		p(s[2], vu and s[3] * 8 + 1 + floor(z ^ 0.85 * 7.99), face(vers(W(s[4] + V(0, s[3] * 5 * z, 0)), 0.3 * i), cam, s[6]), s[5], s[5], 0, 1.35)
	end
	do -- eclairs : un dessin different a chaque image
		local k2 = floor(t * 20)
		local a, l = 1.5 + 1.3 * hs(k2, 76), 22 + 26 * h(k2, 77)
		local d = D(base:VectorToWorldSpace(V(cos(a), sin(a), 0)))
		p("eclairs", t > I + 0.14 and t < I + 0.50 and h(k2, 78) < 0.7 and 1 + k2 % 8, axe(vers(W(V(0, 6, 0)), 4) + d * l * 0.55 * E, d, cam), l * 0.5, l, 0, 1.6, BLANC)
	end
	-- sol : tache d'encre a bras courbes qui casse en ilots puis en miettes, fissures vives, deux arcs de pinceau
	local q = t - I
	local tache = vite(ph(q, 0, 0.07))
	p("sol", q > 0 and q < 0.66 and (q < 0.40 and 1 or 4), sur(1, 2, 0.07, 0.5), mix(40, 84, tache), mix(36, 72, tache), 0, 1, NOIR)
	p("anneaux", q >= 0.66 and q < 0.95 and 4, sur(1, 2, 0.07, 0.5), 84, 72, 0, 1, NOIR)
	p("sol", q > 0.03 and q < 0.40 and 3, sur(0, 0, 0.16, 0.5), 50, 50, 0, 2, q < 0.2 and PALE or ROSE)
	vie("sol", 2, I + 0.02, 0.20, sur(1, 1, 0.36, 2.6), 40, 88, 0.85, 1.7, PALE)
	vie("anneaux", 2, I + 0.05, 0.28, sur(2, 1, 0.42, t * 5), 44, 92, 0.8, 1.6, ROSE)
	-- 6. PROJECTIONS : encre, eclats et gouttes de lumiere, tailles tres inegales
	for i = 1, 16 do
		local d = dome(i, 40, 0.05)
		local f = 0.35 + 0.40 * h(i, 42)
		local u = t - I - 0.05
		local z = math.clamp(u / f, 0, 1)
		local v0 = d * (36 + 40 * h(i, 43)) + V(0, 9, 0)
		local pos = V(0, 5, 0) + v0 * u * (1 - 0.45 * math.min(u, 1)) - V(0, 26 * u * u, 0)
		local s = i <= 3 and 11 or 2 + 6 * h(i, 44) ^ 2
		p("fumee", u > 0 and u < f and pos.Y > 0 and floor(h(i, 47) * 3.99) * 4 + 1 + floor(z * 3.99), face(W(pos), cam, i + u * 5 * hs(i, 45)), s, s * mix(0.7, 1.1, h(i, 46)), 0, 1.7, ({ NOIR, NOIR, ROSE, NOIR, PALE })[1 + i % 5])
	end
	for i = 1, 6 do
		local d = dome(i, 52, 0)
		etoile(I + 0.22 + 0.45 * h(i, 54), 0.14 + 0.12 * h(i, 55), W(V(0, 3, 0) + d * V(24, 18, 18) * (0.5 + 0.5 * h(i, 56))), 2 + 7 * h(i, 57) ^ 2, ({ BLANC, ROSE, PALE })[1 + i % 3], 1, 0.1 * hs(i, 58))
	end
	return r, n
end

---------------------------------------------------------------- AIGUILLES : boules etirees en Neon. 1 blanc, 2 rose, 3 violet, 4 noir, 5 or
Raie.COULEURS = { rgb(255, 255, 255), rgb(255, 70, 195), rgb(140, 60, 255), rgb(8, 2, 16), rgb(255, 184, 60) }
local function teinte(i) local x = h(i, 70); return x < 0.26 and 1 or x < 0.56 and 2 or x < 0.66 and 3 or x < 0.92 and 4 or 5 end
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
	aspire(18, 72, 0.02, T.lance, main, 9, 2.8, 0.16)
	aspire(26, 76, T.fige, T.impact, sol * C0, 34, 13, 0.4)
	local function gerbe(nb, graine, t0, centre, portee, longueur, larg, bas, chute)
		for i = 1, nb do
			local d = dome(i, graine, bas)
			local q = ph(t, t0 + 0.03 * h(i, graine + 2), t0 + 0.30 + 0.5 * h(i, graine + 3) ^ 2)
			local ou = sol * (centre + d * (1.5 + portee * mix(0.4, 1, h(i, graine + 4)) * out(q)) - V(0, chute * q * q, 0))
			b(q > 0 and q < 1, ou, sol:VectorToWorldSpace((d - V(0, chute * 0.08 * q, 0)).Unit), longueur * mix(0.35, 1.4, h(i, graine + 5) ^ 2) * (1 - q ^ 1.5), larg * mix(0.5, 1.2, h(i, graine + 6)) * (1 - 0.7 * q), teinte(i + graine))
		end
	end
	gerbe(20, 81, T.lance, V(0, 3, Raie.PORTEE), 11, 3.4, 0.26, -0.2, 3)
	for i, s in SALVE do gerbe(6, 90 + i * 9, s[1] + 0.02, s[3] * E, 17, 6, 0.36, -0.6, 2) end
	gerbe(30, 211, T.impact + 0.03, V(0, 4, 0), 58, 11, 0.9, 0.0, 6)
	for i = 1, 34 do -- etincelles lentes qui retombent
		local d, q = dome(i, 221, 0.12), t - T.impact - 0.06
		local f = 0.45 + 0.65 * h(i, 223)
		local v = d * (22 + 34 * h(i, 224)) + V(0, 5, 0)
		local pos = V(0, 4, 0) + v * q - V(0, 13 * q * q, 0)
		b(q > 0 and q < f and pos.Y > 0.1, sol * pos, sol:VectorToWorldSpace((v - V(0, 26 * q, 0)).Unit), (1.2 + 3.4 * h(i, 225) ^ 2) * (1 - q / f) + 0.2, (0.25 + 0.4 * h(i, 225) ^ 2) * (1 - q / f) + 0.05, ({ 1, 2, 2, 5, 1, 2 })[1 + i % 6])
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
	for i = 1, 24 do -- cinq dalles geantes, sept moyennes, douze petits blocs, plus serres d'un cote
		local dalle = i % 2 == 1
		local geant = i % 5 == 1
		local a = i / 24 * TAU + hs(i, 230) * 0.16 + 0.35 * sin(i / 24 * TAU)
		local s = geant and mix(12, 17, h(i, 231)) or dalle and mix(4, 8, h(i, 231)) or mix(1.4, 4, h(i, 231) ^ 1.5)
		local k = dos(ph(t, I + 0.03 + 0.04 * h(i, 232), I + 0.15)) * (1 - inn(ph(t, 1.45 + 0.3 * h(i, 233), 1.85 + 0.3 * h(i, 233))))
		local ep = dalle and mix(2, 3.6, h(i, 238)) or s * 0.8
		b(t > I + 0.03 and k > 0.01, sol * A(0, a, 0) * CF(0, mix(-s, s * 0.14, k), (dalle and 20 or 16) + 6 * h(i, 234)) * A(-0.45 - 0.55 * h(i, 235), hs(i, 236) * 0.35, hs(i, 237) * 0.35), V(s, ep, s * mix(0.7, 1.1, h(i, 239))))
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
	for i = 1, 26 do jet(i, I + 0.04, V(0, 0, 0), 1.25, i <= 7) end
	for i = 27, 33 do jet(i, T.lance, V(0, 0, Raie.PORTEE), 0.4, false) end
	return r, n
end

---------------------------------------------------------------- CAMERA, COULEURS, LUMIERE, CIBLES
function Raie.camera(t) -- decalage, roulis, FOV en plus
	local s = t >= T.lance and 0.5 * math.exp(-(t - T.lance) * 8) or 0
	if t > T.salve and t < T.fige then s += 0.22 end
	if t >= T.impact then s += 1.9 * math.exp(-(t - T.impact) * 5) end
	local d = V(sin(t * 71) + 0.5 * sin(t * 113 + 1), sin(t * 83 + 2) + 0.5 * sin(t * 127), 0) * 0.45 * s
	return d, 0.02 * s * sin(t * 59), cle(t, { { 0, 0 }, { T.lance, -5 }, { T.lance + 0.1, 6, out }, { T.fige, 2 }, { T.impact, -9, inn }, { T.impact + 0.08, 9, out }, { 1.5, 0 } })
end
-- ColorCorrectionEffect : luminosite, contraste, saturation, teinte
function Raie.correction(t)
	local I = T.impact
	if t >= I + 0.03 and t < I + 0.08 then return -0.36, 4, -1, Color3.new(1, 0.80, 0.98) end -- image d'impact, un seul flash en deux tons
	local fige = ph(t, T.fige - 0.03, T.fige + 0.04) * (t < I and 1 or 0)
	local suite = t >= I + 0.08 and math.exp(-(t - I - 0.08) * 7) or 0
	return -0.10 * fige - 0.03 * suite, 0.22 * fige + 0.18 * suite, -0.1 * fige, Color3.new(1, 1 - 0.04 * suite, 1)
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
	local haut = out(ph(t, T.salve, 0.52)) * (1 - inn(ph(t, I, I + 0.02)))
	local coups = 0
	for i, s in SALVE do if t >= s[1] and t < s[1] + 0.05 then coups = i end end
	local loin = p0 + (p0.Magnitude > 0.5 and p0.Unit or V(cote, 0, 0)) * 13
	local q, ret = ph(t, I + 0.08, 1.5), doux(ph(t, 1.85, 2.25))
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
	return tostring(gros and 2846 + 97 * qui or 212 + floor(h(k, 260 + qui) * 90)), V(hs(k, 261 + qui) * 2.6, 2.2 + 3.4 * out(q), 0), (gros and 1.7 or 1) * (1 + 0.6 * math.max(0, 1 - q * 6)), ph(q, 0.6, 1)
end
function Raie.vie(t)
	local v = 1
	for _, s in SALVE do if t >= s[1] then v -= 0.05 end end
	return t >= 2.25 and 1 or t >= T.impact and 0.12 or v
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
local CLES = { { 0, "idle" }, { 0.12, "charge", out }, { 0.19, "charge" }, { 0.26, "abat", out }, { 0.36, "abat" }, { 0.46, "charge", out }, { 0.56, "frappe", out }, { 0.64, "charge" }, { 0.72, "abat", out }, { T.fige, "leve", out }, { T.impact - 0.06, "leve" }, { T.impact + 0.02, "frappe", inn }, { 1.3, "frappe" }, { 1.75, "idle" } }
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
