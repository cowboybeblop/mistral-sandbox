--!nocheck
-- Liste des pieces du decor : { groupe, forme, materiau, CFrame, taille, couleur, ombre }
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local pi = math.pi
local function hex(s) return Color3.fromRGB(tonumber(s:sub(1, 2), 16), tonumber(s:sub(3, 4), 16), tonumber(s:sub(5, 6), 16)) end
local function h(i, k) return (math.abs(math.sin(i * 12.9898 + (k or 0) * 78.233)) * 43758.5453) % 1 end
return function()
	local L = {}
	local function p(g, forme, mat, cf, t, c, o) table.insert(L, { g, forme, mat, cf, t, type(c) == "string" and hex(c) or c, o ~= false }) end
	-- ciel peint : anneau de bandes, du violet a l'indigo
	for i, c in { "7f60c6", "6b50b8", "5642a6", "443694", "352c84", "292472", "1f1d62", "181850" } do
		for s = 0, 23 do
			local a = s / 24 * 2 * pi
			p("Ciel", "Bloc", "Neon", A(0, a, 0) * CF(0, -30 + i * 62 - 31, -900), V(238, 62.5, 2), c, false)
		end
	end
	-- lune : disques vus de face, derriere la zone de combat
	local lune = CF(34, 190, -860) * A(math.rad(10), 0, 0)
	local function disque(x, y, z, r, c) p("Ciel", "Cylindre", "Neon", lune * CF(x, y, z) * A(0, pi / 2, 0), V(1, r * 2, r * 2), c, false) end
	disque(0, 0, 0, 150, "3f3f9c"); disque(0, 0, 2, 129, "6673cc"); disque(0, 0, 4, 112, "b9ccf6"); disque(-6, 5, 6, 104, "dbe8fb")
	for i, q in { { -40, 36, 22 }, { 34, 54, 14 }, { 46, -18, 26 }, { -20, -52, 18 }, { -70, -12, 12 }, { 8, 8, 9 }, { 72, 38, 10 } } do
		disque(q[1], q[2], 8, q[3], "a9c0f0"); disque(q[1] + q[3] * 0.18, q[2] - q[3] * 0.18, 10, q[3] * 0.8, "c6d8fa")
	end
	-- nuages en boules, dessines en deux tons
	for n = 1, 13 do
		local a, y = (n * 0.52 - 3.4), 62 + 70 * h(n, 1)
		if math.abs(a) < 0.16 then y = 58 end
		local e = 70 + 60 * h(n, 2)
		for i = 0, 8 do
			local k = i / 8 * 2 - 1
			local r = e * (0.16 + 0.16 * h(n * 9 + i, 3)) * (1 - 0.45 * k * k)
			local cf = A(0, -a, 0) * CF(k * e, y + (1 - k * k) * e * 0.16 * h(n * 9 + i, 4), -760)
			p("Ciel", "Boule", "Neon", cf, V(r, r, r) * 2, n % 2 == 0 and "8a74cc" or "6a5cb8", false)
			p("Ciel", "Boule", "Neon", cf * CF(-r * 0.16, r * 0.2, r * 0.45), V(r, r, r) * 1.45, n % 2 == 0 and "b49be4" or "8d80d2", false)
		end
	end
	-- mer et reflets
	p("Mer", "Bloc", "SmoothPlastic", CF(0, -6, 0), V(2000, 2, 2000), "2c48ae", false)
	for i = 1, 70 do
		local z = -95 - 560 * h(i, 5) ^ 1.6
		p("Mer", "Bloc", "Neon", CF(34 * -z / 860 + (h(i, 6) - 0.5) * (22 - z * 0.13), -4.9, z), V(5 + 22 * h(i, 7), 0.1, 0.5 - z * 0.0035), "a9c4f6", false)
	end
	for i = 1, 60 do p("Mer", "Bloc", "Neon", CF((h(i, 8) - 0.5) * 900, -4.92, -100 - 500 * h(i, 9)), V(8 + 20 * h(i, 10), 0.1, 0.8), "4766cc", false) end
	-- iles au loin
	for i, q in { { -330, -560, 90 }, { 360, -520, 120 }, { 560, -300, 80 }, { -540, -260, 90 } } do
		for j = 1, 5 do
			local w = q[3] * (0.5 + 0.6 * h(i * 5 + j, 11))
			p("Iles", "Bloc", "SmoothPlastic", CF(q[1] + (j - 3) * q[3] * 0.42, -8, q[2] + 20 * h(j, i)) * A(0, h(j, 12) * 3, pi / 4), V(w, w, w), j % 2 == 0 and "3a3a92" or "2f2f7e", false)
		end
	end
	-- quai : dalles en relief
	p("Sol", "Bloc", "Slate", CF(0, -3.3, -4), V(150, 6, 96), "6a6698")
	local rangs = 16
	for r = 0, rangs - 1 do
		for i = -7, 7 do
			local n = r * 31 + i + 9
			p("Sol", "Bloc", "Slate", CF(i * 10 + (r % 2) * 5, -0.35 - 0.05 * h(n, 13), 41 - r * 6), V(9.75, 0.7, 5.75), ({ "a19cd2", "938ec6", "aca8dc" })[1 + math.floor(h(n, 14) * 2.99)])
		end
	end
	-- herbe au bord
	p("Sol", "Bloc", "Grass", CF(0, -2.6, -60), V(160, 6, 18), "27749a")
	for i = 1, 90 do
		local x, z = (h(i, 15) - 0.5) * 152, -51.5 - 16 * h(i, 16)
		local ha = 1.2 + 1.8 * h(i, 17)
		p("Herbe", "Coin", "SmoothPlastic", CF(x, 0.35 + ha / 2, z) * A(0, h(i, 18) * 6.28, 0), V(0.35, ha, 0.9), i % 2 == 0 and "2f86a4" or "3fa3b4", false)
	end
	-- palmiers
	for n, q in { { -52, -52, 15, 5 }, { -44, -56, 11, -3 }, { 55, -50, 16, -5 }, { 47, -57, 12, 3 }, { -64, 6, 15, 5 }, { 64, 2, 16, -5 } } do
		local prec = V(q[1], 0, q[2])
		for j = 1, 7 do
			local u = j / 7
			local s = V(q[1] + math.sin(u * 1.5) * q[4], u * q[3], q[2])
			p("Palmiers", "Cylindre", "Wood", CFrame.lookAt((prec + s) / 2, s) * A(0, pi / 2, 0), V((s - prec).Magnitude * 1.12, 2 - u * 0.8, 2 - u * 0.8), j % 2 == 0 and "4a3c84" or "5a4a98")
			prec = s
		end
		for f = 0, 7 do
			local a = f / 8 * 2 * pi + n
			local q0 = prec
			for j = 1, 3 do
				local d = V(math.cos(a), 0.42 - j * 0.42, math.sin(a)).Unit * 2.9
				p("Palmiers", "Bloc", "SmoothPlastic", CFrame.lookAt(q0 + d / 2, q0 + d), V(({ 1.5, 2, 1.1 })[j], 0.22, 3.2), f % 2 == 0 and "1f6a88" or "2a86a0")
				q0 += d
			end
		end
	end
	return L
end
