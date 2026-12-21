--!nonstrict
-- ArmurePose (skill armures-roblox) : pose sur un personnage R15 une armure en pièces conçue hors Studio.
-- Gabarit = Model avec un Part transparent par os R15 (même nom que l'os) et, sous chaque os, les pièces de l'armure.
-- Nom d'une pièce : « <nom>|<niveau><rôle><effets> », par exemple « Plastron|1p » ou « Plume|3o~jPD:CD:0.13:1.05:-1.35 ».
--   niveau : 1 à 9, facultatif côté conception (1 par défaut) ; options.niveau = N ne pose que les pièces de niveau <= N.
--   rôle   : une lettre libre (p plaque, l liseré, n lumière, o ornement…), transmise à options.teinte si fournie.
--   effets (tous facultatifs) :
--     ~r<groupe>:<vitesse>                         rotation continue autour de l'axe Z du pivot <groupe> (rad/s)
--     ~o<groupe>:<amplitude>:<fréquence>           balancement autour de l'axe Z du pivot (rad, rad/s)
--     ~h<amplitude>:<fréquence>                    houle verticale (studs, rad/s)
--     ~j<groupe>:<parent>:<amplitude>:<fréquence>:<phase>  articulation en chaîne (« - » = l'os) : le groupe se balance
--                                                  autour de son pivot ET suit son parent (ailes, queues, cous, bras)
--     ~f<amplitude>   flottement propre à la pièce · ~c<vitesse> teinte qui tourne · ~t<amplitude> transparence qui respire
--     ~s<amplitude>   taille qui pulse · ~p<préréglage> particules · ~l<préréglage> lumière · ~w<préréglage> traînée
-- Pivots : CFrameValue nommées <groupe> dans le dossier « Pivots » de l'os (repère du gabarit).
-- Les pièces d'un même mouvement sont soudées à une petite pièce invisible « ArmureGroupe » : seule elle est animée.
-- Les mouvements se jouent côté CLIENT : appeler ArmurePose.demarrerAnimations() une fois dans un LocalScript.
--
-- API :
--   ArmurePose.poser(personnage, gabarit, options?) -> nombre de pièces posées
--     options.niveau      : ne poser que les pièces de niveau <= niveau (nil = toutes)
--     options.teinte      : function(piece, role, niveau) pour recolorer (nil = couleurs du gabarit)
--     options.cacherCorps : true par défaut — masque les parties du corps et accessoires des os couverts (jamais la tête)
--   ArmurePose.retirer(personnage) · ArmurePose.demarrerAnimations()
local CollectionService = game:GetService("CollectionService")
local RunService = game:GetService("RunService")

local ArmurePose = {}

local ETINCELLE = "rbxasset://textures/particles/sparkles_main.dds"
local FUMEE = "rbxasset://textures/particles/smoke_main.dds"
-- préréglages de particules : couleur, texture, débit, vie, vitesse, taille, transparence de départ, accélération, éclat
ArmurePose.PARTICULES = {
	Poussiere = { c = Color3.fromRGB(255, 214, 140), tex = ETINCELLE, debit = 6, vie = { 1.5, 2.5 }, vitesse = { 0.2, 0.6 }, taille = 0.14, tr = 0.1, acc = Vector3.new(0, 0.3, 0), lum = 1 },
	Luciole = { c = Color3.fromRGB(190, 255, 120), tex = ETINCELLE, debit = 3, vie = { 2, 3.5 }, vitesse = { 0.1, 0.4 }, taille = 0.18, tr = 0, acc = Vector3.new(0, 0.1, 0), lum = 1 },
	Eclat = { c = Color3.fromRGB(210, 235, 255), tex = ETINCELLE, debit = 5, vie = { 0.8, 1.4 }, vitesse = { 0.2, 0.5 }, taille = 0.12, tr = 0, acc = Vector3.zero, lum = 1 },
	Brume = { c = Color3.fromRGB(235, 240, 248), tex = FUMEE, debit = 3, vie = { 2, 3 }, vitesse = { 0.1, 0.3 }, taille = 0.9, tr = 0.6, acc = Vector3.new(0, 0.1, 0), lum = 0 },
	Vide = { c = Color3.fromRGB(190, 90, 255), tex = ETINCELLE, debit = 8, vie = { 0.6, 1.2 }, vitesse = { 0.4, 1 }, taille = 0.16, tr = 0, acc = Vector3.zero, lum = 1 },
	Cendre = { c = Color3.fromRGB(236, 230, 220), tex = ETINCELLE, debit = 5, vie = { 2.5, 4 }, vitesse = { 0.1, 0.3 }, taille = 0.1, tr = 0.2, acc = Vector3.new(0, -0.5, 0), lum = 0.3 },
	Vent = { c = Color3.fromRGB(220, 250, 255), tex = FUMEE, debit = 6, vie = { 0.5, 0.9 }, vitesse = { 2, 4 }, taille = 0.3, tr = 0.7, acc = Vector3.zero, lum = 0.5 },
	Etoile = { c = Color3.fromRGB(255, 250, 220), tex = ETINCELLE, debit = 7, vie = { 1.2, 2.2 }, vitesse = { 0.3, 0.8 }, taille = 0.12, tr = 0, acc = Vector3.new(0.2, -0.6, 0), lum = 1 },
	-- niveau 10
	Tenebres = { c = Color3.fromRGB(30, 16, 40), tex = FUMEE, debit = 4, vie = { 2.5, 4 }, vitesse = { 0.3, 0.8 }, taille = 1.4, tr = 0.35, acc = Vector3.new(0, 0.6, 0), lum = 0 },
	Ame = { c = Color3.fromRGB(170, 245, 255), tex = ETINCELLE, debit = 6, vie = { 2, 3.5 }, vitesse = { 0.2, 0.6 }, taille = 0.2, tr = 0, acc = Vector3.new(0, 0.8, 0), lum = 1 },
	Braise = { c = Color3.fromRGB(255, 120, 60), tex = ETINCELLE, debit = 8, vie = { 1, 2 }, vitesse = { 0.4, 1 }, taille = 0.12, tr = 0, acc = Vector3.new(0, 1.2, 0), lum = 1 },
	Eclair = { c = Color3.fromRGB(200, 220, 255), tex = ETINCELLE, debit = 14, vie = { 0.15, 0.35 }, vitesse = { 3, 6 }, taille = 0.16, tr = 0, acc = Vector3.zero, lum = 1 },
	Bulle = { c = Color3.fromRGB(200, 240, 255), tex = ETINCELLE, debit = 5, vie = { 2, 3 }, vitesse = { 0.3, 0.7 }, taille = 0.25, tr = 0.3, acc = Vector3.new(0, 1.4, 0), lum = 0.4 },
	Plume = { c = Color3.fromRGB(255, 250, 235), tex = ETINCELLE, debit = 4, vie = { 3, 5 }, vitesse = { 0.2, 0.5 }, taille = 0.2, tr = 0, acc = Vector3.new(0.1, -0.4, 0), lum = 0.6 },
	Rune = { c = Color3.fromRGB(150, 210, 255), tex = ETINCELLE, debit = 8, vie = { 1.5, 2.5 }, vitesse = { 0.2, 0.5 }, taille = 0.14, tr = 0, acc = Vector3.new(0, 1, 0), lum = 1 },
}
-- traînées (niveau 100) : couleur au départ, couleur au bout, durée de vie (s), largeur (studs)
ArmurePose.TRAINEES = {
	Aube = { Color3.fromRGB(255, 244, 210), Color3.fromRGB(255, 190, 110), 0.6, 0.7 },
	Renard = { Color3.fromRGB(200, 240, 255), Color3.fromRGB(60, 150, 255), 0.5, 0.5 },
	Tempete = { Color3.fromRGB(230, 255, 250), Color3.fromRGB(60, 190, 200), 0.7, 1.2 },
}
ArmurePose.LUMIERES = { Chaude = { 2, 10 }, Froide = { 2, 10 }, Faible = { 1, 6 } } -- luminosité, portée
local TAG = "ArmureAnim"

local function particules(p: BasePart, nom: string)
	local d = ArmurePose.PARTICULES[nom]
	if not d then
		return
	end
	local e = Instance.new("ParticleEmitter")
	e.Name = "Armure" .. nom
	e.Texture = d.tex
	e.Color = ColorSequence.new(d.c)
	e.Rate = d.debit
	e.Lifetime = NumberRange.new(d.vie[1], d.vie[2])
	e.Speed = NumberRange.new(d.vitesse[1], d.vitesse[2])
	e.SpreadAngle = Vector2.new(180, 180)
	e.Acceleration = d.acc
	e.Size = NumberSequence.new({ NumberSequenceKeypoint.new(0, d.taille), NumberSequenceKeypoint.new(0.7, d.taille * 0.8), NumberSequenceKeypoint.new(1, 0) })
	e.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, d.tr), NumberSequenceKeypoint.new(1, 1) })
	e.LightEmission = d.lum
	e.Drag = 1
	e.Parent = p
