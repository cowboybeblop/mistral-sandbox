-- UI : interface de MMO classique, sobre (ardoise sombre, liseré or). Barre de raccourcis avec recharges,
-- barre d'incantation pour la charge, chiffres de dégâts qui sautent (critiques en or), compteur de coups discret.
local Util = require(script.Parent.Util)
local N = Util.N
local C = Color3.fromRGB

local UI = {}
UI.cb = { action = nil }
local gui, flashFrame, comboLabel, comboName, hintLabel, statsLabel, castFrame, castFill, castLabel
local slots = {}
local comboT = 0
local SLATE, SLATE2, GOLD, CREAM, DIM = C(28, 26, 32), C(44, 40, 48), C(214, 170, 82), C(244, 232, 206), C(150, 140, 130)

local function label(parent, props)
  props.BackgroundTransparency = props.BackgroundTransparency or 1
  props.Font = props.Font or Enum.Font.GothamBold
  props.TextColor3 = props.TextColor3 or CREAM
  return N("TextLabel", props, parent)
end
local function panel(parent, props)
  props.BackgroundColor3 = props.BackgroundColor3 or SLATE
  props.BackgroundTransparency = props.BackgroundTransparency or 0.12
  props.BorderSizePixel = 0
  local cls = props.Class or "Frame"
  props.Class = nil
  local f = N(cls, props, parent)
  N("UICorner", { CornerRadius = UDim.new(0, 6) }, f)
  N("UIStroke", { Color = GOLD, Thickness = 1.5, Transparency = 0.35 }, f)
  return f
end

