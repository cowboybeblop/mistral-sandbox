--!nocheck
-- RAIE D'ORAGE : toute l'attaque est une fonction du temps, lue par le jeu et par l'apercu video.
-- Les effets sont des images 2D (planches) posees dans le monde sur des plans.
local Raie = {}
local V, CF = Vector3.new, CFrame.new
local rad, sin, cos, pi = math.rad, math.sin, math.cos, math.pi
local TAU = 2 * pi

local T = { frappe = 0.67, ombre = 0.72, sous = 1.15, jaillit = 1.53, sommet = 2.28, plonge = 2.95, impact = 3.17, eclate = 3.30, libre = 4.05, fin = 5.4 }
Raie.T = T
Raie.DUREE = T.fin
Raie.RAYON = 16 -- hitbox (studs)
Raie.PORTEE = 32 -- distance de visee du prototype

-- colonnes, lignes, largeur et hauteur d'une cellule (pixels)
Raie.PLANCHES = {
	raie1 = { 3, 3, 341, 341 }, raie2 = { 3, 3, 341, 341 }, explosion = { 3, 4, 341, 256 }, colonne = { 4, 2, 256, 512 },
	sol = { 2, 2, 512, 512 }, petits = { 4, 4, 256, 256 }, ecran = { 1, 2, 1024, 512 },
}
Raie.ORDRE = { "raie1", "raie2", "explosion", "sol", "colonne", "petits", "ecran" }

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

---------------------------------------------------------------- PLANS
-- La face avant (-Z) porte l'image. "roulis" tourne l'image dans le sens inverse des aiguilles d'une montre.
local function versCamera(pos, cam, roulis, avance)
	local but = V(cam.X, mix(pos.Y, cam.Y, 0.45), cam.Z)
	local cf = CFrame.lookAt(pos, but)
	return cf * CF(0, 0, -(avance or 0)) * CFrame.Angles(0, 0, -(roulis or 0))
end
-- pose au sol, haut de l'image vers l'avant du lanceur
local function auSol(sol, x, z, y, tour)
	return sol * CF(x, y, z) * CFrame.Angles(0, tour or 0, 0) * CFrame.Angles(-pi / 2, pi, 0)
end

-- image de la raie (1 a 18), position, inclinaison
local function etatRaie(t)
	if t < T.jaillit - 0.02 or t >= T.impact + 0.02 then return nil end
	local y = cle(t, { { T.jaillit - 0.02, -12 }, { T.sommet - 0.12, 25.5, function(k) return 1 - (1 - k) ^ 2.4 end }, { T.plonge - 0.12, 27 }, { T.plonge, 28.5 }, { T.impact, 5, function(k) return k ^ 1.8 end } })
	local a = cle(t, { { T.jaillit, -0.10 }, { T.sommet - 0.1, 0.07 }, { T.plonge - 0.16, 0 }, { T.plonge + 0.05, 2.75, inn }, { T.impact, 2.95 } })
	local n
	if t < T.sommet - 0.34 then n = 1 + math.floor(ph(t, T.jaillit, T.sommet - 0.34) * 3.99)
	elseif t < T.sommet - 0.1 then n = 5 + math.floor(ph(t, T.sommet - 0.34, T.sommet - 0.1) * 2.99)
	elseif t < T.plonge - 0.07 then n = 8 + math.floor((t - T.sommet + 0.1) * 12) % 6
	elseif t < T.plonge then n = 14
	else n = math.min(15 + math.floor((t - T.plonge) * 20), 18) end
	return n, y, a
end

