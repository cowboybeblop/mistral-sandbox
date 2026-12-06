-- UI : interface de l'étape 3 (style rouleau : papier, encre, sceau rouge).
local Util = require(script.Parent.Util)
local N = Util.N
local C = Color3.fromRGB

local UI = {}
UI.cb = { action = nil }
local gui, flashFrame, barTop, barBottom, titleLabel, titleSeal, subLabel, comboLabel, comboSub, statsLabel, awakeFill, awakeFrame, inkFrame
local comboT = 0
local PAPER, INK, RED, EMBER = C(240, 230, 206), C(18, 16, 24), C(190, 28, 32), C(255, 120, 30)
local BRUSH = Enum.Font.PermanentMarker

local function label(parent, props)
  props.BackgroundTransparency = props.BackgroundTransparency or 1
  props.Font = props.Font or Enum.Font.GothamBold
  props.TextColor3 = props.TextColor3 or INK
  return N("TextLabel", props, parent)
end

function UI.build()
  local pg = game:GetService("Players").LocalPlayer:WaitForChild("PlayerGui")
  local old = pg:FindFirstChild("CalligrapheUI")
  if old then old:Destroy() end
  gui = N("ScreenGui", { Name = "CalligrapheUI", ResetOnSpawn = false, IgnoreGuiInset = true, DisplayOrder = 10 }, pg)

  -- bandeau d'aide : un petit rouleau en haut à gauche
  local scroll = N("Frame", { Size = UDim2.fromOffset(430, 112), Position = UDim2.fromOffset(18, 16), BackgroundColor3 = PAPER, BackgroundTransparency = 0.08, BorderSizePixel = 0 }, gui)
  N("UICorner", { CornerRadius = UDim.new(0, 6) }, scroll)
  N("UIStroke", { Color = C(120, 84, 52), Thickness = 2, Transparency = 0.2 }, scroll)
  label(scroll, { Size = UDim2.new(1, -90, 0, 34), Position = UDim2.fromOffset(14, 6), Text = "ÉTAPE 3 · LE CALLIGRAPHE", TextSize = 24, Font = BRUSH, TextXAlignment = Enum.TextXAlignment.Left })
  label(scroll, { Size = UDim2.new(1, -28, 0, 66), Position = UDim2.fromOffset(14, 40), TextSize = 13, Font = Enum.Font.GothamMedium, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, TextColor3 = C(60, 50, 50),
    Text = "WASD / ZQSD / flèches : bouger · Espace : saut · Clic droit + souris : caméra · Molette : zoom\nClic : sabre ×5 · E : Frappe Alpha · F : Trait unique · R : Éveil · G : Ensō" })
  local stamp = N("Frame", { Size = UDim2.fromOffset(54, 54), Position = UDim2.new(1, -66, 0, 10), BackgroundColor3 = RED, BorderSizePixel = 0, Rotation = 5 }, scroll)
  N("UICorner", { CornerRadius = UDim.new(0, 5) }, stamp)
  label(stamp, { Size = UDim2.fromScale(1, 1), Text = "書", TextScaled = true, Font = Enum.Font.SourceSansBold, TextColor3 = PAPER })

  -- barre d'actions : cartes de papier, lettre au pinceau
  local bar = N("Frame", { Size = UDim2.fromOffset(600, 86), Position = UDim2.new(0.5, -300, 1, -104), BackgroundTransparency = 1 }, gui)
  local actions = { { "attack", "CLIC", "SABRE ×5" }, { "alpha", "E", "FRAPPE ALPHA" }, { "iai", "F", "TRAIT UNIQUE" }, { "awaken", "R", "ÉVEIL" }, { "enso", "G", "ENSŌ" } }
  for i, a in ipairs(actions) do
    local b = N("TextButton", { Size = UDim2.fromOffset(112, 80), Position = UDim2.fromOffset((i - 1) * 122, 0), BackgroundColor3 = PAPER, BackgroundTransparency = 0.05, BorderSizePixel = 0, Text = "", AutoButtonColor = true }, bar)
    N("UICorner", { CornerRadius = UDim.new(0, 6) }, b)
    N("UIStroke", { Color = (a[1] == "awaken") and RED or C(120, 84, 52), Thickness = 2 }, b)
    label(b, { Size = UDim2.new(1, 0, 0, 42), Position = UDim2.fromOffset(0, 4), Text = a[2], TextSize = 32, Font = BRUSH, TextColor3 = (a[1] == "awaken") and RED or INK })
    label(b, { Size = UDim2.new(1, -8, 0, 26), Position = UDim2.fromOffset(4, 48), Text = a[3], TextSize = 13, TextColor3 = C(80, 64, 56) })
    b.MouseButton1Click:Connect(function() if UI.cb.action then UI.cb.action(a[1]) end end)
  end

  -- jauge d'éveil (au-dessus de la barre)
  awakeFrame = N("Frame", { Size = UDim2.fromOffset(600, 10), Position = UDim2.new(0.5, -300, 1, -118), BackgroundColor3 = INK, BackgroundTransparency = 0.3, BorderSizePixel = 0, Visible = false }, gui)
  N("UICorner", { CornerRadius = UDim.new(0, 5) }, awakeFrame)
  awakeFill = N("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = EMBER, BorderSizePixel = 0 }, awakeFrame)
  N("UICorner", { CornerRadius = UDim.new(0, 5) }, awakeFill)
  N("UIGradient", { Color = Util.csq({ { 0, C(255, 70, 20) }, { 0.5, C(255, 170, 60) }, { 1, C(255, 236, 180) } }) }, awakeFill)

  -- compteur de coups : chiffre au pinceau + sous-titre
  comboLabel = label(gui, { Size = UDim2.fromOffset(420, 90), Position = UDim2.new(1, -460, 0.3, 0), Text = "", TextSize = 80, Font = BRUSH, TextColor3 = INK, TextStrokeColor3 = PAPER, TextStrokeTransparency = 0.2, TextTransparency = 1, TextXAlignment = Enum.TextXAlignment.Right })
  comboSub = label(gui, { Size = UDim2.fromOffset(420, 30), Position = UDim2.new(1, -460, 0.3, 86), Text = "", TextSize = 22, Font = BRUSH, TextColor3 = RED, TextStrokeColor3 = PAPER, TextStrokeTransparency = 0.3, TextTransparency = 1, TextXAlignment = Enum.TextXAlignment.Right })

  -- titre géant + sceau
  titleLabel = label(gui, { Size = UDim2.fromOffset(1000, 170), Position = UDim2.new(0.5, -500, 0.24, -85), Text = "", TextSize = 140, Font = BRUSH, TextColor3 = INK, TextStrokeColor3 = PAPER, TextStrokeTransparency = 1, TextTransparency = 1 })
  subLabel = label(gui, { Size = UDim2.fromOffset(1000, 40), Position = UDim2.new(0.5, -500, 0.24, 80), Text = "", TextSize = 30, Font = BRUSH, TextColor3 = RED, TextTransparency = 1 })
  titleSeal = N("Frame", { Size = UDim2.fromOffset(110, 110), Position = UDim2.new(0.5, 330, 0.24, -40), BackgroundColor3 = RED, BorderSizePixel = 0, Rotation = 6, BackgroundTransparency = 1 }, gui)
  N("UICorner", { CornerRadius = UDim.new(0, 8) }, titleSeal)
  label(titleSeal, { Name = "G", Size = UDim2.fromScale(1, 1), Text = "", TextScaled = true, Font = Enum.Font.SourceSansBold, TextColor3 = PAPER, TextTransparency = 1 })

  -- voile d'encre (bords de l'écran) pour l'éveil
  inkFrame = N("ImageLabel", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, Image = "", ImageTransparency = 1 }, gui)
  local vig = N("Frame", { Name = "Voile", Size = UDim2.fromScale(1, 1), BackgroundColor3 = INK, BackgroundTransparency = 1, BorderSizePixel = 0 }, inkFrame)
  N("UIGradient", { Transparency = Util.nsq({ { 0, 0 }, { 0.22, 1 }, { 0.78, 1 }, { 1, 0 } }) }, vig)

  barTop = N("Frame", { Size = UDim2.new(1, 0, 0, 0), BackgroundColor3 = INK, BorderSizePixel = 0 }, gui)
  barBottom = N("Frame", { Size = UDim2.new(1, 0, 0, 0), Position = UDim2.new(0, 0, 1, 0), AnchorPoint = Vector2.new(0, 1), BackgroundColor3 = INK, BorderSizePixel = 0 }, gui)
  flashFrame = N("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = C(255, 255, 255), BackgroundTransparency = 1, BorderSizePixel = 0, ZIndex = 50 }, gui)
  statsLabel = label(gui, { Size = UDim2.fromOffset(300, 20), Position = UDim2.new(1, -316, 0, 12), Text = "", TextSize = 13, TextXAlignment = Enum.TextXAlignment.Right, Font = Enum.Font.GothamMedium, TextColor3 = C(90, 70, 60) })
  return gui
end

function UI.setStats(text) statsLabel.Text = text end

local NAMES = { "FAUCHÉE", "REVERS", "TOURBILLON", "PERCÉE DU DRAGON", "CHUTE CÉLESTE" }
function UI.combo(n, step, hot)
  comboT = 2.4
  comboLabel.Text = tostring(n) .. " coups"
  comboLabel.TextColor3 = hot and EMBER or INK
  comboLabel.TextTransparency = 0
  comboLabel.Rotation = Util.rand(-4, 2)
  comboLabel.TextSize = 60
  Util.tween(comboLabel, 0.14, { TextSize = 84, Rotation = -2 }, Enum.EasingStyle.Back, Enum.EasingDirection.Out)
  comboSub.Text = NAMES[step] or ""
  comboSub.TextTransparency = 0
end
function UI.comboTick(dt)
  if comboT > 0 then
    comboT = comboT - dt
    if comboT <= 0.5 then
      local a = 1 - math.max(0, comboT) / 0.5
      comboLabel.TextTransparency = a
      comboSub.TextTransparency = a
    end
  end
end

function UI.flash(color, dur, strength)
  flashFrame.BackgroundColor3 = color
  flashFrame.BackgroundTransparency = 1 - (strength or 0.8)
  Util.tween(flashFrame, dur or 0.4, { BackgroundTransparency = 1 })
end

function UI.bars(on, h)
  local s = on and (h or 80) or 0
  Util.tween(barTop, 0.5, { Size = UDim2.new(1, 0, 0, s) })
  Util.tween(barBottom, 0.5, { Size = UDim2.new(1, 0, 0, s) })
end

function UI.vignette(a, dur)
  Util.tween(inkFrame.Voile, dur or 0.5, { BackgroundTransparency = 1 - a })
end

function UI.title(text, sub, glyph, color)
  titleLabel.Text = text
  titleLabel.TextColor3 = color or INK
  titleLabel.TextTransparency = 0
  titleLabel.TextStrokeTransparency = 0.1
  titleLabel.TextSize = 230
  Util.tween(titleLabel, 0.22, { TextSize = 140 }, Enum.EasingStyle.Back, Enum.EasingDirection.Out)
  subLabel.Text = sub or ""
  subLabel.TextTransparency = 0
  titleSeal.BackgroundTransparency = glyph and 0 or 1
  titleSeal.G.Text = glyph or ""
  titleSeal.G.TextTransparency = glyph and 0 or 1
  titleSeal.Size = UDim2.fromOffset(200, 200)
  Util.tween(titleSeal, 0.16, { Size = UDim2.fromOffset(110, 110) }, Enum.EasingStyle.Quad, Enum.EasingDirection.Out)
  Util.later(1.4, function()
    Util.tween(titleLabel, 0.6, { TextTransparency = 1, TextStrokeTransparency = 1 })
    Util.tween(subLabel, 0.6, { TextTransparency = 1 })
    Util.tween(titleSeal, 0.6, { BackgroundTransparency = 1 })
    Util.tween(titleSeal.G, 0.6, { TextTransparency = 1 })
  end)
end

function UI.awake(frac)
  awakeFrame.Visible = frac > 0
  awakeFill.Size = UDim2.fromScale(math.clamp(frac, 0, 1), 1)
end

-- dégâts : chiffre au pinceau qui monte
function UI.damage(pos, text, hot, big)
  local host = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = Vector3.new(0.2, 0.2, 0.2), CFrame = CFrame.new(pos) })
  local bb = N("BillboardGui", { Size = UDim2.fromOffset(260, 80), AlwaysOnTop = true, LightInfluence = 0, MaxDistance = 240 }, host)
  local l = label(bb, { Size = UDim2.fromScale(1, 1), Text = text, TextColor3 = hot and EMBER or INK, TextStrokeColor3 = PAPER, TextSize = big and 56 or 34, Font = BRUSH, TextStrokeTransparency = 0.1 })
  local ox = Util.rand(-1.6, 1.6)
  Util.over(0.95, function(a)
    host.CFrame = CFrame.new(pos + Vector3.new(ox * a, 3.4 * Util.outCubic(a), 0))
    l.TextTransparency = Util.inCubic(a)
    l.TextStrokeTransparency = 0.1 + 0.9 * Util.inCubic(a)
  end, function() host:Destroy() end)
end

return UI
