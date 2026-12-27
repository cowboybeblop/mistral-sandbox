--!nocheck
-- Place de pierre d'un petit bourg, de jour. Liste de pieces : groupe, forme, materiau, CFrame, taille, couleur, ombre
local V, CF, A, RGB = Vector3.new, CFrame.new, CFrame.Angles, Color3.fromRGB
return function()
	local L = {}
	local function b(g, f, m, cf, t, c, o) table.insert(L, { g, f, m, cf, t, c, o ~= false }) end
	local PIERRE, JOINT, HERBE, FEN = RGB(164, 166, 172), RGB(120, 122, 130), RGB(34, 132, 52), RGB(36, 44, 70)
	b("Sol", "Bloc", "Concrete", CF(0, -2, 4), V(200, 4, 156), PIERRE)
	for i = -8, 8 do b("Joints", "Bloc", "Concrete", CF(i * 12, -0.04, 4), V(0.2, 0.12, 156), JOINT, false) end
	for i = -6, 6 do b("Joints", "Bloc", "Concrete", CF(0, -0.04, i * 12 + 4), V(200, 0.12, 0.2), JOINT, false) end
	b("Sol", "Bloc", "Concrete", CF(0, -1.4, -75), V(200, 4, 2.4), RGB(120, 118, 126))
	b("Sol", "Bloc", "Grass", CF(0, -2.2, -92), V(560, 4.8, 32), HERBE)
	b("Sol", "Bloc", "Grass", CF(-150, -2.2, 6), V(100, 4.6, 170), HERBE)
	b("Sol", "Bloc", "Grass", CF(150, -2.2, 6), V(100, 4.6, 170), HERBE)
	b("Sol", "Bloc", "Grass", CF(0, -2.2, 110), V(560, 4.6, 56), HERBE)
	-- grand mur d'enceinte clair avec bandeaux, fenetres hautes, tour ronde a gauche
	local MUR, MUR2 = RGB(188, 194, 214), RGB(160, 166, 190)
	b("Murs", "Bloc", "Concrete", CF(34, 62, -112), V(250, 132, 20), MUR)
	b("Murs", "Bloc", "Concrete", CF(34, 3, -101.4), V(250, 7, 2), MUR2)
	b("Murs", "Bloc", "Concrete", CF(34, 66, -101.4), V(250, 3, 2), MUR2)
	for i = 0, 6 do b("Murs", "Bloc", "SmoothPlastic", CF(-54 + i * 28, 78, -101.8), V(5, 9, 0.6), FEN, false) end
	b("Murs", "Cylindre", "Concrete", CF(-104, 62, -96) * A(0, 0, math.pi / 2), V(132, 48, 48), MUR)
	b("Murs", "Cylindre", "Concrete", CF(-104, 40, -96) * A(0, 0, math.pi / 2), V(3, 50, 50), MUR2)
	b("Murs", "Bloc", "SmoothPlastic", CF(-104, 56, -96) * A(0, 0.75, 0) * CF(0, 0, 23.9), V(5, 9, 1), FEN, false)
	b("Murs", "Bloc", "SmoothPlastic", CF(-104, 24, -96) * A(0, 0.75, 0) * CF(0, 0, 23.9), V(5, 9, 1), FEN, false)
	-- maisons a toit bleu et a toit rouille
	for i, q in { { 150, -40, -1.2, 44, 26, RGB(206, 200, 192), RGB(158, 78, 58) }, { -156, -30, 1.2, 40, 24, RGB(172, 130, 98), RGB(70, 92, 130) } } do
		local cf = CF(q[1], 0, q[2]) * A(0, q[3], 0)
		b("Maisons", "Bloc", "Concrete", cf * CF(0, q[5] / 2, 0), V(q[4], q[5], 26), q[6])
		b("Maisons", "Coin", "Slate", cf * CF(0, q[5] + 6, 7.5), V(q[4] + 4, 12, 15) , q[7])
		b("Maisons", "Coin", "Slate", cf * CF(0, q[5] + 6, -7.5) * A(0, math.pi, 0), V(q[4] + 4, 12, 15), q[7])
		b("Maisons", "Bloc", "Wood", cf * CF(-4, 5, 13.1), V(6, 10, 0.6), RGB(92, 62, 44), false)
		for j = -1, 1, 2 do b("Maisons", "Bloc", "SmoothPlastic", cf * CF(j * q[4] * 0.33, q[5] * 0.62, 13.1), V(5, 6, 0.6), FEN, false) end
	end
	-- arbres ronds, reverberes, caisses
	for i, q in { { -62, -86, 1.0 }, { 74, -86, 1.2 }, { -124, -40, 1.5 }, { 122, -20, 1.4 }, { 98, -88, 0.8 } } do
		local s = q[3]
		b("Arbres", "Bloc", "Wood", CF(q[1], 6 * s, q[2]) * A(0, i, 0.06), V(2, 13, 2) * s, RGB(98, 72, 56))
		for j, d in { V(0, 14, 0), V(3, 16, 1), V(-2.6, 15.4, -1.6) } do b("Arbres", "Bloc", "Grass", CF(V(q[1], 0, q[2]) + d * s) * A(0.35 * j, i + j, 0.4), V(9, 7, 8) * s * (j == 1 and 1 or 0.7), RGB(48, 126 + j * 8, 70)) end
	end
	for i, q in { { -52, -70 }, { 48, -70 } } do
		b("Rue", "Bloc", "SmoothPlastic", CF(q[1], 7, q[2]), V(0.8, 14, 0.8), RGB(48, 46, 56))
		b("Rue", "Bloc", "SmoothPlastic", CF(q[1], 14.6, q[2]), V(2.2, 2.6, 2.2), RGB(250, 226, 160), false)
	end
	for i, q in { { 58, -62, 6 }, { 64, -60, 5 }, { 60.5, -62, 4, 7.9 } } do b("Rue", "Bloc", "Wood", CF(q[1], q[4] or q[3] / 2, q[2]) * A(0, i * 0.4, 0), V(q[3], q[3], q[3]), RGB(142, 100, 62)) end
	b("Mer", "Bloc", "SmoothPlastic", CF(0, -9, -900), V(3000, 6, 1200), RGB(40, 140, 214), false)
	return L
end
