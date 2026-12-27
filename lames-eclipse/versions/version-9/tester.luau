local fs = require("@lune/fs")
local luau = require("@lune/luau")
local X = require("./commun")
local G = X.charger("EclipseTimeline.luau")
local Images = luau.load(luau.compile(fs.readFile("Images.luau")), { injectGlobals = true })()
local CFrame, Vector3 = X.env.CFrame, X.env.Vector3
local ok, ko = 0, 0
local function v(c, m) if c then ok += 1 else ko += 1; if ko < 15 then print("ECHEC", m) end end end
local ms = 0
for nom, d in G.PLANCHES do
	local t = os.clock()
	local px = Images.decoder(fs.readFile(`planches/{nom}.b64`), d[1] * d[3], d[2] * d[4])
	ms += os.clock() - t
	v(buffer.tostring(px) == fs.readFile(`planches/{nom}.rgba`), "image " .. nom)
end
print("decodage total", math.round(ms * 1000) .. " ms")
local function fini(cf) local s = 0; for _, c in { cf:GetComponents() } do s += math.abs(c) end; return s == s and s < 1e5 end
for _, sol in { CFrame.new(3, 0, 1) * CFrame.Angles(0, 0.7, 0), CFrame.new(-200, 40, 90) * CFrame.Angles(0, -2.4, 0) } do
	local main, cam = sol * Vector3.new(1, 4, 36), sol * Vector3.new(4, 12, 60)
	local n0, defs, nb, coul, nc, mp, mb, mc, dt = nil, nil, nil, nil, nil, 0, 0, 0, 0
	for i = 0, 440 do
		local t = i / 100
		local c0 = os.clock()
		local e, n = G.etat(t, sol, main, cam)
		local b, m = G.billes(t, sol, main)
		local c, k = G.blocs(t, sol)
		dt = math.max(dt, i > 5 and os.clock() - c0 or 0)
		n0, defs, nb, coul, nc = n0 or n, defs or e, nb or m, coul or b, nc or k
		v(n == n0 and m == nb and k == nc and #e == n and #b == m and #c == k, `nombre {t} {n} {m} {k}`)
		local vp, vb, vc = 0, 0, 0
		for j, q in e do
			v(q.feuille == defs[j].feuille, `ordre {t} {j}`)
			if q.visible then vp += 1; local d = G.PLANCHES[q.feuille]; v(fini(q.cf) and q.cellule % 1 == 0 and q.cellule >= 1 and q.cellule <= d[1] * d[2] and q.l > 0 and q.l < 200 and q.h < 200 and q.h > 0 and q.transp >= 0 and G.TEINTES[q.teinte] ~= nil, `plan {t} {j} {q.feuille} {q.cellule}`) end
		end
		for j, q in b do v(G.COULEURS[q.couleur] ~= nil and q.couleur == coul[j].couleur, "couleur"); if q.visible then vb += 1; v(fini(q.cf) and q.taille.X > 0, `bille {t} {j}`) end end
		for j, q in c do if q.visible then vc += 1; v(fini(q.cf) and q.taille.X > 0, `bloc {t} {j}`) end end
		mp, mb, mc = math.max(mp, vp), math.max(mb, vb), math.max(mc, vc)
		if i == 440 then v(vp + vb + vc == 0, `reste {vp} {vb} {vc}`) end
		local p = G.cible(Vector3.new(-5, 0, 2), -1, t)
		v(p.Y > -0.2 and p.Magnitude < 40, `cible {t}`)
	end
	print(`plans {n0} (max {mp}), aiguilles {nb} (max {mb}), blocs {nc} (max {mc}), calcul max {math.round(dt * 1e4) / 10} ms`)
end
for i = 0, 400 do -- chiffres et vie
	local t = i / 100
	v(G.vie(t) >= 0.1 and G.vie(t) <= 1, "vie")
	for k = 1, G.CHIFFRES do for q = 1, 2 do
		local txt, dec, ta, tr = G.chiffre(t, k, q)
		v(txt == nil or (tonumber(txt) ~= nil and dec.Magnitude < 9 and ta > 0.6 and ta < 3 and tr >= 0 and tr <= 1), `chiffre {t} {k}`)
		if t >= G.DUREE then v(txt == nil, "chiffre reste") end
	end end
end
local p, b = G.cible(Vector3.new(-5, 0, 2), -1, 4.4)
v((p - Vector3.new(-5, 0, 2)).Magnitude < 0.01 and math.abs(b) < 0.01, "retour cible")
print("ok", ok, "echecs", ko)
