-- Seal : sceaux magiques, auréoles et cadrans dessinés en SurfaceGui sur UNE seule Part.
-- Un sceau = Part plate invisible + SurfaceGui + CanvasGroup (fondu global via GroupTransparency)
-- + des « groupes » (Frame plein cadre) qu'on fait tourner chacun à sa vitesse (engrenages, anneaux contre-rotatifs).
-- Éléments : ring, poly (étoiles {n/m}), ticks, dots, disc, petals, rays, hand.
local Util = require(script.Parent.Util)
local N = Util.N

local Seal = {}

local function frame(parent, props)
  props.BorderSizePixel = 0
  return N("Frame", props, parent)
end

local function polar(r, a) return 0.5 + r * math.cos(a), 0.5 + r * math.sin(a) end

local function addElement(group, el, colors, refs)
  local col = colors[el.c or 1] or colors[1]
  local t = el.t
  if t == "ring" then
    local f = frame(group, { Size = UDim2.fromScale(el.r * 2, el.r * 2), Position = UDim2.fromScale(0.5, 0.5), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1 })
    N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, f)
    N("UIStroke", { Color = col, Thickness = el.w or 6, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Transparency = el.tr or 0 }, f)
  elseif t == "disc" then
    local f = frame(group, { Size = UDim2.fromScale(el.r * 2, el.r * 2), Position = UDim2.fromScale(0.5, 0.5), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = col, BackgroundTransparency = el.tr or 0 })
    N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, f)
  elseif t == "poly" then
    local n, m = el.n, el.m or 1
    local rot = math.rad(el.rot or 0)
    for k = 0, n - 1 do
      local x0, y0 = polar(el.r, rot + (k / n) * math.pi * 2)
      local x1, y1 = polar(el.r, rot + (((k + m) % n) / n) * math.pi * 2)
      local dx, dy = x1 - x0, y1 - y0
      local len = math.sqrt(dx * dx + dy * dy)
      frame(group, { Size = UDim2.new(len, 0, 0, el.w or 5), Position = UDim2.fromScale((x0 + x1) / 2, (y0 + y1) / 2), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = math.deg(math.atan2(dy, dx)), BackgroundColor3 = col, BackgroundTransparency = el.tr or 0 })
    end
  elseif t == "ticks" or t == "rays" then
    local rot = math.rad(el.rot or 0)
    for k = 0, el.n - 1 do
      local a = rot + (k / el.n) * math.pi * 2
      local rm = (el.r0 + el.r1) / 2
      local x, y = polar(rm, a)
      local w = el.w or 4
      if el.alt and k % 2 == 1 then w = w * 0.5 end
      frame(group, { Size = UDim2.new(el.r1 - el.r0, 0, 0, w), Position = UDim2.fromScale(x, y), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = math.deg(a), BackgroundColor3 = col, BackgroundTransparency = el.tr or 0 })
    end
  elseif t == "dots" then
    local rot = math.rad(el.rot or 0)
    for k = 0, el.n - 1 do
      local x, y = polar(el.r, rot + (k / el.n) * math.pi * 2)
      local d = frame(group, { Size = UDim2.fromOffset(el.d or 12, el.d or 12), Position = UDim2.fromScale(x, y), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = col, BackgroundTransparency = el.tr or 0 })
      N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, d)
    end
  elseif t == "petals" then
    -- pétales : ovales (Frame arrondi) rayonnant depuis le centre
    local rot = math.rad(el.rot or 0)
    for k = 0, el.n - 1 do
      local a = rot + (k / el.n) * math.pi * 2
      local rm = (el.r0 + el.r1) / 2
      local x, y = polar(rm, a)
      local f = frame(group, { Size = UDim2.fromScale(el.r1 - el.r0, el.pw or 0.1), Position = UDim2.fromScale(x, y), AnchorPoint = Vector2.new(0.5, 0.5), Rotation = math.deg(a), BackgroundTransparency = 1 })
      N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, f)
      N("UIStroke", { Color = col, Thickness = el.w or 4, ApplyStrokeMode = Enum.ApplyStrokeMode.Border, Transparency = el.tr or 0 }, f)
    end
  elseif t == "hand" then
    -- aiguille : conteneur plein cadre qu'on fait tourner autour du centre ; l'aiguille part du centre vers le haut
    local c = frame(group, { Size = UDim2.fromScale(1, 1), Position = UDim2.fromScale(0.5, 0.5), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1 })
    frame(c, { Size = UDim2.new(0, el.w or 10, el.len, 0), Position = UDim2.fromScale(0.5, 0.5 - el.len / 2), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = col })
    if el.name then refs[el.name] = c end
  elseif t == "eye" then
    local o = frame(group, { Size = UDim2.fromScale(el.r * 2, el.r * 1.2), Position = UDim2.fromScale(0.5, 0.5), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1 })
    N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, o)
    N("UIStroke", { Color = col, Thickness = el.w or 8, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, o)
    local iris = frame(o, { Size = UDim2.fromScale(0.42, 0.7), Position = UDim2.fromScale(0.5, 0.5), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = colors[el.c2 or 2] or col })
    N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, iris)
    local pupil = frame(iris, { Size = UDim2.fromScale(0.4, 0.55), Position = UDim2.fromScale(0.5, 0.5), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = colors[el.c3 or 3] or Color3.new(0, 0, 0) })
    N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, pupil)
    refs.pupil = pupil
    refs.iris = iris
  end
end

-- spec : { diameter, colors = {c1,c2,c3}, canvas, brightness, groups = { {spin = rad/s, elements = {...}} } }
-- renvoie { part, group, refs, spins, update(t) }
function Seal.build(spec, parent)
  local D = spec.diameter
  local vertical = spec.vertical == true
  local part = Util.part({
    Transparency = 1, Material = Enum.Material.SmoothPlastic,
    Size = vertical and Vector3.new(D, D, 0.1) or Vector3.new(D, 0.1, D),
  }, parent)
  local face = vertical and Enum.NormalId.Front or Enum.NormalId.Top
  local sg = N("SurfaceGui", {
    Face = face, SizingMode = Enum.SurfaceGuiSizingMode.FixedSize, CanvasSize = Vector2.new(spec.canvas or 1024, spec.canvas or 1024),
    LightInfluence = 0, Brightness = spec.brightness or 3, AlwaysOnTop = false,
  }, part)
  local group = N("CanvasGroup", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, GroupTransparency = spec.tr or 0.1 }, sg)
  local refs = {}
  local spins = {}
  for i, g in ipairs(spec.groups) do
    local cont = frame(group, { Size = UDim2.fromScale(1, 1), Position = UDim2.fromScale(0.5, 0.5), AnchorPoint = Vector2.new(0.5, 0.5), BackgroundTransparency = 1 })
    for _, el in ipairs(g.elements) do addElement(cont, el, spec.colors, refs) end
    spins[i] = { frame = cont, w = g.spin or 0, phase = g.phase or 0 }
  end
  local seal = { part = part, group = group, gui = sg, refs = refs, spins = spins, baseT = spec.tr or 0.1 }
  function seal.update(t)
    for _, s in ipairs(spins) do s.frame.Rotation = math.deg(s.w * t + s.phase) end
  end
  function seal.setFade(f) group.GroupTransparency = Util.fade(seal.baseT, f) end
  return seal
end

return Seal
