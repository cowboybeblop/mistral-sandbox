--!nocheck
-- LAMES D'ECLIPSE : toute l'attaque est une fonction du temps, lue par le jeu et par l'apercu video.
-- 13 planches de formes differentes sur des plans, aiguilles en Neon, vrais blocs pour le sol.
local Raie = {}
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local rad, sin, cos, pi, floor = math.rad, math.sin, math.cos, math.pi, math.floor
local TAU = 2 * pi

local T = { lance = 0.34, salve = 0.56, fige = 1.00, impact = 1.12, libre = 1.8, fin = 3.0 }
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
	{ 0.56, "A", V(-3, 5, 3), 26, { 0.2, 0.1, 2.5 }, PALE, 0.62 }, { 0.61, "C", V(2, 6, 1), 40, { 0, 0.2, 0.62 }, PALE, 1 }, { 0.66, "A", V(4, 9, 0), 42, { -0.35, -0.5, 0.2 }, PALE, 0.45 },
	{ 0.71, "B", V(-5, 6, 1), 30, { -0.9, 0.3, 0.4 }, ROSE, 0.8 }, { 0.76, "T", V(-3, 9, 0), 60, { 0, -0.2, -0.95 }, ROSE, 1 }, { 0.81, "C", V(3, 5, 2), 30, { 0, 0.1, 1.9 }, NOIR, 1 },
	{ 0.86, "A", V(3, 7, 2), 52, { -0.15, 0.3, 3.7 }, PALE, 0.72 }, { 0.92, "T", V(1, 7, 2), 84, { 0, 0, -0.34 }, PALE, 1 },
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
	local PO = Raie.PORTEE / E
	local pied = V(0, 0, PO)

	-- 1. PREPARATION : lumiere au sol, anneaux fins, arcs qui se resserrent, etoile doree dans la main
	local k = ph(t, 0.03, T.lance)
	local vif = t > 0.03 and t < T.lance
	p("sol", vif and 4, sur(0, PO, 0.1), mix(5, 15, k), mix(5, 15, k), 0.35, 1.5, ROSE)
	vie("anneaux", 2, 0.05, 0.36, sur(0, PO, 0.14, 1), 15, 5, 0.6, 2, BLANC)
	vie("sol", 1, 0.02, 0.9, sur(0, PO, 0.08, t * -3), 6, 11, 0.5, 1, BLANC)
	for i = 1, 5 do
		local q = ph(t, 0.02 + i * 0.04, 0.24 + i * 0.035)
		local s = mix(12, 3.4, q * q)
		p("points", q > 0 and q < 1 and (i % 2 == 0 and 11 or 10), visible(Z(pied + V(0, 3, 0)) * A(hs(i, 1), h(i, 2) * TAU, i * 2 + t * 11), cam), s, s, 1 - sin(pi * q) ^ 0.5, 2.4, i % 2 == 0 and ROSE or BLANC)
	end
	p("eclipse", vif and 3, face(main, cam, t * 6), mix(0.6, 4.6, k), mix(0.6, 4.6, k), 0, 1.3)
	etoile(0.20, 0.24, vers(main, 1), 9, OR, 1, 0.2)
	for i = 1, 6 do -- losanges qui montent
		local q = ph(t, 0.04 + 0.03 * i, 0.34 + 0.03 * i)
		p("points", q > 0 and q < 1 and 9, face(W(pied + V(hs(i, 3) * 4, 0.5 + 6 * q, hs(i, 4) * 3)), cam, hs(i, 5) * 0.3), 0.7, 1.6 * (1 - q) + 0.2, 0, 2.2, i % 3 == 0 and OR or ROSE)
	end
	-- 2. LANCER : ruee de lumiere du joueur a la cible
	local L = T.lance
	vie("gerbes", 2, L - 0.01, 0.13, face(W(pied + V(0, 3.2, -2)), cam, 0.7), 10, 15, 0.3, 2.4, PALE)
	vie("gerbes", 4, L, 0.22, face(W(pied + V(0, 3, -1)), cam, 0.2), 12, 21, 0.3, 1, NOIR)
	vie("gerbes", 1, L, 0.26, face(W(pied + V(0, 3, -2.4)), cam, 1.4), 10, 24, 0.4, 2.6, ROSE)
	vie("anneaux", 1, L, 0.34, sur(0, PO, 0.2, 2), 6, 20, 0.2, 1.7, PALE)
	for i = 1, 4 do -- anneaux traverses par la ruee
		vie("points", ({ 6, 10, 6, 10 })[i], L + 0.025 * i, 0.26, visible(Z(V(0, 3.4, PO - 1 - i * 4.6)) * A(0.12 * hs(i, 6), 0.16 * hs(i, 7), i), cam), 4, 9 + 2.4 * (i % 3), 0.2, 2.2, ({ BLANC, OR, PALE, ROSE })[i])
	end
	local va = ph(t, L, T.salve + 0.02)
	for i = 1, 5 do -- faisceau : lames et lignes de vitesse de largeurs differentes
		local q = ph(t, L + 0.01 * i, L + 0.20 + 0.04 * i)
		local z1, z2 = mix(PO, 1, vite(ph(t, L, T.salve))), mix(PO, 2, inn(q))
		local long = math.max(z2 - z1, 0) + 4
		p("traits", q > 0 and q < 1 and ({ 1, 2, 2, 1, 4 })[i], axe(W(V(hs(i, 8) * 1.2, 3 + hs(i, 9) * 1.3, (z1 + z2) / 2)), D(V(0, 0.03, -1)), cam), ({ 5, 9, 6, 2.2, 3 })[i] * (1 - 0.6 * q), long, q ^ 3, ({ 2.4, 2, 1, 2.6, 2.6 })[i], ({ PALE, ROSE, NOIR, BLANC, OR })[i])
	end
	local vp = ph(t, L + 0.01, T.salve + 0.01)
	local pp = V(0, 3.6 + 1.6 * vp, mix(PO - 2, 0.5, vp))
	p("traits", vp > 0 and vp < 1 and 4, axe(W(pp + V(0, -0.2, 6)), D(V(0, 0.12, -1).Unit), cam), 5, 15 * math.min(1, vp * 4), 0.1, 1.9, ROSE)
	p("lameA", vp > 0 and vp < 1 and 1, visible(Z(pp) * A(0.5, 0, 0) * A(0, 0, 2.4 - 5 * vp), cam) * CF(0, 0, 0.3), 19, 19, 0.1, 1, NOIR)
	p("lameA", vp > 0 and vp < 1 and 1, visible(Z(pp) * A(0.5, 0, 0) * A(0, 0, 2.7 - 5 * vp), cam), 18, 18, 0, 1.6)
	p("eclipse", vp > 0 and vp < 1 and 3, face(W(pp), cam, t * 9), 8, 8, 0, 1.4)
	vie("traits", 2, L + 0.04, 0.62, sur(0.4, PO * 0.52, 0.16, 0), 9, 7, 0.35, 1, NOIR, 3.4)
	vie("traits", 1, L + 0.06, 0.40, sur(-0.6, PO * 0.55, 0.22, 0.03), 3.2, 2.2, 0.2, 1.9, ROSE, 9)
	for i = 1, 4 do -- arcs laisses derriere, de tailles differentes
		local z = PO * (1 - 0.23 * i)
		vie(i % 2 == 0 and "lameB" or "lameA", i % 2 == 0 and 2 or 3, L + 0.05 * i, 0.26, visible(Z(V(hs(i, 71) * 1.5, 3.5, z)) * base * A(0.3 * hs(i, 72), 0.5 * hs(i, 73), i * 1.9), cam), ({ 9, 15, 12, 19 })[i] * 0.7, ({ 9, 15, 12, 19 })[i], 0.3, 1.7, i % 2 == 0 and ROSE or BLANC)
	end

	-- 3. SALVE : douze coups, tous differents, avec leur double noir, une etoile et des eclats
	for i, s in SALVE do
		local t0, genre, centre, taille, a, coul = s[1], s[2], s[3], s[4], s[5], s[6]
		local dur = genre == "T" and 0.15 or genre == "A" and 0.20 or genre == "C" and 0.17 or 0.24
		local q = (t - t0) / dur
		local vu = q >= 0 and q < 1
		q = math.clamp(q, 0, 1)
		if genre == "T" or genre == "C" then -- coup droit ou courbe
			local ce = genre == "T" and 1 or i % 2 == 0 and 5 or 7
			local d = D(base:VectorToWorldSpace(V(-sin(a[3]), cos(a[3]), a[2])).Unit)
			local w, l = taille * (genre == "T" and 0.085 or 0.24) * (1 - q) ^ 0.7 + 0.15, taille * mix(0.55, 1.1, vite(q))
			p("traits", vu and ce, axe(W(centre) - (cam - W(centre)).Unit * 0.4, d, cam), w * 1.9, l * 0.95, 0.1 + 0.9 * q ^ 2, 1, NOIR)
			p("traits", vu and ce, axe(W(centre), d, cam), w, l, q ^ 4, 2.2, coul)
		else
			local f = genre == "A" and "lameA" or "lameB"
			local cel = 1 + floor(q * 3.99)
			local z = mix(0.55, 1.12, vite(q)) * taille
			local tour = a[3] + mix(-1.9, 0.45, vite(q))
			local pl = Z(centre) * base * A(a[1], a[2], 0)
			p(f, vu and cel, visible(pl * A(0, 0, tour - 0.22), cam) * CF(0, 0, 0.3), z * 1.07, z * 1.07 * s[7], 0.12 + 0.8 * q ^ 2, 1, NOIR)
			p(f, vu and cel, visible(pl * A(0, 0, tour), cam), z, z * s[7], ph(q, 0.8, 1), genre == "A" and 1.5 or 2.2, genre == "A" and BLANC or coul)
		end
		local ou = W(centre + V(hs(i, 11) * 5, hs(i, 12) * 4, hs(i, 13) * 4))
		etoile(t0 + 0.02, 0.17 + 0.1 * h(i, 14), vers(ou, 4), 4 + 13 * h(i, 15) ^ 2, ({ OR, BLANC, PALE })[1 + i % 3], ({ 1, 2, 3, 1 })[1 + i % 4], hs(i, 16) * 0.5)
		for j = 1, 2 do -- petits eclats triangulaires
			local x = i * 7 + j
			local z = (t - t0 - 0.02) / (0.30 + 0.25 * h(x, 17))
			local d = dome(x, 18, -0.5)
			p("points", z > 0 and z < 1 and 7 + x % 3, face(W(centre + d * (2 + 11 * out(math.clamp(z, 0, 1)))), cam, x + 5 * z), (0.8 + 2 * h(x, 19)) * (1 - 0.6 * z), (0.8 + 2 * h(x, 20)) * (1 - 0.6 * z), z ^ 4, 2.2, x % 3 == 0 and ROSE or BLANC)
		end
	end
	local sa = t > T.salve and t < T.fige + 0.04
	local ks = ph(t, T.salve, T.fige)
	p("sol", sa and 4, sur(0, 0, 0.12), mix(14, 34, out(ks)), mix(14, 34, out(ks)), 0.35, 1.5, ROSE)
	p("sol", t > T.salve and t < 2.7 and 1, sur(1, 1, 0.07, 0.4), mix(16, 32, out(ph(t, T.salve, 1.5))), mix(16, 32, out(ph(t, T.salve, 1.5))), 0.15 + 0.85 * ph(t, 2.0, 2.65), 1)
	p("points", sa and 4, face(W(V(0, 6, -3)), cam), mix(30, 48, out(ks)), mix(24, 34, out(ks)), 0.55, 1, VIOLET)
	for i = 1, 3 do -- eclairs casses entre les coups
		p("points", sa and h(i, g) > 0.62 and 16, face(W(C0 + V(hs(i, g + 1) * 9, hs(i, g + 2) * 6, 2)), cam, h(i, g + 3) * TAU), 5 + 8 * h(i, g + 4), 4 + 4 * h(i, g + 5), 0, 2.8, i % 2 == 0 and PALE or OR)
	end
	for i = 1, 1 do vie("filaments", 1, 0.80 + i * 0.12, 0.30, visible(Z(C0) * base * A(hs(i, 21) * 0.9, hs(i, 22) * 0.6, i * 2 + t * 4), cam), 16, 30, 0.2, 2.2, ({ PALE, OR, ROSE })[i]) end

	-- 4. ECLIPSE : tout se fige et rentre dans un disque noir
	local F, I = T.fige, T.impact
	local e = ph(t, F - 0.02, I)
	local ec = t > F - 0.02 and t < I + 0.03
	local te = cle(t, { { F - 0.02, 2 }, { F + 0.06, 24, out }, { F + 0.09, 20 }, { I + 0.02, 3, inn } })
	p("gerbes", ec and 4, face(vers(W(C0), 1), cam, 0.8 - t * 2), te * 2.6, te * 2.6, 0.05, 1, NOIR)
	p("eclipse", ec and 3, face(vers(W(C0), 2), cam, t * 3), te, te * 0.94, 0, 1.4)
	p("points", ec and 15, face(vers(W(C0), 3), cam, 0.12), 80 * (1 - 0.5 * e), 9, 0, 2.2, PALE)
	p("points", ec and 3, face(vers(W(C0), 3.4), cam, 0.5), 9 + 12 * e, 9 + 12 * e, 0, 2.2, BLANC)
	for i = 1, 3 do local q = ph(t, F + 0.02 * i, F + 0.06 + 0.02 * i); p(i == 2 and "lameB" or "lameA", q > 0 and q < 1 and 2, visible(Z(C0) * base * A(0.25 * hs(i, 74), 0.3 * hs(i, 75), i * 2.2 - 3 * q), cam), mix(36 + 9 * i, 9, q), mix(36 + 9 * i, 9, q) * 0.8, 0.1, 1.5, i == 2 and PALE or BLANC) end

	-- 5. IMPACT, en couches qui se suivent : etoile, soleil noir et lame, grand croissant, peinture jetee d'un cote
	local cx = W(C0)
	local et = ph(t, I, I + 0.15)
	p("points", et > 0 and et < 1 and 1, face(vers(cx, 15), cam, 0.42), mix(112, 60, et) * (1 - et ^ 3), 54 * (1 - et ^ 2), 0, 2.2, CREME)
	vie("gerbes", 2, I, 0.06, face(vers(cx, 6), cam, 0.3), 26, 38, 0.5, 1.8, PALE)
	-- voiles de couleur doux, decales
	vie("points", 4, I + 0.02, 0.62, face(W(V(5, 9, -9)), cam), 76, 112, 0.35, 1, VIOLET, 0.72)
	vie("points", 4, I + 0.10, 0.50, face(W(V(-9, 6, -7)), cam), 50, 82, 0.3, 1, ROSE, 0.7)
	-- encre et pointes derriere tout
	vie("gerbes", 4, I + 0.01, 0.42, face(W(V(2, 7, -5)), cam, 0.55), 50, 92, 0.45, 1, NOIR)
	vie("gerbes", 3, I + 0.05, 0.36, face(W(V(3, 8, -4)), cam, 0.9), 34, 62, 0.4, 1.4, ROSE)
	vie("gerbes", 1, I + 0.03, 0.26, face(vers(cx, -2), cam, 0.2), 44, 90, 0.4, 2, PALE)
	-- le soleil noir, un peu a gauche
	local so = W(V(-4, 7, 0))
	local ts = mix(6, 40, vite(ph(t, I, I + 0.10))) * (1 - 0.35 * ph(t, I + 0.16, I + 0.32))
	p("eclipse", t >= I and t < I + 0.32 and 3, face(vers(so, 1), cam, t * 2.2), ts, ts, ph(t, I + 0.20, I + 0.32), 1.3)
	-- une lame geante en travers, un coup de pinceau plus court
	for i = 1, 2 do
		local q = ph(t, I + 0.02 + 0.06 * i, I + 0.24 + 0.08 * i)
		local d = D(base:VectorToWorldSpace(i == 1 and V(0.84, 0.54, 0) or V(-0.50, 0.86, 0)).Unit)
		local l, w = ({ 120, 66 })[i] * mix(0.5, 1, vite(math.min(q * 1.6, 1))), ({ 12, 15 })[i] * (1 - q) ^ 0.55
		local vu, o = q > 0 and q < 1, vers(i == 1 and cx or W(V(-7, 12, 0)), 3 + i)
		p("traits", vu and (i == 1 and 1 or 7), axe(o - (cam - o).Unit * 0.6, d, cam), w * 2, l * 1.02, 0, 1, NOIR)
		p("traits", vu and (i == 1 and 1 or 7), axe(o, d, cam), w, l, 0, 2, i == 1 and PALE or ROSE)
	end
	-- croissants peints : un enorme, un moyen, un petit pres du sol. Ils claquent et se dechirent
	for i = 1, 3 do
		local q = (t - I - ({ 0.08, 0.16, 0.04 })[i]) / ({ 0.30, 0.24, 0.20 })[i]
		local vu = q > 0 and q < 1
		q = math.clamp(q, 0, 1)
		local z = ({ 92, 44, 58 })[i] * mix(0.62, 1.1, vite(q))
		local pl = Z(({ V(6, 9, 0), V(-11, 9, 3), V(1, 3, 2) })[i]) * base * A(({ -0.2, 0.5, 1.2 })[i], ({ -0.45, 0.6, 0.1 })[i], ({ -1.3, 2.0, 1.2 })[i] + ({ 2.5, 2.2, 2.8 })[i] * vite(q))
		local ap = ({ 0.8, 0.6, 1 })[i]
		p("lameA", vu and 1 + floor(q * 3.99), visible(pl * A(0, 0, -0.16), cam) * CF(0, 0, 0.4), z * 1.08, z * 1.08 * ap, 0.05 + 0.9 * q ^ 2, 1, NOIR)
		p("lameA", vu and 1 + floor(q * 3.99), visible(pl, cam), z, z * ap, ph(q, 0.75, 1), 1.35)
	end
	for i = 1, 9 do -- eclats et coups de pinceau, cinq dessins, longueurs tres inegales
		local a = ({ 0.10, 0.45, 0.80, 1.08, 1.40, 2.05, 2.45, 2.80, 3.05 })[i]
		local d = D(base:VectorToWorldSpace(V(cos(a), sin(a) + 0.08, 0.3 * hs(i, 24))).Unit)
		local q = ph(t, I + 0.05 + 0.08 * h(i, 25), I + 0.22 + 0.20 * h(i, 26))
		local l = mix(6, ({ 30, 16, 40, 12, 24, 14, 36, 11, 22 })[i], vite(q))
		local o = W(V(2, 4, 0)) + d * (l * 0.6 + 22 * out(q)) * E
		local ce = ({ 7, 8, 5, 6, 1, 6, 5, 8, 7 })[i]
		local w = ({ 7, 4.5, 11, 3.4, 1.6, 4, 9, 3, 5 })[i] * (1 - q) ^ 0.6 + 0.1
		p("traits", q > 0 and q < 1 and ce, axe(o - (cam - o).Unit, d, cam), w * 1.7, l * 1.08, q ^ 3, 1, NOIR)
		p("traits", q > 0 and q < 1 and ce, axe(o, d, cam), w, l, q ^ 5, 1.8, ({ PALE, ROSE, NOIR, BLANC, OR, NOIR, ROSE, VIOLET, NOIR })[i])
	end
	-- voute de verre au bord vif, vite partie
	vie("eclipse", 2, I + 0.10, 0.34, face(W(V(2, 4, 0)), cam, 1.1), 46, 78, 0.2, 1.2, PALE)
	vie("lameB", 1, I + 0.14, 0.26, visible(Z(V(3, 6, 0)) * base * A(0.1, -0.2, 0.9), cam), 60, 86, 0.2, 2, ROSE)
	-- peinture et fumee : quatre dessins differents, tailles du simple au quintuple
	for i, s in {
		{ 0.12, 2, 0, V(9, 10, 0), 50, -0.55, 0.34 }, { 0.16, 2, 1, V(-3, 8, -2), 62, 0.1, 0.62 }, { 0.15, 1, 0, V(8, 6, 2), 34, 0.3, 0.32 }, { 0.20, 1, 1, V(-12, 10, 1), 38, 0.7, 0.34 },
		{ 0.22, 2, 1, V(13, 7, 1), 40, -0.2, 0.56 }, { 0.21, 1, 1, V(14, 10, 2), 30, -0.8, 0.32 }, { 0.26, 2, 1, V(-15, 5, 3), 28, 0.25, 0.50 }, { 0.28, 1, 0, V(-7, 5, 5), 16, 1.4, 0.26 }, { 0.30, 2, 1, V(4, 15, -3), 30, -0.1, 0.54 },
		{ 0.24, 2, 0, V(-10, 14, -2), 26, 1.7, 0.30 }, { 0.36, 2, 1, V(21, 4, 4), 16, 0.2, 0.44 },
	} do
		local z = (t - I - s[1]) / s[7]
		local vu = z > 0 and z < 1
		z = math.clamp(z, 0, 1)
		local c = s[3] * 8 + 1 + floor(z * 7.99)
		p(s[2] == 1 and "explosion" or "flammes", vu and c, face(vers(W(s[4] * mix(0.7, 1.15, out(z)) + V(0, s[2] == 2 and s[3] == 1 and 5 * z or 0, 0)), 0.3 * i), cam, s[6]), s[5] * mix(0.9, 1.15, z), s[5] * mix(0.9, 1.15, z), ph(z, 0.86, 1), 1.3)
	end
	for i = 1, 3 do -- eclairs ramifies : trace different toutes les 2 images
		local k2 = floor(g / 2) + i * 5
		local a = ({ 0.5, 2.4, 1.4 })[i] + 0.45 * hs(k2, 76)
		local l = 18 + 26 * h(k2, 77)
		local d = D(base:VectorToWorldSpace(V(cos(a), sin(a), 0)))
		p("eclairs", t > I + 0.07 and t < I + 0.60 and h(k2, 78) > 0.4 and 1 + k2 % 8, axe(vers(W(V(1, 5, 0)), 4) + d * l * 0.62 * E, d, cam), l * 0.42, l, 0, 1.8, BLANC)
	end
	-- sol : encre, eclaboussure, un anneau, fissures, trace
	local reste = 1 - ph(t, 2.0, 2.7)
	p("gerbes", t > I + 0.02 and 4, sur(2, 0, 0.09, 0.8), mix(20, 60, vite(ph(t, I, I + 0.12))), mix(20, 60, vite(ph(t, I, I + 0.12))), 1 - 0.9 * (1 - ph(t, I + 0.6, I + 1.2)), 1, NOIR)
	p("sol", t > I and t < I + 0.7 and 4, sur(0, 0, 0.13), 74, 74, 0.45 + 0.55 * ph(t, I + 0.1, I + 0.7), 1.1, ROSE)
	vie("sol", 2, I + 0.04, 0.44, sur(1, 1, 0.36, 2.6), 36, 92, 0.3, 1.8, PALE)
	vie("sol", 2, I + 0.10, 0.40, sur(-1, 0, 0.30, 0.4), 24, 60, 0.3, 1.4, VIOLET)
	vie("anneaux", 2, I + 0.13, 0.46, sur(3, 2, 0.42, t * 5), 40, 96, 0.3, 1.8, ROSE)
	p("sol", t > I + 0.03 and 3, sur(0, 0, 0.10, 0.5), 48, 48, 1 - 0.95 * reste, 1, NOIR)
	p("sol", t > I + 0.03 and 3, sur(0, 0, 0.16, 0.5), 48, 48, ph(t, I + 0.30, I + 0.9), 2.2, ROSE)
	p("sol", t > I + 0.03 and 1, sur(0, 0, 0.08, 2.4), 64, 64, 1 - 0.85 * reste, 1)
	p("anneaux", t > I and 4, sur(0, 1, 0.07, 1.1), mix(30, 74, vite(ph(t, I, I + 0.10))), mix(26, 62, vite(ph(t, I, I + 0.10))), 1 - 0.97 * reste, 1, NOIR)
	-- eclats : triangles et losanges, vite partis
	for i = 1, 20 do
		local d = dome(i, 40, 0.1)
		local f, q = 0.32 + 0.45 * h(i, 42), t - I - 0.10
		local v0 = d * (34 + 34 * h(i, 43)) + V(0, 8, 0)
		local pos = V(0, 5, 0) + v0 * q * (1 - 0.45 * math.min(q, 1)) - V(0, 22 * q * q, 0)
		local s = (i <= 5 and 3 + 2.4 * h(i, 44) or 0.7 + 1.5 * h(i, 44)) * (1 - ph(q, 0, f) ^ 2)
		p("points", q > 0 and q < f and pos.Y > 0 and 7 + i % 3, face(W(pos), cam, i + q * 9 * hs(i, 45)), s, s * mix(0.55, 1.2, h(i, 46)), 0.05, 2, ({ BLANC, NOIR, PALE, ROSE, NOIR })[1 + i % 5])
	end
	for i = 1, 6 do -- lambeaux sombres et roses qui se detachent
		local q = ph(t, I + 0.30 + 0.03 * i, I + 0.70 + 0.06 * i)
		local a = i / 6 * TAU
		p("points", q > 0 and q < 1 and 14, face(W(V(cos(a) * (11 + 8 * out(q)), 5 + 8 * q, sin(a) * (7 + 5 * out(q)))), cam, hs(i, 47) + q), (5 + 5 * h(i, 48)) * (1 - 0.6 * q), (8 + 7 * h(i, 48)) * (1 - 0.4 * q), q ^ 2, i % 2 == 0 and 1 or 1.5, i % 2 == 0 and NOIR or ROSE)
	end
	for i = 1, 4 do -- eclairs qui courent sur les fissures
		local d = dome(i + floor(g / 2) * 11, 49, 0.15)
		local l = 9 + 13 * h(i, g)
		p("eclairs", t > I + 0.3 and t < I + 0.95 and h(i, floor(g / 2) + 50) > 0.5 and 1 + (g + i * 3) % 8, axe(W(V(hs(i, g + 1) * 11, 1, hs(i, g + 2) * 8) + d * l * 0.45), D(d), cam), l * 0.5, l, 0, 2.2, i % 2 == 0 and PALE or ROSE)
	end
	-- 6. FIN : scintillements, fumee sombre, poussiere
	for i = 1, 12 do
		local d = dome(i, 52, 0)
		etoile(I + 0.35 + 0.8 * h(i, 54), 0.22 + 0.16 * h(i, 55), W(V(0, 3, 0) + d * V(21, 17, 15) * (0.4 + 0.6 * h(i, 56))), 2 + 7 * h(i, 57) ^ 2, ({ OR, BLANC, ROSE, PALE })[1 + i % 4], 1, 0.1 * hs(i, 58))
	end
	for i = 1, 8 do
		local q = (t - I - 0.34 - 0.2 * h(i, 61)) / (0.45 + 0.3 * h(i, 62))
		local a = i / 8 * TAU
		p("fumee", q > 0 and q < 1 and 1 + floor(math.clamp(q, 0, 1) * 7.99), face(W(V(cos(a) * 11 * h(i, 63), 3 + 10 * math.max(q, 0) * (0.6 + 0.7 * h(i, 64)), sin(a) * 8 * h(i, 63))), cam, i + 0.5 * q), 9 + 10 * h(i, 65), 9 + 10 * h(i, 65), 0.2, 1, i % 4 == 0 and VIOLET or NOIR)
	end
	for i = 1, 7 do
		local q = (t - I - 0.10 - 0.12 * h(i, 66)) / (0.45 + 0.3 * h(i, 67))
		local a = i / 10 * TAU
		p("fumee", q > 0 and q < 1 and 9 + floor(math.clamp(q, 0, 1) * 7.99), face(W(V(cos(a) * (16 + 13 * out(math.clamp(q, 0, 1))), 1.6 + 2 * q, sin(a) * (13 + 11 * out(math.clamp(q, 0, 1))))), cam, i), 9 + 6 * h(i, 68), 6 + 4 * h(i, 68), 0.45, 1, POUSSIERE)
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
	for i, s in SALVE do gerbe(5, 90 + i * 9, s[1] + 0.02, s[3] * E, 17, 6, 0.36, -0.6, 2) end
	gerbe(54, 211, T.impact + 0.03, V(0, 4, 0), 50, 12, 0.85, 0.0, 6)
	for i = 1, 34 do -- etincelles lentes qui retombent
		local d, q = dome(i, 221, 0.25), t - T.impact - 0.1
		local f = 0.5 + 0.7 * h(i, 223)
		local v = d * (15 + 17 * h(i, 224))
		local pos = V(0, 4, 0) + v * q - V(0, 13 * q * q, 0)
		b(q > 0 and q < f and pos.Y > 0.1, sol * pos, sol:VectorToWorldSpace((v - V(0, 26 * q, 0)).Unit), 1.5 * (1 - q / f) + 0.2, 0.24 * (1 - q / f) + 0.05, ({ 5, 5, 1, 2 })[1 + i % 4])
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
	for i = 1, 26 do -- 13 grandes dalles dressees en cratere, 13 blocs plus petits
		local dalle = i % 2 == 1
		local a = i / 26 * TAU + hs(i, 230) * 0.10
		local s = dalle and mix(7, 13, h(i, 231)) or mix(2.4, 5.5, h(i, 231))
		local k = dos(ph(t, I + 0.03 + 0.04 * h(i, 232), I + 0.15)) * (1 - inn(ph(t, 1.95 + 0.4 * h(i, 233), 2.7)))
		local ep = dalle and mix(2, 3.6, h(i, 238)) or s * 0.8
		b(t > I + 0.03 and k > 0.01, sol * A(0, a, 0) * CF(0, mix(-s, s * 0.14, k), (dalle and 20 or 16) + 6 * h(i, 234)) * A(-0.45 - 0.55 * h(i, 235), hs(i, 236) * 0.35, hs(i, 237) * 0.35), V(s, ep, s * mix(0.7, 1.1, h(i, 239))))
	end
	local function jet(i, t0, centre, fort, gros)
		local a, q = h(i, 240) * TAU, t - t0
		local v0 = V(cos(a) * mix(4, 20, h(i, 241)) * fort, mix(20, 48, h(i, 242)) * fort, sin(a) * mix(4, 20, h(i, 241)) * fort)
		local s = gros and mix(3, 5.4, h(i, 243)) or mix(0.6, 2.2, h(i, 243))
		local fin = v0.Y / 42
		local u = math.clamp(q, 0, fin)
		local k = 1 - ph(q, fin + 0.5 * h(i, 244), fin + 0.5 * h(i, 244) + 0.35)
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
	return d, 0.02 * s * sin(t * 59), cle(t, { { 0, 0 }, { T.lance, -5 }, { T.lance + 0.1, 6, out }, { T.fige, 2 }, { T.impact, -9, inn }, { T.impact + 0.08, 9, out }, { 1.8, 0 } })
