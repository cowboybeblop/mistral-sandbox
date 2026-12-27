local fs = require("@lune/fs")
local luau = require("@lune/luau")
local rbx = require("@lune/roblox")
local M = {}
M.env = { CFrame = rbx.CFrame, Vector3 = rbx.Vector3, Color3 = rbx.Color3 }
function M.charger(chemin)
	return luau.load(luau.compile(fs.readFile(chemin)), { debugName = chemin, environment = M.env, injectGlobals = true })()
end
-- Mannequin R15 en blocs : { nom, parent, articulation, C0 (dans le parent), centre (depuis le pivot), taille }
local CF, V = rbx.CFrame, rbx.Vector3.new
M.OS = {
	{ "LowerTorso", nil, "Root", V(0, -0.8, 0), V(0, 0, 0), V(2, 0.45, 1) },
	{ "UpperTorso", "LowerTorso", "Waist", V(0, 0.2, 0), V(0, 0.8, 0), V(2, 1.6, 1) },
	{ "Head", "UpperTorso", "Neck", V(0, 0.8, 0), V(0, 0.6, 0), V(1.2, 1.2, 1.2) },
	{ "RightUpperArm", "UpperTorso", "RightShoulder", V(1.45, 0.55, 0), V(0, -0.4, 0), V(0.9, 1.15, 0.95) },
	{ "RightLowerArm", "RightUpperArm", "RightElbow", V(0, -0.5, 0), V(0, -0.45, 0), V(0.86, 1.0, 0.9) },
	{ "RightHand", "RightLowerArm", nil, V(0, -0.55, 0), V(0, -0.1, 0), V(0.9, 0.35, 0.95) },
	{ "LeftUpperArm", "UpperTorso", "LeftShoulder", V(-1.45, 0.55, 0), V(0, -0.4, 0), V(0.9, 1.15, 0.95) },
	{ "LeftLowerArm", "LeftUpperArm", "LeftElbow", V(0, -0.5, 0), V(0, -0.45, 0), V(0.86, 1.0, 0.9) },
	{ "LeftHand", "LeftLowerArm", nil, V(0, -0.55, 0), V(0, -0.1, 0), V(0.9, 0.35, 0.95) },
	{ "RightUpperLeg", "LowerTorso", "RightHip", V(0.5, -0.18, 0), V(0, -0.46, 0), V(0.95, 1.0, 0.97) },
	{ "RightLowerLeg", "RightUpperLeg", "RightKnee", V(0, -0.46, 0), V(0, -0.46, 0), V(0.92, 1.0, 0.93) },
	{ "RightFoot", "RightLowerLeg", "RightAnkle", V(0, -0.46, 0), V(0, -0.08, -0.05), V(0.95, 0.2, 1.1) },
	{ "LeftUpperLeg", "LowerTorso", "LeftHip", V(-0.5, -0.18, 0), V(0, -0.46, 0), V(0.95, 1.0, 0.97) },
	{ "LeftLowerLeg", "LeftUpperLeg", "LeftKnee", V(0, -0.46, 0), V(0, -0.46, 0), V(0.92, 1.0, 0.93) },
	{ "LeftFoot", "LeftLowerLeg", "LeftAnkle", V(0, -0.46, 0), V(0, -0.08, -0.05), V(0.95, 0.2, 1.1) },
}
-- pose -> CFrame de chaque piece (racine = HumanoidRootPart, centre a 3 studs du sol)
function M.squelette(racine, pose)
	local r = {}
	for _, o in M.OS do
		local parent = o[2] and r[o[2]] or racine
		r[o[1]] = parent * CF.new(o[4]) * (o[3] and pose[o[3]] or CF.new()) * CF.new(o[5])
	end
	return r
end
return M
