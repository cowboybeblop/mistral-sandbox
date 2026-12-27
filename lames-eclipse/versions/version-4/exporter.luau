local fs = require("@lune/fs")
local serde = require("@lune/serde")
local X = require("./commun")
local G, Decor = X.charger("EclipseTimeline.luau"), X.charger("Decor.luau")
local CFrame, V = X.env.CFrame, X.env.Vector3.new
local function a3(x) return math.round(x * 1000) / 1000 end
local function comp(cf) local v = { cf:GetComponents() }; for i, q in v do v[i] = a3(q) end; return v end
local te = {}
for i, c in G.TEINTES do te[i] = { c.R, c.G, c.B } end
fs.writeFile("d/teintes.json", serde.encode("json", te))
local dec = {}
for _, d in Decor() do table.insert(dec, { d[2], d[3], comp(d[4]), { d[5].X, d[5].Y, d[5].Z }, { d[6].R, d[6].G, d[6].B }, d[7] }) end
fs.writeFile("d/decor.json", serde.encode("json", dec))
local sol, racine = CFrame.new(), CFrame.new(0, 3, G.PORTEE)
local VUES = {
	jeu = { CFrame.lookAt(V(25, 29, 66), V(1.5, 7.5, 5)), 70, 1 },
	cote = { CFrame.lookAt(V(-58, 15, 40), V(0, 9, 9)), 66, 0.9 },
}
for nom, vue in VUES do
	local images = {}
	for i = -8, 100 do
		local tr = i / 30
		local t = math.max(tr, 0)
		local pose = G.pose(t)
		if t <= 0 then pose.Waist = pose.Waist * CFrame.Angles(math.sin(i * 0.2) * 0.02, 0, 0) end
		local os_ = X.squelette(racine, pose)
		local dd, roulis, df = G.camera(t)
		local cam = vue[1]
		local cc = cam * CFrame.new(dd * vue[3]) * CFrame.Angles(0, 0, roulis * vue[3])
		local main = os_.RightHand.Position
		local plans, billes, blocs, corps, cib = {}, {}, {}, {}, {}
		if tr > 0 then
			for _, q in G.etat(t, sol, main, cam.Position) do if q.visible then table.insert(plans, { q.feuille, q.cellule, comp(q.cf), a3(q.l), a3(q.h), a3(q.transp), q.eclat, q.teinte }) end end
			for _, q in G.billes(t, sol, main) do if q.visible then table.insert(billes, { comp(q.cf), a3(q.taille.X), a3(q.taille.Z), q.couleur }) end end
			for k, q in G.blocs(t, sol) do if q.visible then table.insert(blocs, { comp(q.cf), { a3(q.taille.X), a3(q.taille.Y), a3(q.taille.Z) }, k % 3 }) end end
		end
		for _, o in X.OS do table.insert(corps, { o[1], comp(os_[o[1]]), { o[6].X, o[6].Y, o[6].Z } }) end
		for k, p0 in { V(-3, 0, 1.5), V(3.5, 0, -2) } do
			local d, b, to, bl = G.cible(p0, k == 1 and -1 or 1, t)
			local pl = G.placer(sol, d, b, to, CFrame.Angles(0, math.pi, 0))
			local ch = {}
			for q = 1, G.CHIFFRES do
				local txt, dec, ta, tr2 = G.chiffre(tr, q, k)
				if txt then table.insert(ch, { txt, a3(pl.X + dec.X), a3(pl.Y + 3 + dec.Y), a3(pl.Z), a3(ta), a3(tr2), q == G.CHIFFRES }) end
			end
			table.insert(cib, { comp(pl), bl, { a3(pl.X), a3((pl * CFrame.new(0, 3, 0)).Y + 3.4), a3(pl.Z) }, a3(G.vie(tr)), ch })
		end
		local lp, lf = G.lumiere(t)
		local cb, ccn, cs, ct = G.correction(t)
		table.insert(images, { t = a3(tr), cam = comp(cc), fov = a3(vue[2] + df * vue[3]), plans = plans, billes = billes, blocs = blocs, corps = corps, cib = cib, lum = { a3(lp.X), a3(lp.Y), a3(lp.Z), a3(lf) }, corr = tr < 0 and { 0, 0, 0, 1, 1, 1 } or { cb, ccn, cs, ct.R, ct.G, ct.B } })
	end
	fs.writeFile(`d/{nom}.json`, serde.encode("json", images))
	print(nom, #images)
end