end

local function lumiere(p: BasePart, nom: string)
	local d = ArmurePose.LUMIERES[nom]
	if not d then
		return
	end
	local l = Instance.new("PointLight")
	l.Name = "Armure" .. nom
	l.Color = p.Color
	l.Brightness = d[1]
	l.Range = d[2]
	l.Shadows = false
	l.Parent = p
end

local function trainee(p: BasePart, nom: string)
	local d = ArmurePose.TRAINEES[nom]
	if not d then
		return
	end
	-- deux points écartés le long de l'axe X de la pièce : le ruban balayé est large quand la pièce monte ou descend
	local a0 = Instance.new("Attachment")
	a0.Name = "TraineeA"
	a0.Position = Vector3.new(-d[4] / 2, 0, 0)
	a0.Parent = p
	local a1 = Instance.new("Attachment")
	a1.Name = "TraineeB"
	a1.Position = Vector3.new(d[4] / 2, 0, 0)
	a1.Parent = p
	local t = Instance.new("Trail")
	t.Name = "Armure" .. nom
	t.Attachment0, t.Attachment1 = a0, a1
	t.Color = ColorSequence.new(d[1], d[2])
	t.Lifetime = d[3]
	t.LightEmission = 1
	t.FaceCamera = false
	t.MinLength = 0.05
	t.Transparency = NumberSequence.new({ NumberSequenceKeypoint.new(0, 0.25), NumberSequenceKeypoint.new(1, 1) })
	t.WidthScale = NumberSequence.new({ NumberSequenceKeypoint.new(0, 1), NumberSequenceKeypoint.new(1, 0.2) })
	t.Parent = p