function UI.build()
  local pg = game:GetService("Players").LocalPlayer:WaitForChild("PlayerGui")
  local old = pg:FindFirstChild("CogneurUI")
  if old then old:Destroy() end
  gui = N("ScreenGui", { Name = "CogneurUI", ResetOnSpawn = false, IgnoreGuiInset = true, DisplayOrder = 10 }, pg)

  local help = panel(gui, { Size = UDim2.fromOffset(500, 92), Position = UDim2.fromOffset(18, 16) })
  label(help, { Size = UDim2.new(1, -24, 0, 26), Position = UDim2.fromOffset(12, 6), Text = "ÉTAPE 4 · LE COGNEUR — coups de base", TextSize = 17, TextColor3 = GOLD, TextXAlignment = Enum.TextXAlignment.Left })
  label(help, { Size = UDim2.new(1, -24, 0, 56), Position = UDim2.fromOffset(12, 32), TextSize = 13, Font = Enum.Font.GothamMedium, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, TextColor3 = DIM,
    Text = "WASD / ZQSD / flèches : bouger · Clic droit + souris : caméra · Molette : zoom\nClic : poings ×4 · Q juste après l'uppercut : relance (+5 coups) · E (maintenir) : chargé · F : fracas · Espace : esquive" })

  -- barre de raccourcis : 4 cases carrées, touche en haut à gauche, voile de recharge qui descend
  local actions = { { "attack", "CLIC", "Poings", "✊" }, { "relance", "Q", "Relance", "⟳" }, { "charge", "E", "Chargé", "◉" }, { "clap", "F", "Fracas", "✕" }, { "dodge", "ESP", "Esquive", "»" } }
  local W = 78
  local bar = N("Frame", { Size = UDim2.fromOffset(#actions * (W + 10) - 10, W + 22), Position = UDim2.new(0.5, -(#actions * (W + 10) - 10) / 2, 1, -(W + 40)), BackgroundTransparency = 1 }, gui)
  for i, a in ipairs(actions) do
    local b = panel(bar, { Class = "TextButton", Size = UDim2.fromOffset(W, W), Position = UDim2.fromOffset((i - 1) * (W + 10), 0), Text = "", AutoButtonColor = true, BackgroundTransparency = 0.05 })
    label(b, { Size = UDim2.fromScale(1, 1), Text = a[4], TextSize = 34, TextColor3 = GOLD })
    label(b, { Size = UDim2.fromOffset(40, 16), Position = UDim2.fromOffset(5, 3), Text = a[2], TextSize = 11, TextColor3 = CREAM, TextXAlignment = Enum.TextXAlignment.Left })
    local veil = N("Frame", { Size = UDim2.fromScale(1, 0), BackgroundColor3 = C(0, 0, 0), BackgroundTransparency = 0.35, BorderSizePixel = 0 }, b)
    N("UICorner", { CornerRadius = UDim.new(0, 6) }, veil)
    label(bar, { Size = UDim2.fromOffset(W, 18), Position = UDim2.fromOffset((i - 1) * (W + 10), W + 3), Text = a[3], TextSize = 12, Font = Enum.Font.GothamMedium, TextColor3 = CREAM, TextStrokeTransparency = 0.5 })
    slots[a[1]] = { veil = veil, button = b, ready = true }
    b.MouseButton1Click:Connect(function() if UI.cb.action then UI.cb.action(a[1]) end end)
  end

  -- barre d'incantation (charge) : au-dessus de la barre de raccourcis
  castFrame = panel(gui, { Size = UDim2.fromOffset(260, 22), Position = UDim2.new(0.5, -130, 1, -(W + 78)), Visible = false })
  castFill = N("Frame", { Size = UDim2.fromScale(0, 1), BackgroundColor3 = GOLD, BorderSizePixel = 0 }, castFrame)
  N("UICorner", { CornerRadius = UDim.new(0, 6) }, castFill)
  N("UIGradient", { Color = Util.csq({ { 0, C(200, 130, 40) }, { 1, C(255, 232, 160) } }) }, castFill)
  castLabel = label(castFrame, { Size = UDim2.fromScale(1, 1), Text = "", TextSize = 12, TextColor3 = C(30, 24, 20), ZIndex = 3 })

  comboName = label(gui, { Size = UDim2.fromOffset(260, 22), Position = UDim2.new(0.5, 160, 0.42, 38), Text = "", TextSize = 16, TextColor3 = GOLD, TextStrokeColor3 = C(20, 16, 14), TextStrokeTransparency = 0.4, TextTransparency = 1, TextXAlignment = Enum.TextXAlignment.Left })
  hintLabel = label(gui, { Size = UDim2.fromOffset(420, 22), Position = UDim2.new(0.5, -210, 1, -150), Text = "", TextSize = 15, TextColor3 = GOLD, TextStrokeColor3 = C(20, 16, 14), TextStrokeTransparency = 0.3, Visible = false })
  comboLabel = label(gui, { Size = UDim2.fromOffset(240, 40), Position = UDim2.new(0.5, 160, 0.42, 0), Text = "", TextSize = 28, TextColor3 = CREAM, TextStrokeColor3 = C(20, 16, 14), TextStrokeTransparency = 0.3, TextTransparency = 1, TextXAlignment = Enum.TextXAlignment.Left })
  flashFrame = N("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = C(255, 255, 255), BackgroundTransparency = 1, BorderSizePixel = 0, ZIndex = 50 }, gui)
  statsLabel = label(gui, { Size = UDim2.fromOffset(300, 20), Position = UDim2.new(1, -316, 0, 12), Text = "", TextSize = 13, TextXAlignment = Enum.TextXAlignment.Right, Font = Enum.Font.GothamMedium, TextColor3 = DIM })
  return gui
end

function UI.setStats(text) statsLabel.Text = text end

-- recharge : frac = 1 juste lancé -> 0 prêt ; petit éclat quand ça redevient prêt
function UI.cooldown(name, frac)
  local s = slots[name]
  if not s then return end
  s.veil.Size = UDim2.fromScale(1, math.clamp(frac, 0, 1))
  local ready = frac <= 0
  if ready and not s.ready then
    s.button.BackgroundColor3 = GOLD
    Util.tween(s.button, 0.3, { BackgroundColor3 = SLATE })
  end
  s.ready = ready
end

-- rappel des enchaînements possibles (visible seulement pendant la fenêtre après l'uppercut)
function UI.hint(text)
  hintLabel.Visible = text ~= nil
  if text then hintLabel.Text = text end
end

function UI.cast(name, k)
  if not name then castFrame.Visible = false return end
  castFrame.Visible = true
  castFill.Size = UDim2.fromScale(math.clamp(k or 0, 0, 1), 1)
  castLabel.Text = (k or 0) >= 1 and (name .. " — PLEINE PUISSANCE") or name
end

function UI.combo(n, name)
  comboT = 1.6
  comboLabel.Text = tostring(n) .. (n > 1 and " coups" or " coup")
  comboLabel.TextTransparency = 0
  if name then comboName.Text = name comboName.TextTransparency = 0 end
  comboLabel.TextSize = 22
  Util.tween(comboLabel, 0.1, { TextSize = 28 }, Enum.EasingStyle.Back, Enum.EasingDirection.Out)
end
function UI.comboTick(dt)
  if comboT > 0 then
    comboT = comboT - dt
    if comboT <= 0.4 then
      comboLabel.TextTransparency = 1 - math.max(0, comboT) / 0.4
      comboName.TextTransparency = comboLabel.TextTransparency
    end
  end
end

function UI.flash(color, dur, strength)
  flashFrame.BackgroundColor3 = color
  flashFrame.BackgroundTransparency = 1 - (strength or 0.3)
  Util.tween(flashFrame, dur or 0.2, { BackgroundTransparency = 1 })
end

-- dégâts : chiffre qui jaillit (grossit puis se pose), dérive et s'efface ; critique = or, plus gros, avec « ! »
function UI.damage(pos, text, crit)
  local host = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = Vector3.new(0.2, 0.2, 0.2), CFrame = CFrame.new(pos) })
  local bb = N("BillboardGui", { Size = UDim2.fromOffset(160, 50), AlwaysOnTop = true, LightInfluence = 0, MaxDistance = 160 }, host)
  local size = crit and 34 or 24
  local l = label(bb, { Size = UDim2.fromScale(1, 1), Text = crit and (text .. "!") or text, TextColor3 = crit and C(255, 210, 80) or CREAM,
    TextStrokeColor3 = C(30, 20, 14), TextSize = size * 1.6, Font = Enum.Font.GothamBlack, TextStrokeTransparency = 0.05 })
  local ox = Util.rand(-1.4, 1.4)
  Util.over(0.8, function(a)
    local pop = math.min(1, a / 0.12)
    l.TextSize = size * (1.6 - 0.6 * Util.outCubic(pop))
    host.CFrame = CFrame.new(pos + Vector3.new(ox * a, 2.2 * Util.outCubic(a), 0))
    local f = math.max(0, (a - 0.55) / 0.45)
    l.TextTransparency = f
    l.TextStrokeTransparency = 0.05 + 0.95 * f
  end, function() host:Destroy() end)
end

return UI