end
-- ColorCorrectionEffect : luminosite, contraste, saturation, teinte
function Raie.correction(t)
	local I = T.impact
	if t >= I + 0.07 and t < I + 0.14 then return -0.30, 3.2, -0.35, Color3.new(1, 0.86, 1) end -- image d'impact
	local fige = ph(t, T.fige - 0.04, T.fige + 0.05) * (t < I and 1 or 0)
	local eclair = t >= I and t < I + 0.035 and 0.28 or 0
	local suite = t >= I + 0.14 and math.exp(-(t - I - 0.14) * 5) or 0
	local sa = ph(t, T.lance, T.salve) * (1 - ph(t, I, I + 0.5))
	return -0.06 * sa - 0.17 * fige + eclair - 0.05 * suite, 0.12 * sa + 0.4 * fige + 0.3 * suite, 0.08 * sa - 0.25 * fige, Color3.new(1, 1 - 0.10 * sa - 0.10 * suite, 1)
end
Raie.LUEUR = rgb(255, 110, 215)
function Raie.lumiere(t)
	if t < T.lance then return V(0, 3, Raie.PORTEE), 0.35 * ph(t, 0, T.lance) end
	if t < T.impact then return V(0, 7, mix(Raie.PORTEE, 0, ph(t, T.lance, T.salve))), t < T.fige and 0.6 or 0.25 end
	return V(0, 8, 0), 1.0 * math.exp(-(t - T.impact) * 2.6)
end
-- position, bascule, tour, flash blanc
function Raie.cible(p0, cote, t)
	local I = T.impact
	local haut = out(ph(t, T.salve, 0.68)) * (1 - inn(ph(t, I, I + 0.02)))
	local coups = 0
	for i, s in SALVE do if t >= s[1] and t < s[1] + 0.05 then coups = i end end
	local loin = p0 + (p0.Magnitude > 0.5 and p0.Unit or V(cote, 0, 0)) * 13
	local q, ret = ph(t, I + 0.08, 1.95), doux(ph(t, 2.3, 2.85))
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
	return t >= 2.85 and 1 or t >= T.impact and 0.12 or v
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
local CLES = { { 0, "idle" }, { 0.18, "charge", out }, { 0.30, "charge" }, { 0.38, "abat", out }, { 0.50, "abat" }, { 0.58, "charge", out }, { 0.66, "frappe", out }, { 0.76, "charge" }, { 0.86, "abat", out }, { T.fige, "leve", out }, { T.impact - 0.06, "leve" }, { T.impact + 0.02, "frappe", inn }, { 1.65, "frappe" }, { 2.1, "idle" } }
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
