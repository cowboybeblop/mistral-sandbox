local fs = require("@lune/fs")
local serde = require("@lune/serde")
local X = require("./commun")
local G, Decor = X.charger("RaieTimeline.luau"), X.charger("Decor.luau")
local CFrame, V, Color3 = X.env.CFrame, X.env.Vector3.new, X.env.Color3
local function a3(x) return math.round(x * 1000) / 1000 end
local function comp(cf) local v = { cf:GetComponents() }; for i, q in v do v[i] = a3(q) end; return v end
local dec = {}
for _, d in Decor() do table.insert(dec, { d[2], d[3], comp(d[4]), { d[5].X, d[5].Y, d[5].Z }, { d[6].R, d[6].G, d[6].B }, d[7] }) end
table.insert(dec, { "Bloc", "Neon", comp(CFrame.new(0, 470, 0)), { 2000, 2, 2000 }, { 20 / 255, 20 / 255, 74 / 255 }, false })
fs.writeFile("d/decor.json", serde.encode("json", dec))
local sol, racine = CFrame.new(), CFrame.new(0, 3, G.PORTEE)
local function cle(t, ks)
	for i = 2, #ks do if t < ks[i][1] then local k = math.clamp((t - ks[i - 1][1]) / (ks[i][1] - ks[i - 1][1]), 0, 1); k = k * k * (3 - 2 * k); return ks[i - 1][2]:Lerp(ks[i][2], k), ks[i - 1][3]:Lerp(ks[i][3], k) end end
	return ks[#ks][2], ks[#ks][3]
end
local VUES = {
	jeu = function() return CFrame.lookAt(V(5, 7.6, 47.5), V(1.2, 9.6, 0)), 70 end, -- camera normale, derriere le joueur
	cine = function(t)
		local p, b = cle(t, { { -1, V(-10, 3.2, 20), V(0, 3.4, 31) }, { 0.55, V(-8, 2.4, 22), V(0, 3.2, 31) }, { 1.1, V(-27, 7, 27), V(0, 3, 10) }, { 1.5, V(-25, 5, 25), V(0, 5, 3) }, { 2.2, V(-21, 2.5, 38), V(0, 19, 0) },
			{ 2.95, V(-14, 2.5, 41), V(0, 20, 0) }, { 3.2, V(-20, 6, 41), V(0, 9, 0) }, { 4.2, V(-29, 11, 44), V(0, 7, 4) }, { 5.4, V(-34, 10, 42), V(0, 5, 10) } })
		return CFrame.lookAt(p, b), 62
	end,
}
for nom, vue in VUES do
	local images = {}
	for i = -9, 159 do
		local tr = i / 30
		local t = math.max(tr, 0)
		local cam, fov = vue(tr)
		local pose = G.pose(t, true)
		if t <= 0 then pose.Waist = pose.Waist * CFrame.Angles(math.sin(i * 0.2) * 0.02, 0, 0) end
		local os_ = X.squelette(racine, pose)
		local dd, roulis, df = G.camera(t, true)
		local f = nom == "cine" and 0.6 or 1
		local cc = cam * CFrame.new(dd * f) * CFrame.Angles(0, 0, roulis * f)
		local e, n = G.etat(t, true, sol, os_.RightHand.Position, cam.Position)
		local plans, cail, corps, cib = {}, {}, {}, {}
		if tr > 0 then for k = 1, n do local q = e[k]; if q.visible then table.insert(plans, { q.feuille, q.cellule, comp(q.cf), a3(q.l), a3(q.h), a3(q.transp), q.eclat }) end end end
		for k = 1, G.NB_CAILLOUX do local cf, s = G.caillou(k, t, true, sol); if cf then table.insert(cail, { comp(cf), { a3(s.X), a3(s.Y), a3(s.Z) }, k % 3 }) end end
		for _, o in X.OS do table.insert(corps, { o[1], comp(os_[o[1]]), { o[6].X, o[6].Y, o[6].Z } }) end
		for k, p0 in { V(-5.5, 0, 1), V(5.5, 0, -2) } do
			local d, b, to, bl = G.cible(p0, k == 1 and -1 or 1, t, true)
			table.insert(cib, { comp(G.placer(sol, d, b, to, CFrame.Angles(0, math.pi, 0))), bl })
		end
		local lp, lf = G.lumiere(t, true)
		local cel, trp = G.ecran(t, true)
		table.insert(images, { t = a3(tr), cam = comp(cc), fov = a3(fov + df * f), plans = plans, cail = cail, corps = corps, cib = cib, lum = { a3(lp.X), a3(lp.Y), a3(lp.Z), a3(lf) }, nuit = a3(G.nuit(t, true)), ecran = { cel or 0, a3(trp) } })
	end
	fs.writeFile(`d/{nom}.json`, serde.encode("json", images))
	print(nom, #images)
end
