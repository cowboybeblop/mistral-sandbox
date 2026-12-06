-- UI : interface de l'atelier (choix d'aura, barre de coups, compteur de combo, flash plein écran, bandes d'ultime).
local Util = require(script.Parent.Util)
local Aura = require(script.Parent.Aura)
local N = Util.N
local C = Color3.fromRGB

local UI = {}
UI.cb = { aura = nil, action = nil }
local gui, flashFrame, barTop, barBottom, titleLabel, comboLabel, pips, auraButtons, descLabel, intensityFill, statsLabel
local comboT = 0

local FONT = Enum.Font.GothamBold

local function label(parent, props)
  props.BackgroundTransparency = props.BackgroundTransparency or 1
  props.Font = props.Font or FONT
  props.TextColor3 = props.TextColor3 or C(235, 240, 255)
  return N("TextLabel", props, parent)
end

function UI.build()
  local pg = game:GetService("Players").LocalPlayer:WaitForChild("PlayerGui")
  local old = pg:FindFirstChild("ComboKitUI")
  if old then old:Destroy() end
  gui = N("ScreenGui", { Name = "ComboKitUI", ResetOnSpawn = false, IgnoreGuiInset = true, DisplayOrder = 10 }, pg)

  -- panneau des auras (à gauche)
  local panel = N("Frame", { Size = UDim2.fromOffset(300, 392), Position = UDim2.new(0, 18, 0.5, -196), BackgroundColor3 = C(10, 12, 22), BackgroundTransparency = 0.22, BorderSizePixel = 0 }, gui)
  N("UICorner", { CornerRadius = UDim.new(0, 12) }, panel)
  N("UIStroke", { Color = C(90, 110, 190), Transparency = 0.5, Thickness = 1.5 }, panel)
  label(panel, { Size = UDim2.new(1, -20, 0, 26), Position = UDim2.fromOffset(14, 8), Text = "AURAS  ·  touches 1 à 6", TextSize = 15, TextXAlignment = Enum.TextXAlignment.Left, TextColor3 = C(170, 190, 255) })
  auraButtons = {}
  for i, id in ipairs(Aura.ORDER) do
    local info = Aura.INFO[id]
    local b = N("TextButton", { Size = UDim2.new(1, -24, 0, 38), Position = UDim2.fromOffset(12, 40 + (i - 1) * 44), BackgroundColor3 = C(22, 26, 44), BorderSizePixel = 0, Text = "", AutoButtonColor = true }, panel)
    N("UICorner", { CornerRadius = UDim.new(0, 8) }, b)
    local stripe = N("Frame", { Size = UDim2.new(0, 6, 1, -10), Position = UDim2.fromOffset(6, 5), BackgroundColor3 = info.p, BorderSizePixel = 0 }, b)
    N("UICorner", { CornerRadius = UDim.new(0, 3) }, stripe)
    label(b, { Size = UDim2.new(1, -30, 1, 0), Position = UDim2.fromOffset(22, 0), Text = tostring(i) .. "   " .. info.name, TextSize = 17, TextXAlignment = Enum.TextXAlignment.Left })
    b.MouseButton1Click:Connect(function() if UI.cb.aura then UI.cb.aura(id) end end)
    auraButtons[id] = { button = b, stripe = stripe }
  end
  descLabel = label(panel, { Size = UDim2.new(1, -28, 0, 64), Position = UDim2.fromOffset(14, 308), Text = "", TextSize = 14, TextWrapped = true, Font = Enum.Font.GothamMedium, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, TextColor3 = C(200, 208, 230) })
  -- jauge d'intensité
  local ib = N("Frame", { Size = UDim2.new(1, -28, 0, 8), Position = UDim2.new(0, 14, 1, -14), BackgroundColor3 = C(30, 34, 56), BorderSizePixel = 0 }, panel)
  N("UICorner", { CornerRadius = UDim.new(0, 4) }, ib)
  intensityFill = N("Frame", { Size = UDim2.fromScale(0.55, 1), BackgroundColor3 = C(255, 200, 80), BorderSizePixel = 0 }, ib)
  N("UICorner", { CornerRadius = UDim.new(0, 4) }, intensityFill)

  -- barre d'actions (en bas)
  local bar = N("Frame", { Size = UDim2.fromOffset(560, 74), Position = UDim2.new(0.5, -280, 1, -96), BackgroundTransparency = 1 }, gui)
  local actions = { { "attack", "CLIC", "COMBO ×5" }, { "dash", "E", "DASH" }, { "barrage", "F", "RAFALE" }, { "ultimate", "G", "ULTIME" }, { "awaken", "R", "ÉVEIL" } }
  for i, a in ipairs(actions) do
    local b = N("TextButton", { Size = UDim2.fromOffset(104, 70), Position = UDim2.fromOffset((i - 1) * 114, 0), BackgroundColor3 = C(10, 12, 22), BackgroundTransparency = 0.2, BorderSizePixel = 0, Text = "" }, bar)
    N("UICorner", { CornerRadius = UDim.new(0, 10) }, b)
    N("UIStroke", { Color = C(110, 130, 210), Transparency = 0.45, Thickness = 1.5 }, b)
    label(b, { Size = UDim2.new(1, 0, 0, 34), Position = UDim2.fromOffset(0, 6), Text = a[2], TextSize = 24, TextColor3 = C(255, 214, 110) })
    label(b, { Size = UDim2.new(1, 0, 0, 22), Position = UDim2.fromOffset(0, 42), Text = a[3], TextSize = 14, TextColor3 = C(200, 208, 235) })
    b.MouseButton1Click:Connect(function() if UI.cb.action then UI.cb.action(a[1]) end end)
  end

  -- compteur de combo (haut, centre)
  comboLabel = label(gui, { Size = UDim2.fromOffset(400, 60), Position = UDim2.new(0.5, -200, 0, 70), Text = "", TextSize = 46, Font = Enum.Font.GothamBlack, TextStrokeTransparency = 0.4, TextTransparency = 1 })
  pips = {}
  for i = 1, 5 do
    local p = N("Frame", { Size = UDim2.fromOffset(46, 8), Position = UDim2.new(0.5, -135 + (i - 1) * 56, 0, 140), BackgroundColor3 = C(255, 255, 255), BackgroundTransparency = 1, BorderSizePixel = 0 }, gui)
    N("UICorner", { CornerRadius = UDim.new(0, 4) }, p)
    pips[i] = p
  end

  -- titre central géant (éveil, ultime)
  titleLabel = label(gui, { Size = UDim2.fromOffset(900, 140), Position = UDim2.new(0.5, -450, 0.3, -70), Text = "", TextSize = 120, Font = Enum.Font.GothamBlack, TextTransparency = 1, TextStrokeTransparency = 1 })

  -- bandes cinéma et flash
  barTop = N("Frame", { Size = UDim2.new(1, 0, 0, 0), BackgroundColor3 = C(0, 0, 0), BorderSizePixel = 0 }, gui)
  barBottom = N("Frame", { Size = UDim2.new(1, 0, 0, 0), Position = UDim2.new(0, 0, 1, 0), AnchorPoint = Vector2.new(0, 1), BackgroundColor3 = C(0, 0, 0), BorderSizePixel = 0 }, gui)
  flashFrame = N("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = C(255, 255, 255), BackgroundTransparency = 1, BorderSizePixel = 0, ZIndex = 50 }, gui)

  -- aide et stats
  label(gui, { Size = UDim2.fromOffset(520, 70), Position = UDim2.new(0, 18, 0, 14), Text = "ÉTAPE 2 · ATELIER D'AURAS & COMBOS\nZQSD/WASD : bouger · Espace : saut · Clic droit + souris : caméra · Molette : zoom · [ ] : intensité", TextSize = 13, TextWrapped = true, Font = Enum.Font.GothamMedium, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, TextColor3 = C(190, 200, 235), TextStrokeTransparency = 0.6 })
  statsLabel = label(gui, { Size = UDim2.fromOffset(300, 20), Position = UDim2.new(1, -316, 0, 12), Text = "", TextSize = 13, TextXAlignment = Enum.TextXAlignment.Right, Font = Enum.Font.GothamMedium, TextColor3 = C(150, 165, 210) })
  return gui
end

function UI.setAura(id)
  local info = Aura.INFO[id]
  for k, v in pairs(auraButtons) do
    v.button.BackgroundColor3 = (k == id) and C(44, 52, 92) or C(22, 26, 44)
  end
  descLabel.Text = info.name .. " — " .. info.idee
  descLabel.TextColor3 = info.a
  intensityFill.BackgroundColor3 = info.p
end

function UI.setIntensity(s) intensityFill.Size = UDim2.fromScale(math.clamp(s, 0.02, 1), 1) end
function UI.setStats(text) statsLabel.Text = text end

-- compteur de combo : n = nombre de coups, step = palier (1..5) pour les pastilles
function UI.combo(n, step, color)
  comboT = 2.2
  comboLabel.Text = tostring(n) .. " HITS"
  comboLabel.TextColor3 = color
  comboLabel.TextTransparency = 0
  comboLabel.Rotation = Util.rand(-3, 3)
  comboLabel.TextSize = 40
  Util.tween(comboLabel, 0.12, { TextSize = 58, Rotation = 0 }, Enum.EasingStyle.Back, Enum.EasingDirection.Out)
  for i, p in ipairs(pips) do
    p.BackgroundColor3 = color
    p.BackgroundTransparency = (i <= step) and 0 or 0.8
  end
end
function UI.comboTick(dt)
  if comboT > 0 then
    comboT = comboT - dt
    if comboT <= 0.5 then
      local a = 1 - math.max(0, comboT) / 0.5
      comboLabel.TextTransparency = a
      for _, p in ipairs(pips) do p.BackgroundTransparency = math.max(p.BackgroundTransparency, a) end
    end
  end
end

function UI.flash(color, dur, strength)
  flashFrame.BackgroundColor3 = color
  flashFrame.BackgroundTransparency = 1 - (strength or 0.8)
  Util.tween(flashFrame, dur or 0.4, { BackgroundTransparency = 1 })
end

function UI.bars(on)
  local h = on and 90 or 0
  Util.tween(barTop, 0.6, { Size = UDim2.new(1, 0, 0, h) })
  Util.tween(barBottom, 0.6, { Size = UDim2.new(1, 0, 0, h) })
end

-- gros titre qui claque à l'écran
function UI.title(text, color)
  titleLabel.Text = text
  titleLabel.TextColor3 = color
  titleLabel.TextStrokeColor3 = C(0, 0, 0)
  titleLabel.TextTransparency = 0
  titleLabel.TextStrokeTransparency = 0.3
  titleLabel.TextSize = 220
  Util.tween(titleLabel, 0.25, { TextSize = 120 }, Enum.EasingStyle.Back, Enum.EasingDirection.Out)
  Util.later(1.0, function()
    Util.tween(titleLabel, 0.6, { TextTransparency = 1, TextStrokeTransparency = 1 })
  end)
end

-- nombre de dégâts flottant dans le monde
function UI.damage(pos, text, color, big)
  local host = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = Vector3.new(0.2, 0.2, 0.2), CFrame = CFrame.new(pos) })
  local bb = N("BillboardGui", { Size = UDim2.fromOffset(260, 70), AlwaysOnTop = true, LightInfluence = 0, MaxDistance = 220 }, host)
  local l = label(bb, { Size = UDim2.fromScale(1, 1), Text = text, TextColor3 = color, TextSize = big and 52 or 32, Font = Enum.Font.GothamBlack, TextStrokeTransparency = 0.3 })
  local ox = Util.rand(-1.4, 1.4)
  Util.over(0.9, function(a)
    host.CFrame = CFrame.new(pos + Vector3.new(ox * a, 3.2 * Util.outCubic(a), 0))
    l.TextTransparency = Util.inCubic(a)
    l.TextStrokeTransparency = 0.3 + 0.7 * Util.inCubic(a)
  end, function() host:Destroy() end)
end

return UI
