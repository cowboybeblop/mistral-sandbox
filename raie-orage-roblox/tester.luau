local fs = require("@lune/fs")
local luau = require("@lune/luau")
local X = require("./commun")
local G = X.charger("RaieTimeline.luau")
local Images = luau.load(luau.compile(fs.readFile("Images.luau")), { injectGlobals = true })()
local CFrame, Vector3 = X.env.CFrame, X.env.Vector3
local ok, ko = 0, 0
local function v(c, m) if c then ok += 1 else ko += 1; print("ECHEC", m) end end
for nom, d in G.PLANCHES do
	local t = os.clock()
	local px = Images.decoder(fs.readFile(`planches/{nom}.b64`), d[1] * d[3], d[2] * d[4])
	v(buffer.tostring(px) == fs.readFile(`planches/{nom}.rgba`), "image " .. nom)
	print(nom, math.round((os.clock() - t) * 1000) .. " ms")
end
local sol, main, cam = CFrame.new(3, 0, 1) * CFrame.Angles(0, 0.7, 0), Vector3.new(1, 4, 30), Vector3.new(4, 9, 50)
local n0, defs
local maxv = 0
for _, touche in { true, false } do
	for i = 0, 540 do
		local t = i / 100
		local e, n = G.etat(t, touche, sol, main, cam)
		n0, defs = n0 or n, defs or e
		local bon, vus = n == n0, 0
		for k, q in e do
			bon = bon and q.feuille == defs[k].feuille
			if q.visible then
				vus += 1
				local s, d = 0, G.PLANCHES[q.feuille]
				for _, c in { q.cf:GetComponents() } do s += c end
				bon = bon and s == s and q.cellule % 1 == 0 and q.cellule >= 1 and q.cellule <= d[1] * d[2] and q.l > 0
			end
		end
		maxv = math.max(maxv, vus)
		v(bon, `etat {t} {touche}`)
		if i == 540 then v(vus == 0, `reste {vus} plans, touche={touche}`) end
		local p, b, tr = G.cible(Vector3.new(-5, 0, 2), -1, t, touche)
		v(p.Y > -0.2 and p.Magnitude < 30, `cible {t}`)
	end
end
local p, b = G.cible(Vector3.new(-5, 0, 2), -1, 5.4, true)
v((p - Vector3.new(-5, 0, 2)).Magnitude < 0.01 and math.abs(b) < 0.01, "retour cible")
local bas, haut = 9, -9
for i = 0, 540 do
	local t = i / 100
	local s = X.squelette(CFrame.new(0, 3, 0), G.pose(t, true))
	local y = math.min(s.LeftFoot.Position.Y, s.RightFoot.Position.Y) - 0.1
	if t < 0.5 or t > 0.68 then bas, haut = math.min(bas, y), math.max(haut, y) end
end
print(string.format("pied le plus bas : de %.2f a %.2f studs du sol", bas, haut))
print("plans", n0, "visibles au plus", maxv, "| ok", ok, "echecs", ko)