end

local BONES = {
	LowerTorso = true, UpperTorso = true, Head = true,
	LeftUpperArm = true, LeftLowerArm = true, LeftHand = true, RightUpperArm = true, RightLowerArm = true, RightHand = true,
	LeftUpperLeg = true, LeftLowerLeg = true, LeftFoot = true, RightUpperLeg = true, RightLowerLeg = true, RightFoot = true,
}
local FOLDER = "ArmurePose"

local function hide(part: BasePart)
	if part:GetAttribute("ArmureBaseTr") == nil then
		part:SetAttribute("ArmureBaseTr", part.Transparency)
	end
	part.Transparency = 1
end

function ArmurePose.retirer(model: Model)
	local f = model:FindFirstChild(FOLDER)
	if f then
		f:Destroy()
	end
	for _, d in model:GetDescendants() do
		if d:IsA("BasePart") and d:GetAttribute("ArmureBaseTr") ~= nil then
			d.Transparency = d:GetAttribute("ArmureBaseTr")
			d:SetAttribute("ArmureBaseTr", nil)
		end
	end
	model:SetAttribute("Armure", nil)
	model:SetAttribute("ArmureNiveau", nil)
end

local function eff(r: Vector3, axis: Vector3): number
	return Vector3.new(axis.X * r.X, axis.Y * r.Y, axis.Z * r.Z).Magnitude
end

-- « Plastron|1p » -> "Plastron", 1, "p" ; un nom sans suffixe -> nom, 1, "o"
local function lireNom(n: string): (string, number, string, string)
	local base, niv, role, fx = string.match(n, "^(.-)|(%d)(%a)(.*)$")
	if base then
		return base, tonumber(niv) :: number, role, fx
	end
	return n, 1, "o", ""
end

-- os du gabarit qui portent au moins une pièce de niveau <= L (sauf la tête)
local function osCouverts(template: Model, L: number)
	local t = {}
	for _, bone in template:GetChildren() do
		if bone:IsA("BasePart") and BONES[bone.Name] and bone.Name ~= "Head" then
			for _, d in bone:GetChildren() do
				if d:IsA("BasePart") then
					local _, niv = lireNom(d.Name)
					if niv <= L then
						t[bone.Name] = true
						break
					end
				end
			end
		end
	end
	return t
end