-- sol : CFrame au centre de la zone, avant = direction du lanceur. main : main droite. cam : position camera.
-- Meme ordre d'appel a chaque image : l'objet n°i est toujours le meme.
function Raie.etat(t, touche, sol, main, cam, sortie)
	local r, n = sortie or {}, 0
	local g = math.floor(t * 15 + 1e-6) -- le dessin change 15 fois par seconde
	local function p(feuille, cellule, cf, l, ha, transp, eclat)
		n += 1
		local e = r[n]
		if not e then e = { feuille = feuille }; r[n] = e end
		e.visible = cellule ~= nil and transp < 0.98 and l > 0.05 and ha > 0.05
		if e.visible then e.cellule, e.cf, e.l, e.h, e.transp, e.eclat = cellule, cf, l, ha, math.max(transp, 0), eclat or 1.5 end
	end
	local function bb(x, y, z) return (sol * CF(x, y, z)).Position end
	local D = Raie.PORTEE
	local fin = 1 - ph(t, 4.7, 5.35)

	-- 1. Charge autour du poing
	local kc = ph(t, 0.05, 0.55)
	local vc = t > 0.05 and t < T.frappe
	p("petits", vc and 1 + g % 4 or nil, versCamera(main, cam, g * 0.7, 0.6), mix(0.8, 4.2, kc), mix(0.8, 4.2, kc), 0.05)
	for i = 0, 2 do
		local u = (t * 2.3 + i / 3) % 1
		local s = mix(15, 3, u ^ 1.5)
		p("petits", vc and 13 or nil, versCamera(main, cam, u * 3.4 + i * 2, 0.8 + i * 0.1), s, s, 1 - sin(u * pi) * kc)
	end
	for i = 0, 1 do
		local s = mix(4, 7, h(g, i))
		p("petits", vc and kc > 0.35 and 5 + (g + i) % 4 or nil, versCamera(main, cam, h(g, i + 3) * TAU, 1.2), s, s, 0)
	end

	-- 2. Coup au sol
	local kf = ph(t, T.frappe, T.frappe + 0.16)
	local vf = t >= T.frappe and kf < 1
	local zf = D - 3.2
	p("petits", vf and 12 or nil, versCamera(bb(0.8, 0.8, zf), cam, 0.2, 0.5), mix(7, 17, out(kf)), mix(5, 12, out(kf)), kf ^ 3, 2)
	for i = 0, 1 do
		local k = ph(t, T.frappe + i * 0.05, T.frappe + 0.36 + i * 0.08)
		local s = mix(3, 17 + 5 * i, out(k))
		p("sol", k > 0 and k < 1 and 4 or nil, auSol(sol, 0.8, zf, 0.14 + i * 0.03, i * 2 + t), s, s, k ^ 1.5)
	end
	local function fumee(nb, t0, dur, x0, z0, taille, etale, graine, creux)
		for i = 1, nb do
			local d = dur * mix(0.6, 1, h(i, graine))
			local k = ph(t, t0, t0 + d)
			local a = i / nb * TAU + h(i, graine + 1)
			local e = (creux or 0) + etale * mix(0.35, 1, h(i, graine + 2)) * out(k)
			local s = taille * mix(0.6, 1.2, h(i, graine + 3)) * (k < 0.2 and k / 0.2 or (1 - ph(k, 0.35, 1)) ^ 0.7)
			p("petits", k > 0 and k < 1 and 9 + i % 3 or nil, versCamera(bb(x0 + cos(a) * e, s * 0.28 + 0.1, z0 + sin(a) * e), cam), s, s, 0, 1)
		end
	end
	fumee(9, T.frappe, 0.5, 0.8, zf, 5.2, 6, 11)

	-- 3. L'ombre file sous le sol, avec sa trainee
	local ko = inn(ph(t, T.ombre, T.sous)) ^ 0.6
	local z = mix(zf - 2, 0, ko)
	local gros = out(ph(t, T.sous - 0.05, T.jaillit))
	local vo = t > T.ombre and t < T.jaillit + 0.1
	if not touche then vo = vo and t < T.jaillit - 0.1 end
	local L = math.min(zf - 2 - z, 15 * (1 - ph(t, T.sous - 0.12, T.sous + 0.06)))
	p("petits", vo and L > 1 and 16 or nil, auSol(sol, 0, z + L / 2 + 1, 0.08, 0), 8, L + 4, 0.05)
	local to = mix(13, 25, gros)
	p("sol", vo and 1 or nil, auSol(sol, 0, z, 0.12, gros * 3.2), to, to, 0, 1.2)

	-- 4. Tourbillon
	local s = ph(t, T.sous - 0.05, T.jaillit)
	local vt = s > 0 and t < T.jaillit + 0.14
	local at = 1 - s * (1 - ph(t, T.jaillit, T.jaillit + 0.14))
	p("sol", vt and 2 or nil, auSol(sol, 0, 0, 0.18, t * 9), mix(34, 20, s), mix(34, 20, s), at)
	p("sol", vt and 2 or nil, auSol(sol, 0, 0, 0.22, t * 13 + 2), mix(26, 13, s), mix(26, 13, s), at)

	-- 5. Colonne d'encre et d'eclairs (petite si l'attaque rate)
	local ec = touche and 1 or 0.38
	local kk = ph(t, T.jaillit - 0.03, T.jaillit + 0.56)
	p("colonne", kk > 0 and kk < 1 and 1 + math.floor(kk * 7.99) or nil, versCamera(bb(0, 18.6 * ec - 0.6, 0), cam), 19 * ec, 38 * ec, 0, 1.6)
	fumee(14, T.jaillit, 0.8, 0, 0, 9.5 * ec, 13 * ec, 21)

	-- 6. La raie
	local im, y, a = etatRaie(t)
	if not touche then im = nil end
	-- le centre de l'image est 7,5 studs sous le centre de la raie, dans son propre repere
	local pr = im and bb(0, y, 0) or bb(0, 0, 0)
	local cr = versCamera(pr, cam, a, 1.5) * CF(0, -7.5, 0)
	p("raie1", im and im <= 9 and im or nil, cr, 50, 50, 0, 1.35)
	p("raie2", im and im > 9 and im - 9 or nil, cr, 50, 50, 0, 1.35)
	for i = 1, 5 do
		local vu = im and t > T.sommet - 0.3 and h(g, i + 20) > 0.45
		local ang = h(g, i) * TAU
		local re = versCamera(pr, cam, 0, i <= 2 and -9 or 3)
		local cf = re * CF(cos(ang) * (i <= 2 and 30 or 16), sin(ang) * 7 + (i <= 2 and 8 or 0), 0) * CFrame.Angles(0, 0, h(g, i + 5) * TAU)
		local q = i <= 2 and 26 or 12
		p("petits", vu and 5 + (g + i) % 4 or nil, cf, q * 0.8, q, 0, 2)
	end

	-- 7. Explosion
	local ke = t - T.eclate
	local ve = touche and ke >= 0
	local ie = ve and ke < 1.02 and 1 + math.min(math.floor(ke * 12), 11) or nil
	p("sol", ve and fin > 0 and 3 or nil, auSol(sol, 0, 0, 0.10, t * 0.25), mix(12, 30, out(ph(ke, 0, 0.35))), mix(12, 30, out(ph(ke, 0, 0.35))), 1 - fin, 1.1)
	p("explosion", ie, versCamera(bb(0, 17.3, 0), cam), 56, 42, 0, 1.45)
	local ks = ph(ke, 0, 0.22)
	p("petits", ve and ks < 1 and 12 or nil, versCamera(bb(0, 5, 0), cam, 0.3, 4), mix(24, 62, out(ks)), mix(18, 44, out(ks)), ks ^ 2.5, 2.2)
	for i = 0, 2 do
		local k = ph(ke, 0.02 + i * 0.08, 0.62 + i * 0.1)
		local q = mix(10, 46 + 12 * i, out(k))
		p("sol", ve and k > 0 and k < 1 and 4 or nil, auSol(sol, 0, 0, 0.3 + i * 0.7, i * 1.9 + t * 0.6), q, q, k ^ 1.6, 1.8)
	end
	for i = 0, 2 do -- croissants au pinceau
		local k = ph(ke, 0.03 + i * 0.03, 0.42 + i * 0.03)
		local q = mix(26, 50 + i * 4, out(k))
		p("petits", ve and k > 0 and k < 1 and 14 or nil, versCamera(bb(0, 4, 0), cam, ({ 0.05, 1.5, 0.75 })[i + 1], -2 - i * 0.4), q, q, k ^ 1.2, 1.6)
	end
	for i = 1, 5 do
		local vu = ve and ke < 0.8 and h(g, i + 30) > 0.35
		local an = mix(0.15, 0.85, h(g, i)) * pi
		local q = mix(14, 24, h(g, i + 5))
		p("petits", vu and 5 + (g + i) % 4 or nil, versCamera(bb(0, 3, 0), cam, an - pi / 2, 6) * CF(0, q / 2, 0), q * 0.8, q, ph(ke, 0.4, 0.8), 2)
	end
	fumee(18, T.eclate + 0.04, touche and 1 or 1e-3, 0, 0, 8, 12, 31, 13) -- raté : durée nulle, donc rien

	-- 8. Braises
	for i = 1, 24 do
		local a0 = t - T.eclate - 0.15
		local vi = mix(0.8, 2.4, h(i, 41))
		local pos = bb(mix(-20, 20, h(i, 42)) + sin(t * 1.6 + i * 2) * 0.8, mix(2, 17, h(i, 43)) - math.max(a0, 0) * vi, mix(-16, 16, h(i, 44)))
		local q = mix(0.6, 1.5, h(i, 45)) * ph(a0, 0, 0.25) * (1 - ph(t, 4.3 + h(i, 46), 5.35))
		p("petits", touche and a0 > 0 and 15 or nil, versCamera(pos, cam), q, q, 0, 1.8)
	end
	return r, n
end

-- Cailloux : vraies pieces. renvoie CFrame et taille, ou nil
Raie.NB_CAILLOUX = 26
function Raie.caillou(i, t, touche, sol)
	local dep = i <= 10
	local t0, vit = dep and T.jaillit or T.eclate, dep and 30 or 42
	if not touche then vit *= 0.5; if not dep then return nil end end
	local a = t - t0
	if a <= 0 or a > 1.5 then return nil end
	local dir = i * 2.399
	local vh, vy = mix(5, 17, h(i, 51)), vit * mix(0.55, 1, h(i, 52))
	local y = vy * a - 42 * a * a
	if y < -1 then return nil end
	local s = mix(0.7, 2.1, h(i, 53) ^ 1.5) * (1 - ph(a, 1.1, 1.5))
	return sol * CF(cos(dir) * (3 + vh * a), y, sin(dir) * (3 + vh * a)) * CFrame.Angles(a * 7 * h(i, 54), a * 6 * h(i, 55), i), V(s, s * 0.8, s * 0.9)
end

---------------------------------------------------------------- CAMERA, ECRAN, NUIT
function Raie.camera(t, touche)
	local function sec(t0, f, d) return t >= t0 and f * (1 - ph(t, t0, t0 + d)) ^ 2 or 0 end
	local f = sec(T.frappe, 0.45, 0.3) + sec(T.jaillit, touche and 0.7 or 0.25, 0.45)
	if touche then f += sec(T.eclate, 1.3, 0.7) + 0.08 * ph(t, T.sous, T.jaillit) * (t < T.jaillit and 1 or 0) end
	local fov = cle(t, { { 0, 0 }, { 0.6, -6 }, { T.frappe + 0.04, 3, inn }, { T.sous, 0 }, { T.jaillit, touche and -4 or 0 }, { T.jaillit + 0.18, touche and 9 or 2, out }, { T.plonge, touche and 6 or 0 }, { T.impact, 0 }, { T.eclate + 0.06, touche and 12 or 0, out }, { T.eclate + 0.7, 0 } })
	local g = math.floor(t * 30)
	return V((h(g, 61) - 0.5) * 2 * f, (h(g, 62) - 0.5) * 2 * f, 0), (h(g, 63) - 0.5) * 0.03 * f, fov
end
-- image plein ecran : 1 = lignes de vitesse, 2 = image d'impact
function Raie.ecran(t, touche)
	if not touche then return nil, 1 end
	if t >= T.impact and t < T.eclate then return 2, 0 end
	if t >= T.plonge + 0.03 and t < T.impact then return 1, 0.1 end
	if t >= T.jaillit and t < T.jaillit + 0.22 then return 1, 0.35 + 0.6 * ph(t, T.jaillit, T.jaillit + 0.22) end
	if t >= T.eclate and t < T.eclate + 0.2 then return 1, 0.2 + 0.8 * ph(t, T.eclate, T.eclate + 0.2) end
	return nil, 1
end
function Raie.nuit(t, touche)
	return cle(t, { { 0, 0 }, { 0.6, 0.3 }, { T.jaillit, touche and 0.5 or 0.2 }, { T.sommet, touche and 0.4 or 0 }, { T.eclate, touche and 0.55 or 0 }, { 4.5, 0 } })
end
-- lumiere du sort : position relative, force 0 a 1
function Raie.lumiere(t, touche)
	if not touche then return V(0, 3, 0), t > T.jaillit and 0.4 * (1 - ph(t, T.jaillit, T.jaillit + 0.5)) or 0 end
	if t >= T.eclate then return V(0, 7, 0), (1 - ph(t, T.eclate, T.eclate + 1)) ^ 1.6 end
	local _, y = etatRaie(t)
	return V(0, math.max(y or 2, 6), 5), t > T.jaillit and 0.45 or ph(t, T.sous, T.jaillit) * 0.3
end

---------------------------------------------------------------- CIBLES
-- p0 : depart par rapport au centre. cote : -1 ou 1. renvoie position relative, bascule, tour, blanc
function Raie.cible(p0, cote, t, touche)
	if not touche or p0.Magnitude > Raie.RAYON then return p0, 0, 0, 0 end
	local pr = p0 * mix(1, 0.4, inn(ph(t, T.sous, T.jaillit)))
	local blanc = (t >= T.jaillit and t < T.jaillit + 0.07 or t >= T.impact and t < T.eclate + 0.05) and 1 or 0
	if t < T.jaillit then return pr, 0, 0, 0 end
	if t < T.eclate then
		local y = cle(t, { { T.jaillit, 0 }, { 2.15, 13 + cote * 1.4, out }, { T.plonge + 0.05, 13.6 + cote * 1.4 }, { T.impact, 1.5, function(k) return k * k end } })
		local x = cle(t, { { T.jaillit, pr.X }, { 2.15, cote * 11.5, out }, { T.plonge, cote * 12 }, { T.impact, cote * 2, inn } })
		return V(x, y, mix(pr.Z, 3, ph(t, T.jaillit, 2.1))), (t - T.jaillit) * 2.6, (t - T.jaillit) * cote * 1.2, blanc
	end
	local k = ph(t, T.eclate, T.eclate + 0.75)
	local rel = doux(ph(t, 4.75, 5.15))
	local b = mix(rad(-150), rad(90), out(k)) * (1 - rel)
	local pos = V(cote * mix(2, 17, out(k)), 9 * 4 * k * (1 - k) + 0.5 * k * (1 - rel), mix(3, 5, k))
	return pos:Lerp(p0, doux(ph(t, 5.0, 5.4))), b, 0, blanc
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
local CLES = { { 0, "idle" }, { 0.35, "charge", out }, { 0.53, "charge" }, { 0.61, "saut", out }, { T.frappe, "frappe", inn }, { 1.5, "frappe" }, { 1.75, "leve", dos }, { T.plonge - 0.05, "leve" }, { T.plonge + 0.12, "abat", inn }, { 3.75, "abat" }, { 4.3, "idle" } }
local RATE = { CLES[1], CLES[2], CLES[3], CLES[4], CLES[5], { 1.5, "frappe" }, { 2.0, "idle" } }
Raie.LIBRE = { [true] = 4.05, [false] = 1.9 }
local OS = { "Root", "Waist", "Neck", "RightShoulder", "RightElbow", "LeftShoulder", "LeftElbow", "RightHip", "RightKnee", "LeftHip", "LeftKnee" }
local ZERO = { 0, 0, 0 }
function Raie.pose(t, touche)
	local ks, a, b, k = touche and CLES or RATE, nil, nil, 1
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
