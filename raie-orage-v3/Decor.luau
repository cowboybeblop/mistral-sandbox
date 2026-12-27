--!nocheck
-- Place forte au bord de la mer, de jour. Liste de pieces : groupe, forme, materiau, CFrame, taille, couleur, ombre
local V, CF, A, RGB = Vector3.new, CFrame.new, CFrame.Angles, Color3.fromRGB
return function()
	local L = {}
	local function b(g, f, m, cf, t, c, o) table.insert(L, { g, f, m, cf, t, c, o ~= false }) end
	local PIERRE, JOINT, MUR, MUR2, HERBE, FEN = RGB(150, 153, 160), RGB(104, 107, 116), RGB(164, 178, 212), RGB(140, 154, 192), RGB(38, 132, 48), RGB(34, 58, 104)
	b("Sol", "Bloc", "Concrete", CF(0, -2, 6), V(190, 4, 150), PIERRE)
	for i = -9, 9 do b("Joints", "Bloc", "Concrete", CF(i * 10, -0.04, 6), V(0.22, 0.12, 150), JOINT, false) end
	for i = -7, 8 do b("Joints", "Bloc", "Concrete", CF(0, -0.04, i * 10 + 1), V(190, 0.12, 0.22), JOINT, false) end
	b("Sol", "Bloc", "Grass", CF(0, -2.2, -82), V(420, 4.6, 26), HERBE)
	b("Sol", "Bloc", "Concrete", CF(0, -1.7, -68.5), V(190, 4, 1.4), RGB(122, 126, 138))
	b("Sol", "Bloc", "Grass", CF(-115, -2.2, 6), V(40, 4.6, 150), HERBE)
	b("Sol", "Bloc", "Grass", CF(112, -2.2, 6), V(34, 4.6, 150), HERBE)
	b("Sol", "Bloc", "Grass", CF(0, -2.2, 96), V(420, 4.6, 30), HERBE)
	-- rempart
	b("Murs", "Bloc", "Concrete", CF(-30, 24, -100), V(150, 56, 14), MUR)
	b("Murs", "Bloc", "Concrete", CF(-30, 41, -92.6), V(150, 2.4, 1.6), MUR2)
	for i = 0, 11 do b("Murs", "Bloc", "Concrete", CF(-99 + i * 12.6, 55, -96), V(6.4, 6, 6), MUR) end
	for i = 0, 5 do b("Murs", "Bloc", "SmoothPlastic", CF(-86 + i * 22, 32, -92.9), V(3.4, 6, 0.5), FEN, false) end
	-- tour ronde a gauche, phare a droite
	b("Murs", "Cylindre", "Concrete", CF(-104, 38, -84) * A(0, 0, math.pi / 2), V(84, 40, 40), MUR)
	b("Murs", "Cylindre", "Concrete", CF(-104, 82, -84) * A(0, 0, math.pi / 2), V(6, 46, 46), MUR2)
	for i = 0, 2 do b("Murs", "Bloc", "SmoothPlastic", CF(-104, 24 + i * 18, -84) * A(0, -0.42, 0) * CF(0, 0, 19.8), V(3.4, 6, 1), FEN, false) end
	b("Murs", "Bloc", "Concrete", CF(92, 11, -104), V(66, 28, 20), RGB(152, 166, 204))
	b("Murs", "Coin", "Concrete", CF(92, 30, -99) , V(68, 10, 12), RGB(52, 84, 150))
	for i = 0, 4 do b("Murs", "Bloc", "SmoothPlastic", CF(66 + i * 13, 11, -93.8), V(5, 11, 0.6), RGB(222, 230, 246), false); b("Murs", "Bloc", "SmoothPlastic", CF(66 + i * 13, 10.5, -93.6), V(3.4, 9.4, 0.6), FEN, false) end
	b("Murs", "Cylindre", "Concrete", CF(150, 40, -150) * A(0, 0, math.pi / 2), V(90, 16, 16), RGB(226, 232, 244))
	b("Murs", "Cylindre", "Concrete", CF(150, 58, -150) * A(0, 0, math.pi / 2), V(14, 16.6, 16.6), RGB(196, 66, 62))
	b("Murs", "Cylindre", "SmoothPlastic", CF(150, 90, -150) * A(0, 0, math.pi / 2), V(9, 12, 12), RGB(250, 226, 150))
	b("Murs", "Boule", "SmoothPlastic", CF(150, 96, -150), V(14, 14, 14), RGB(52, 84, 150))
	-- arbres, caisses, tonneaux
	for i, q in { { 48, -80, 1 }, { 60, -86, 0.8 }, { 36, -84, 0.75 }, { -112, -30, 1.1 }, { -108, 4, 0.9 }, { 108, -40, 1.1 }, { 112, -6, 0.9 } } do
		local s = q[3]
		b("Arbres", "Bloc", "Wood", CF(q[1], 5 * s, q[2]) * A(0, i, 0.05), V(1.8, 12, 1.8) * s, RGB(112, 76, 50))
		for j, d in { V(0, 13, 0), V(3, 11, 1), V(-3, 11.6, -1), V(0.6, 11, -3) } do b("Arbres", "Bloc", "Grass", CF(V(q[1], 0, q[2]) + d * s) * A(j * 0.4, i + j, 0.3), V(8.5, 6.5, 8.5) * s * (j == 1 and 1 or 0.72), RGB(34, 118 + j * 6, 62)) end
	end
	for i, q in { { 84, -58, 6 }, { 90, -56, 5 }, { 85, -52, 4 }, { -84, -60, 6 }, { -78, -61, 4.5 } } do b("Caisses", "Bloc", "Wood", CF(q[1], q[3] / 2, q[2]) * A(0, i * 0.7, 0), V(q[3], q[3], q[3]), RGB(156, 110, 66)); b("Caisses", "Bloc", "Wood", CF(q[1], q[3] / 2, q[2]) * A(0, i * 0.7, 0), V(q[3] + 0.3, 0.8, q[3] + 0.3), RGB(104, 70, 44)) end
	-- mer et rochers lointains
	b("Mer", "Bloc", "SmoothPlastic", CF(0, -9, -300), V(2400, 6, 1800), RGB(26, 124, 196), false)
	for i, q in { { 260, -420, 70 }, { 330, -440, 46 }, { 420, -380, 60 } } do b("Mer", "Bloc", "Slate", CF(q[1], q[3] * 0.25, q[2]) * A(0.1, i, 0.12), V(q[3] * 1.5, q[3], q[3]), RGB(92, 116, 160), false); b("Mer", "Bloc", "Grass", CF(q[1], q[3] * 0.78, q[2]) * A(0.1, i, 0.12), V(q[3] * 1.5, 6, q[3]), RGB(52, 140, 82), false) end
	return L
end
