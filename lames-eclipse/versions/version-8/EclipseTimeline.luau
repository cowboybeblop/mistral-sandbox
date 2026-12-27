--!nocheck
-- LAMES D'ECLIPSE : toute l'attaque est une fonction du temps, lue par le jeu et par l'apercu video.
-- 13 planches de formes differentes sur des plans, aiguilles en Neon, vrais blocs pour le sol.
local Raie = {}
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local rad, sin, cos, pi, floor = math.rad, math.sin, math.cos, math.pi, math.floor
local TAU = 2 * pi

local T = { lance = 0.20, salve = 0.36, fige = 0.66, impact = 0.74, libre = 1.2, fin = 2.4 }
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
	{ 0.36, "A", V(-2, 9, 2), 32, { 0.2, 0.1, 2.5 }, BLANC, 0.70 }, { 0.46, "T", V(1, 8, 1), 58, { 0, 0.2, 0.80 }, BLANC, 1 }, { 0.55, "A", V(2, 11, 1), 46, { -0.3, -0.4, 0.2 }, BLANC, 0.62 },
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
	-- 1. GARDE : la lame s'allume dans la main
	local L = T.lance
	for i = 1, 2 do arc(({ 1, 4 })[i], 0.02 + 0.05 * i, 0.16, V(0, 3, PO), { hs(i, 1) * 0.7, h(i, 2), i * 2.4 }, 13 - 3 * i, 2.6, 0.6, BLANC) end
	etoile(0.05, 0.18, vers(main, 1), 9, BLANC, 1, 0.2)
	-- 2. COUP : le croissant nait du geste, puis file vers la cible
	arc(3, L - 0.02, 0.16, V(0, 3.4, PO - 1), { -0.9, 0, 1.2 }, 17, 1.9, 0.7, BLANC)
	arc(1, L + 0.01, 0.20, V(0, 3.0, PO - 1), { -1.2, 0.2, 0.4 }, 22, 2.2, 0.8, NOIR)
	vie("gerbes", 1, L, 0.34, sur(0, PO, 0.12, 0.4), 12, 21, 0.95, 1, NOIR)
	local vp = ph(t, L + 0.03, T.salve + 0.01)
	local zf = mix(PO - 3, 0.5, vp)
	p("lameA", vp > 0 and vp < 1 and 1 + floor(vp * 1.99), visible(Z(V(0, 3.8 + 3 * vp, zf)) * A(0.5, 0, 0) * A(0, 0, 2.7 - 4 * vp), cam), 21, 17, 0, 1.4)
	for i = 1, 3 do -- filets laisses sur le trajet
		local q = ph(t, L + 0.03 * i, L + 0.13 + 0.05 * i)
		local z1, z2 = mix(PO, 0, ph(t, L, T.salve)), mix(PO, 2, inn(q))
		p("traits", q > 0 and q < 1 and 1, axe(W(V(hs(i, 6) * 2.4, 2.6 + 1.3 * i, (z1 + z2) / 2)), D(V(0, 0.04, -1).Unit), cam), ({ 2.6, 1.1, 0.8 })[i] * (1 - 0.7 * q), (math.max(z2 - z1, 0) + 4) * ({ 1, 0.7, 0.45 })[i], 0, 1.7, i == 2 and NOIR or BLANC)
	end
	-- 3. TROIS COUPS sur la cible : un grand geste, deux filets, des eclats
	for i, s in SALVE do
		local t0, genre, centre, taille, a = s[1], s[2], s[3], s[4], s[5]
		local q = (t - t0) / (genre == "T" and 0.13 or 0.17)
		local vu = q >= 0 and q < 1
		q = math.clamp(q, 0, 1)
		if genre == "T" then
			local d = D(base:VectorToWorldSpace(V(-sin(a[3]), cos(a[3]), a[2])).Unit)
			p("traits", vu and 1, axe(W(centre), d, cam), taille * 0.085 * (1 - q) ^ 0.7 + 0.15, taille * mix(0.6, 1.1, vite(q)), 0, 1.7, BLANC)
		else
			local z = mix(0.6, 1.1, vite(q)) * taille
			p("lameA", vu and 1 + floor(q * 3.99), visible(Z(centre) * base * A(a[1], a[2], 0) * A(0, 0, a[3] + mix(-1.9, 0.45, vite(q))), cam), z, z * s[7], 0, 1.4)
		end
		arc(1 + i % 2, t0 + 0.03, 0.22, centre + V(hs(i, 8) * 3, 1, 0), { hs(i, 9) * 0.7, hs(i, 10) * 0.8, i * 2.1 }, taille * 0.72, 1.3, 0.8, BLANC)
		arc(4, t0 + 0.06, 0.20, centre, { hs(i, 21) * 0.9, hs(i, 22) * 0.9, i * 1.3 + 2 }, taille * 0.9, -1.1, 0.7, i == 2 and NOIR or PALE)
		etoile(t0 + 0.01, 0.13, vers(W(V(hs(i, 11) * 2, 4 + hs(i, 12) * 2, 1)), 4), ({ 9, 13, 11 })[i], BLANC, 1, hs(i, 16) * 0.5)
	end
	-- 4. SILENCE : trois arcs se referment sur la cible
	local F, I = T.fige, T.impact
	for i = 1, 3 do
		local q = ph(t, F - 0.02 * i, I + 0.01)
		local s = mix(({ 40, 30, 22 })[i], 5, inn(q))
		p("lameB", q > 0 and q < 1 and ({ 1, 4, 2 })[i], visible(Z(V(0, 6, 0)) * base * A(hs(i, 31) * 0.9, hs(i, 32) * 0.7, i * 2.1 + 5 * q), cam), s, s * 0.8, 0, 1.7, i == 2 and NOIR or BLANC)
	end
	-- 5. IMPACT : un dome de lames. Griffes noires et etoile, puis arcs, coupes droites et feuilles de lumiere
	local cx = W(C0)
	local et = ph(t, I, I + 0.10)
	p("points", et > 0 and et < 1 and 1, face(vers(cx, 15), cam, 0.42), mix(100, 60, et), 46 * (1 - et ^ 2), 0, 2.2, BLANC)
	vie("gerbes", 4, I, 0.11, face(W(V(0, 6, -5)), cam, 0.55), 46, 70, 0.95, 1, NOIR)
	for i = 1, 9 do -- dome : tailles, inclinaisons et departs tous differents
		local gros = i % 6 == 1
		arc(gros and 3 or ({ 1, 4, 2, 1 })[1 + i % 4], I + 0.01 + 0.20 * h(i, 401) ^ 1.3, 0.16 + 0.24 * h(i, 402), V(hs(i, 403) * 9, 1 + 5 * h(i, 404), hs(i, 405) * 6), { hs(i, 406) * 1.0, hs(i, 407) * 0.9, 0.2 + 2.4 * h(i, 408) }, gros and 34 or mix(26, (i % 7 == 2 or i % 7 == 6) and 50 or 74, h(i, 409)), hs(i, 410) * 1.5, mix(0.62, 1, h(i, 411)), ({ BLANC, BLANC, NOIR, BLANC, PALE, BLANC, NOIR })[1 + i % 7])
	end
	for i = 1, 5 do -- coeur du dome : lames grasses et courtes, tres blanches, dans tous les sens
		arc(i % 3 == 0 and 4 or 3, I + 0.02 + 0.026 * i, 0.13 + 0.09 * h(i, 440), V(hs(i, 441) * 11, 1 + 8 * h(i, 442), hs(i, 443) * 6), { hs(i, 444) * 0.8, hs(i, 445) * 0.8, h(i, 446) * TAU }, mix(18, 40, h(i, 447)), hs(i, 448) * 1.2, mix(0.6, 1, h(i, 449)), BLANC)
	end
	do -- eclat de peinture dechire, au coeur
		local z = (t - I - 0.02) / 0.26
		p("explosion", z > 0 and z < 1 and 1 + floor(math.clamp(z, 0, 1) * 7.99), face(vers(W(V(1, 7, 0)), 1), cam, 0.5), 50, 44, 0, 1.5)
	end
	for i, s in { { 0.04, V(-2, 10, 0), 80, 0.36, -0.12, -0.30, 0.9, 1.35, 1 }, { 0.13, V(4, 9, 2), 58, 0.32, 0.18, 0.35, 0.95, -1.3, -1 } } do -- deux entailles geantes croisees
		local q = (t - I - s[1]) / s[4]
		local vu = q > 0 and q < 1
		q = math.clamp(q, 0, 1)
		local z = s[3] * mix(0.62, 1.10, vite(q))
		local pl = Z(s[2]) * base * A(s[5], s[6], s[7] + s[8] * vite(q) + 0.3 * s[9] * q)
		p("lameA", vu and 1 + floor(q ^ 1.2 * 3.99), visible(pl, cam), z, z * 0.9, 0, 1.45)
	end
	for i, s in { { 0.00, 1.02, 84, 7, 0.15 }, { 0.05, 2.45, 62, 3, 0.13 }, { 0.09, 0.22, 74, 2, 0.16 }, { 0.14, 1.75, 50, 4.2, 0.12 }, { 0.19, 2.86, 44, 1.6, 0.14 }, { 0.25, 0.75, 34, 2.4, 0.12 } } do -- coupes droites
		local q = (t - I - s[1]) / s[5]
		local vu = q > 0 and q < 1
		q = math.clamp(q, 0, 1)
		p("traits", vu and 1, axe(W(V(hs(i, 420) * 8, 6 + 4 * hs(i, 421), 2)), D(base:VectorToWorldSpace(V(cos(s[2]), sin(s[2]), 0.3 * hs(i, 422)))).Unit, cam), s[4] * (1 - q) ^ 0.8 + 0.1, s[3] * mix(0.6, 1.1, vite(q)), 0, 1.8, i == 4 and NOIR or BLANC)
	end
	for i = 1, 12 do -- lames courtes plantees autour, au ras du sol
		local a = i / 12 * TAU + hs(i, 430) * 0.3
		local q = ph(t, I + 0.03 + 0.14 * h(i, 431), I + 0.24 + 0.24 * h(i, 432))
		local r2, ha = mix(12, 26, h(i, 433)) * mix(0.7, 1.05, out(q)), mix(7, 19, h(i, 434) ^ 1.6) * (1 - q ^ 2)
		p("points", q > 0 and q < 1 and 6 + i % 3, axe(W(V(cos(a) * r2, ha * 0.42, sin(a) * r2)), D(V(cos(a) * 0.5 * hs(i, 435), 1, 0.3 * hs(i, 436)).Unit), cam), ha * 0.7, ha, 0, 1.8, BLANC)
	end
	for i = 1, 26 do -- feuilles de lumiere qui partent, ralentissent et s'amincissent
		local d = dome(i, 40, 0.02)
		local f = 0.32 + 0.80 * h(i, 42) ^ 1.4
		local u = t - I - 0.03 - 0.10 * h(i, 48)
		local z = math.clamp(u / f, 0, 1)
		local pos = V(0, 4, 0) + d * (10 + 26 * h(i, 43)) * out(z) - V(0, 5 * z * z, 0)
		local s = mix(1.6, 6.5, h(i, 44) ^ 2) * (1 - z ^ 2)
		p("points", u > 0 and u < f and pos.Y > 0 and 6 + i % 3, face(W(pos), cam, i + 3 * z * hs(i, 45)), s * mix(0.6, 1, h(i, 46)), s * 1.3, 0, 1.8, ({ BLANC, BLANC, NOIR, PALE, BLANC, BLANC, NOIR })[1 + i % 7])
	end
	-- sol : griffures tournantes au pinceau, qui restent puis se mangent ; un seul souffle rapide
	local q = t - I
	local tache = vite(ph(q, 0, 0.08))
	p("sol", q > 0 and q < 1.0 and (q < 0.70 and 1 or 4), sur(1, 1, 0.07, 0.5), mix(34, 66, tache), mix(34, 66, tache), 0, 1, NOIR)
	p("anneaux", q >= 1.0 and q < 1.3 and 4, sur(1, 1, 0.07, 0.5), 66, 66, 0, 1, NOIR)
	p("gerbes", q > 0 and q < 1.0 and 4, sur(0, 0, 0.10, 1.3), mix(20, 54, tache), mix(18, 48, tache), 0, 1, NOIR)
	vie("anneaux", 2, I + 0.02, 0.18, sur(0, 0, 0.42, t * 6), 34, 78, 0.6, 1.7, PALE)
	for i = 1, 8 do -- dernieres etincelles
		local d = dome(i, 52, 0)
		etoile(I + 0.16 + 0.75 * h(i, 54), 0.14 + 0.12 * h(i, 55), W(V(0, 3, 0) + d * V(22, 15, 16) * (0.5 + 0.5 * h(i, 56))), 2 + 7 * h(i, 57) ^ 2, BLANC, 1, 0.1 * hs(i, 58))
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
	for i = 1, 20 do -- couronne de dalles arrachees : quatre grandes, des moyennes, des miettes, avec des vides
		local a = i / 20 * TAU + hs(i, 230) * 0.20
		local gros = i % 5 == 2
		local s = gros and mix(9, 13, h(i, 231)) or mix(2, 6.5, h(i, 231) ^ 1.4)
		local k = dos(ph(t, I + 0.02 + 0.05 * h(i, 232), I + 0.14)) * (1 - inn(ph(t, 1.45 + 0.35 * h(i, 233), 1.8 + 0.35 * h(i, 233))))
		b(t > I + 0.02 and k > 0.01, sol * A(0, a, 0) * CF(0, mix(-s, s * 0.06, k), (gros and 23 or 20) + 7 * h(i, 234)) * A(-0.5 - 0.45 * h(i, 235), hs(i, 236) * 0.4, hs(i, 237) * 0.35), V(s, gros and mix(1.8, 3, h(i, 238)) or s * mix(0.5, 0.9, h(i, 238)), s * mix(0.7, 1.05, h(i, 239))))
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
	for i = 1, 20 do jet(i, I + 0.03, V(0, 0, 0), 1.1, i <= 5) end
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
	return tostring(gros and 2846 + 97 * qui or 212 + floor(h(k, 260 + qui) * 90)), V(hs(k, 261 + qui) * 2.6, 2.2 + 3.4 * out(q), 0), (gros and 1.7 or 1) * (1 + 0.6 * math.max(0, 1 - q * 6)), ph(q, 0.6, 1)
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