local function hideUnder(model: Model, couverts)
	local skin = model:FindFirstChild("SkinVoie") -- pièces de skin soudées aux os (facultatif : un Model « SkinVoie » sous le personnage)
	if skin then
		for _, p in skin:GetDescendants() do
			if p:IsA("BasePart") then
				local w = p:FindFirstChildWhichIsA("Weld")
				if w and w.Part0 and couverts[w.Part0.Name] then
					hide(p)
				end
			end
		end
	end
	for name in couverts do
		local p = model:FindFirstChild(name)
		if p and p:IsA("BasePart") then
			hide(p)
		end
	end
	for _, acc in model:GetChildren() do
		if acc:IsA("Accessory") then
			local handle = acc:FindFirstChild("Handle")
			local w = handle and handle:FindFirstChild("AccessoryWeld")
			local os = w and (if w.Part0 == handle then w.Part1 else w.Part0)
			if os and couverts[os.Name] then
				for _, d in acc:GetDescendants() do
					if d:IsA("BasePart") then
						hide(d)
					end
				end
			end
		end
	end
end

-- Renvoie le nombre de pièces posées.
function ArmurePose.poser(model: Model, template: Model, options: { niveau: number?, teinte: ((BasePart, string, number) -> ())?, cacherCorps: boolean? }?): number
	options = options or {}
	local L = if options.niveau then math.floor(options.niveau) else math.huge
	ArmurePose.retirer(model)
	if options.cacherCorps ~= false then
		hideUnder(model, osCouverts(template, L))
	end
	local folder = Instance.new("Folder")
	folder.Name = FOLDER
	local groupesDossier = Instance.new("Folder")
	groupesDossier.Name = "Groupes"
	groupesDossier.Parent = folder
	local groupes = {}
	local count = 0
	for _, bone in template:GetChildren() do
		if not (bone:IsA("BasePart") and BONES[bone.Name]) then
			continue
		end
		local target = model:FindFirstChild(bone.Name)
		if not (target and target:IsA("BasePart")) then
			continue
		end
		local r = Vector3.new(target.Size.X / bone.Size.X, target.Size.Y / bone.Size.Y, target.Size.Z / bone.Size.Z)
		local pivots = bone:FindFirstChild("Pivots")
		-- pivot d'un groupe, à l'échelle du personnage (repère de l'os)
		local function pivotDe(g: string): CFrame?
			local pv = pivots and pivots:FindFirstChild(g)
			if pv and pv:IsA("CFrameValue") then
				local rp = bone.CFrame:ToObjectSpace(pv.Value)
				return CFrame.new(rp.Position.X * r.X, rp.Position.Y * r.Y, rp.Position.Z * r.Z) * rp.Rotation
			end
			return nil
		end
		-- pièce invisible qui porte un groupe de mouvements (une par os et par combinaison ~r / ~o / ~h)
		local function groupe(mvt: string): (BasePart?, CFrame)
			local cle = bone.Name .. "|" .. mvt
			local g = groupes[cle]
			if g then
				return g.racine, g.base
			end
			local base = CFrame.identity
			local attr = {}
			for tok in string.gmatch(mvt, "~([^~]+)") do
				local k, v = string.sub(tok, 1, 1), string.sub(tok, 2)
				if k == "r" then
					local nomG, vit = string.match(v, "^(%w+):([%-%d%.]+)$")
					local pv = nomG and pivotDe(nomG)
					if pv then
						base = pv
						attr.AnimVitesse = tonumber(vit)
					end
				elseif k == "o" then
					local nomG, amp, fr = string.match(v, "^(%w+):([%-%d%.]+):([%-%d%.]+)$")
					local pv = nomG and pivotDe(nomG)
					if pv then
						base = pv
						attr.AnimOscAmp, attr.AnimOscFreq = tonumber(amp), tonumber(fr)
					end
				elseif k == "h" then
					local amp, fr = string.match(v, "^([%-%d%.]+):([%-%d%.]+)$")
					attr.AnimHouleAmp, attr.AnimHouleFreq = tonumber(amp), tonumber(fr)
				end
			end
			if next(attr) == nil then
				groupes[cle] = { racine = nil, base = CFrame.identity }
				return nil, CFrame.identity
			end
			local racine = Instance.new("Part")
			racine.Name = "ArmureGroupe"
			racine.Size = Vector3.new(0.05, 0.05, 0.05)
			racine.Transparency = 1
			racine.CanCollide, racine.CanQuery, racine.CanTouch, racine.Massless, racine.CastShadow = false, false, false, true, false
			racine.CFrame = target.CFrame * base
			local w = Instance.new("Weld")
			w.Name = "ArmureWeld"
			w.Part0 = target
			w.Part1 = racine
			w.C0 = base
			w.Parent = racine
			racine:SetAttribute("AnimBase", base)
			for k, v in attr do
				racine:SetAttribute(k, v)
			end
			racine:SetAttribute("AnimPhase", 0)
			CollectionService:AddTag(racine, TAG)
			racine.Parent = groupesDossier
			groupes[cle] = { racine = racine, base = base }
			return racine, base
		end
		-- articulations (~j) déclarées sur cet os : groupe -> parent, amplitude, fréquence, phase
		local defsJ = {}
		for _, d in bone:GetChildren() do
			if d:IsA("BasePart") then
				local g, par, amp, fr, ph = string.match(d.Name, "~j(%w+):([%w%-]+):([%-%d%.]+):([%-%d%.]+):([%-%d%.]+)")
				if g and not defsJ[g] then
					defsJ[g] = { par = par, amp = tonumber(amp), fr = tonumber(fr), ph = tonumber(ph) }
				end
			end
		end
		local racinesJ = {}
		-- racine d'une articulation, soudée à la racine de son parent (ou à l'os) ; renvoie aussi son pivot dans le repère de l'os
		local function racineJoint(g: string): (BasePart?, CFrame)
			local deja = racinesJ[g]
			if deja then
				return deja.racine, deja.pivot
			end
			local def, pv = defsJ[g], pivotDe(g)
			if not (def and pv) then
				racinesJ[g] = { racine = nil, pivot = CFrame.identity }
				return nil, CFrame.identity
			end
			local parent, pivotParent = nil, CFrame.identity
			if def.par ~= "-" then
				parent, pivotParent = racineJoint(def.par)
			end
			local base = if parent then pivotParent:Inverse() * pv else pv
			local racine = Instance.new("Part")
			racine.Name = "ArmureGroupe"
			racine.Size = Vector3.new(0.05, 0.05, 0.05)
			racine.Transparency = 1
			racine.CanCollide, racine.CanQuery, racine.CanTouch, racine.Massless, racine.CastShadow = false, false, false, true, false
			racine.CFrame = target.CFrame * pv
			local w = Instance.new("Weld")
			w.Name = "ArmureWeld"
			w.Part0 = parent or target
			w.Part1 = racine
			w.C0 = base
			w.Parent = racine
			racine:SetAttribute("AnimBase", base)
			racine:SetAttribute("AnimOscAmp", def.amp)
			racine:SetAttribute("AnimOscFreq", def.fr)
			racine:SetAttribute("AnimOscPhase", def.ph)
			racine:SetAttribute("AnimJoint", g)
			CollectionService:AddTag(racine, TAG)
			racine.Parent = groupesDossier
			racinesJ[g] = { racine = racine, pivot = pv }
			return racine, pv
		end
		for _, d in bone:GetChildren() do
			if not d:IsA("BasePart") then
				continue
			end
			local nom, niv, role, fx = lireNom(d.Name)
			if niv > L then
				continue
			end
			local rel = bone.CFrame:ToObjectSpace(d.CFrame)
			local p = d:Clone()
			p.Name = nom
			if options.teinte then
				options.teinte(p, role, niv)
			end
			p.Anchored, p.CanCollide, p.CanQuery, p.CanTouch, p.Massless = false, false, false, false, true
			p.Size = d.Size * Vector3.new(eff(r, rel.RightVector), eff(r, rel.UpVector), eff(r, rel.LookVector))
			local c0 = CFrame.new(rel.Position.X * r.X, rel.Position.Y * r.Y, rel.Position.Z * r.Z) * rel.Rotation
			-- mouvements de groupe (~r, ~o, ~h) : la pièce est soudée à la racine de son groupe
			local mvt = ""
			for tok in string.gmatch(fx, "~[roh][^~]*") do
				mvt ..= tok
			end
			local racine, base = nil, CFrame.identity
			local jg = string.match(fx, "~j(%w+):")
			if jg then
				racine, base = racineJoint(jg)
			elseif mvt ~= "" then
				racine, base = groupe(mvt)
			end
			local weld = Instance.new("Weld")
			weld.Name = "ArmureWeld"
			weld.Part0 = racine or target
			weld.Part1 = p
			weld.C0 = if racine then base:Inverse() * c0 else c0
			weld.Parent = p
			-- effets propres à la pièce
			local propre = false
			for tok in string.gmatch(fx, "~([^~]+)") do
				local k, v = string.sub(tok, 1, 1), string.sub(tok, 2)
				if k == "p" then
					particules(p, v)
				elseif k == "l" then
					lumiere(p, v)
				elseif k == "w" then
					trainee(p, v)
				elseif k == "f" then
					p:SetAttribute("AnimFlotte", tonumber(v))
					p:SetAttribute("AnimC0", weld.C0)
					propre = true
				elseif k == "c" then
					p:SetAttribute("AnimTeinte", tonumber(v))
					p:SetAttribute("AnimCouleur", p.Color)
					propre = true
				elseif k == "t" then
					p:SetAttribute("AnimPulse", tonumber(v))
					p:SetAttribute("AnimTr", p.Transparency)
					propre = true
				elseif k == "s" then
					p:SetAttribute("AnimEchelle", tonumber(v))
					p:SetAttribute("AnimTaille", p.Size)
					propre = true
				end
			end
			if propre then
				p:SetAttribute("AnimPhase", count * 0.7)
				CollectionService:AddTag(p, TAG)
			end
			p.Parent = folder
			count += 1
		end
	end
	folder.Parent = model
	model:SetAttribute("Armure", template.Name)
	model:SetAttribute("ArmureNiveau", if L == math.huge then nil else L)
	return count
end

-- CLIENT : joue les rotations et flottements des pièces marquées (à appeler une fois, par exemple dans un LocalScript).
-- Seules les armures à moins de DISTANCE_ANIM studs de la caméra sont animées.
ArmurePose.DISTANCE_ANIM = 160
function ArmurePose.demarrerAnimations()
	if ArmurePose._connexion then
		return
	end
	ArmurePose._connexion = RunService.RenderStepped:Connect(function()
		local t = os.clock()
		local cam = workspace.CurrentCamera
		local origine = cam and cam.CFrame.Position
		for _, p in CollectionService:GetTagged(TAG) do
			if origine and (p.Position - origine).Magnitude > ArmurePose.DISTANCE_ANIM then
				continue
			end
			-- racine d'un groupe : rotation, balancement, houle
			local base = p:GetAttribute("AnimBase")
			if base then
				local w = p:FindFirstChild("ArmureWeld")
				if w then
					local c = base
					local vitesse = p:GetAttribute("AnimVitesse")
					if vitesse then
						c = c * CFrame.Angles(0, 0, t * vitesse)
					end
					local amp = p:GetAttribute("AnimOscAmp")
					if amp then
						c = c * CFrame.Angles(0, 0, amp * math.sin(t * (p:GetAttribute("AnimOscFreq") or 1) + (p:GetAttribute("AnimOscPhase") or 0)))
					end
					local houle = p:GetAttribute("AnimHouleAmp")
					if houle then
						c = c + Vector3.new(0, houle * math.sin(t * (p:GetAttribute("AnimHouleFreq") or 1)), 0)
					end
					w.C0 = c
				end
				continue
			end
			local phase = p:GetAttribute("AnimPhase") or 0
			local teinte, couleur = p:GetAttribute("AnimTeinte"), p:GetAttribute("AnimCouleur")
			if teinte and couleur then
				local h, s, v = couleur:ToHSV()
				p.Color = Color3.fromHSV((h + t * teinte) % 1, s, v)
			end
			local pulse = p:GetAttribute("AnimPulse")
			if pulse then
				p.Transparency = math.clamp((p:GetAttribute("AnimTr") or 0) + pulse * (0.5 + 0.5 * math.sin(t * 2 + phase)), 0, 1)
			end
			local echelle, taille = p:GetAttribute("AnimEchelle"), p:GetAttribute("AnimTaille")
			if echelle and taille then
				p.Size = taille * (1 + echelle * math.sin(t * 2 + phase))
			end
			local f, c0 = p:GetAttribute("AnimFlotte"), p:GetAttribute("AnimC0")
			if f and c0 then
				local w = p:FindFirstChild("ArmureWeld")
				if w then
					w.C0 = c0 + Vector3.new(0, f * math.sin(t * 1.6 + phase), 0)
				end
			end
		end
	end)
end

return ArmurePose
