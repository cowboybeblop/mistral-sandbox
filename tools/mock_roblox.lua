-- mock_roblox.lua : simulateur d'API Roblox pour tester des scripts SANS Studio.
-- Il charge la table API générée par gen_api.py (dictionnaire officiel Roblox) et REFUSE :
--   * une propriété ou une méthode qui n'existe pas sur la classe,
--   * une valeur du mauvais type (nombre au lieu d'une NumberSequence, enum d'un autre type, etc.),
--   * une NumberSequence / ColorSequence invalide (premier temps != 0, dernier != 1),
--   * un changement de Parent sur une instance détruite.
-- Les erreurs des threads (task.spawn/delay) sont consignées dans MOCK.errors au lieu de tuer le test.
-- Écrit en Lua 5.4 : le code testé doit rester dans le sous-ensemble commun Lua/Luau.

local API = ...   -- table {classes=..., enums=...}
local MOCK = { errors = {}, warns = {}, prints = {}, stats = { instances = 0, peak = 0, calls = {} }, now = 0 }
local G = _G

local function typeof_(v)
  local t = type(v)
  if t == "table" then
    local mt = getmetatable(v)
    if mt and mt.__rbxtype then return mt.__rbxtype end
  end
  return t
end
G.typeof = typeof_

local function fail(msg, lvl) error(msg, (lvl or 1) + 1) end

------------------------------------------------------------------ math helpers
local sqrt, sin, cos, acos, atan, abs, floor = math.sqrt, math.sin, math.cos, math.acos, math.atan, math.abs, math.floor
function math.clamp(x, a, b) if x < a then return a elseif x > b then return b end return x end
function math.atan2(y, x) return math.atan(y, x) end
function math.sign(x) if x > 0 then return 1 elseif x < 0 then return -1 end return 0 end
function math.round(x) return floor(x + 0.5) end
function math.lerp(a, b, t) return a + (b - a) * t end
function math.noise(x, y, z) return (sin((x or 0) * 12.9898 + (y or 0) * 78.233 + (z or 0) * 37.719) * 0.5) end
math.huge = math.huge
G.unpack = table.unpack
function table.find(t, v, init) for i = init or 1, #t do if t[i] == v then return i end end return nil end
function table.clone(t) local n = {} for k, v in pairs(t) do n[k] = v end return setmetatable(n, getmetatable(t)) end
function table.create(n, v) local t = {} if v ~= nil then for i = 1, n do t[i] = v end end return t end
function table.freeze(t) return t end
function string.split(s, sep) local r = {} sep = sep or "," for p in (s .. sep):gmatch("(.-)" .. sep:gsub("%p", "%%%0")) do r[#r + 1] = p end return r end

------------------------------------------------------------------ Vector3 / Vector2
local V3 = {}
V3.__index = function(v, k)
  if k == "X" then return v.x elseif k == "Y" then return v.y elseif k == "Z" then return v.z end
  if k == "Magnitude" then return sqrt(v.x * v.x + v.y * v.y + v.z * v.z) end
  if k == "Unit" then local m = sqrt(v.x * v.x + v.y * v.y + v.z * v.z) if m == 0 then return v end return V3.new(v.x / m, v.y / m, v.z / m) end
  local f = V3[k] if f then return f end
  fail(tostring(k) .. " is not a valid member of Vector3")
end
V3.__rbxtype = "Vector3"
function V3.new(x, y, z) return setmetatable({ x = x or 0, y = y or 0, z = z or 0 }, V3) end
V3.__add = function(a, b) return V3.new(a.x + b.x, a.y + b.y, a.z + b.z) end
V3.__sub = function(a, b) return V3.new(a.x - b.x, a.y - b.y, a.z - b.z) end
V3.__unm = function(a) return V3.new(-a.x, -a.y, -a.z) end
V3.__mul = function(a, b)
  if type(a) == "number" then return V3.new(a * b.x, a * b.y, a * b.z) end
  if type(b) == "number" then return V3.new(a.x * b, a.y * b, a.z * b) end
  return V3.new(a.x * b.x, a.y * b.y, a.z * b.z)
end
V3.__div = function(a, b)
  if type(b) == "number" then return V3.new(a.x / b, a.y / b, a.z / b) end
  return V3.new(a.x / b.x, a.y / b.y, a.z / b.z)
end
V3.__eq = function(a, b) return a.x == b.x and a.y == b.y and a.z == b.z end
V3.__tostring = function(a) return string.format("%g, %g, %g", a.x, a.y, a.z) end
function V3.Dot(a, b) return a.x * b.x + a.y * b.y + a.z * b.z end
function V3.Cross(a, b) return V3.new(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x) end
function V3.Lerp(a, b, t) return a + (b - a) * t end
function V3.FuzzyEq(a, b, e) e = e or 1e-5 return abs(a.x - b.x) <= e and abs(a.y - b.y) <= e and abs(a.z - b.z) <= e end
function V3.Angle(a, b) local d = a.Unit:Dot(b.Unit) return acos(math.clamp(d, -1, 1)) end
function V3.Max(a, b) return V3.new(math.max(a.x, b.x), math.max(a.y, b.y), math.max(a.z, b.z)) end
function V3.Min(a, b) return V3.new(math.min(a.x, b.x), math.min(a.y, b.y), math.min(a.z, b.z)) end
V3.zero = V3.new(0, 0, 0) V3.one = V3.new(1, 1, 1)
V3.xAxis = V3.new(1, 0, 0) V3.yAxis = V3.new(0, 1, 0) V3.zAxis = V3.new(0, 0, 1)
G.Vector3 = V3

local V2 = {}
V2.__index = function(v, k)
  if k == "X" then return v.x elseif k == "Y" then return v.y end
  if k == "Magnitude" then return sqrt(v.x * v.x + v.y * v.y) end
  if k == "Unit" then local m = sqrt(v.x * v.x + v.y * v.y) if m == 0 then return v end return V2.new(v.x / m, v.y / m) end
  local f = V2[k] if f then return f end
  fail(tostring(k) .. " is not a valid member of Vector2")
end
V2.__rbxtype = "Vector2"
function V2.new(x, y) return setmetatable({ x = x or 0, y = y or 0 }, V2) end
V2.__add = function(a, b) return V2.new(a.x + b.x, a.y + b.y) end
V2.__sub = function(a, b) return V2.new(a.x - b.x, a.y - b.y) end
V2.__mul = function(a, b)
  if type(a) == "number" then return V2.new(a * b.x, a * b.y) end
  if type(b) == "number" then return V2.new(a.x * b, a.y * b) end
  return V2.new(a.x * b.x, a.y * b.y)
end
V2.__div = function(a, b) if type(b) == "number" then return V2.new(a.x / b, a.y / b) end return V2.new(a.x / b.x, a.y / b.y) end
V2.__unm = function(a) return V2.new(-a.x, -a.y) end
V2.__eq = function(a, b) return a.x == b.x and a.y == b.y end
function V2.Dot(a, b) return a.x * b.x + a.y * b.y end
function V2.Lerp(a, b, t) return a + (b - a) * t end
V2.zero = V2.new(0, 0) V2.one = V2.new(1, 1)
G.Vector2 = V2

------------------------------------------------------------------ CFrame (3x3 + position)
local CF = {}
CF.__rbxtype = "CFrame"
local function mk(x, y, z, a, b, c, d, e, f, g, h, i)
  return setmetatable({ x = x, y = y, z = z, r = { a, b, c, d, e, f, g, h, i } }, CF)
end
local IDENT = { 1, 0, 0, 0, 1, 0, 0, 0, 1 }
CF.__index = function(c, k)
  if k == "Position" or k == "p" then return V3.new(c.x, c.y, c.z) end
  if k == "X" then return c.x elseif k == "Y" then return c.y elseif k == "Z" then return c.z end
  local r = rawget(c, "r")
  if k == "RightVector" then return V3.new(r[1], r[4], r[7]) end
  if k == "UpVector" then return V3.new(r[2], r[5], r[8]) end
  if k == "LookVector" then return V3.new(-r[3], -r[6], -r[9]) end
  local f = CF[k] if f then return f end
  fail(tostring(k) .. " is not a valid member of CFrame")
end
local function nan(v) return v ~= v end
function CF.new(a, b, c, ...)
  if a == nil then return mk(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1) end
  if typeof_(a) == "Vector3" then
    if typeof_(b) == "Vector3" then return CF.lookAt(a, b) end
    return mk(a.x, a.y, a.z, 1, 0, 0, 0, 1, 0, 0, 0, 1)
  end
  if select("#", ...) == 0 then return mk(a, b, c, 1, 0, 0, 0, 1, 0, 0, 0, 1) end
  local q = { ... }
  if #q == 4 then -- quaternion
    local qx, qy, qz, qw = a, b, c, ...
    return mk(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1)
  end
  local t = { a, b, c, ... }
  return mk(t[1], t[2], t[3], t[4], t[5], t[6], t[7], t[8], t[9], t[10], t[11], t[12])
end
function CF.lookAt(pos, target, up)
  up = up or V3.new(0, 1, 0)
  local look = (target - pos)
  if look.Magnitude < 1e-9 then return mk(pos.x, pos.y, pos.z, 1, 0, 0, 0, 1, 0, 0, 0, 1) end
  local z = (-look).Unit
  local x = up:Cross(z)
  if x.Magnitude < 1e-6 then x = V3.new(1, 0, 0):Cross(z) if x.Magnitude < 1e-6 then x = V3.new(0, 0, 1):Cross(z) end end
  x = x.Unit
  local y = z:Cross(x)
  return mk(pos.x, pos.y, pos.z, x.x, y.x, z.x, x.y, y.y, z.y, x.z, y.z, z.z)
end
function CF.fromMatrix(pos, vx, vy, vz)
  vz = vz or vx:Cross(vy)
  return mk(pos.x, pos.y, pos.z, vx.x, vy.x, vz.x, vx.y, vy.y, vz.y, vx.z, vy.z, vz.z)
end
local function rotX(a) local c, s = cos(a), sin(a) return mk(0, 0, 0, 1, 0, 0, 0, c, -s, 0, s, c) end
local function rotY(a) local c, s = cos(a), sin(a) return mk(0, 0, 0, c, 0, s, 0, 1, 0, -s, 0, c) end
local function rotZ(a) local c, s = cos(a), sin(a) return mk(0, 0, 0, c, -s, 0, s, c, 0, 0, 0, 1) end
CF.__mul = function(a, b)
  if typeof_(b) == "Vector3" then
    local r = a.r
    return V3.new(a.x + r[1] * b.x + r[2] * b.y + r[3] * b.z, a.y + r[4] * b.x + r[5] * b.y + r[6] * b.z, a.z + r[7] * b.x + r[8] * b.y + r[9] * b.z)
  end
  local r, s = a.r, b.r
  local n = {}
  for i = 0, 2 do for j = 0, 2 do
    n[i * 3 + j + 1] = r[i * 3 + 1] * s[j + 1] + r[i * 3 + 2] * s[3 + j + 1] + r[i * 3 + 3] * s[6 + j + 1]
  end end
  local p = a * V3.new(b.x, b.y, b.z)
  return mk(p.x, p.y, p.z, n[1], n[2], n[3], n[4], n[5], n[6], n[7], n[8], n[9])
end
CF.__add = function(a, v) return mk(a.x + v.x, a.y + v.y, a.z + v.z, table.unpack(a.r)) end
CF.__sub = function(a, v) return mk(a.x - v.x, a.y - v.y, a.z - v.z, table.unpack(a.r)) end
CF.__eq = function(a, b) if a.x ~= b.x or a.y ~= b.y or a.z ~= b.z then return false end for i = 1, 9 do if a.r[i] ~= b.r[i] then return false end end return true end
function CF.Angles(rx, ry, rz) return rotX(rx or 0) * rotY(ry or 0) * rotZ(rz or 0) end
CF.fromEulerAnglesXYZ = CF.Angles
function CF.fromEulerAnglesYXZ(rx, ry, rz) return rotY(ry or 0) * rotX(rx or 0) * rotZ(rz or 0) end
CF.fromOrientation = CF.fromEulerAnglesYXZ
function CF.fromAxisAngle(axis, ang)
  local u = axis.Unit local c, s = cos(ang), sin(ang) local t = 1 - c
  return mk(0, 0, 0, t * u.x * u.x + c, t * u.x * u.y - s * u.z, t * u.x * u.z + s * u.y,
    t * u.x * u.y + s * u.z, t * u.y * u.y + c, t * u.y * u.z - s * u.x,
    t * u.x * u.z - s * u.y, t * u.y * u.z + s * u.x, t * u.z * u.z + c)
end
function CF.Inverse(c)
  local r = c.r
  local n = { r[1], r[4], r[7], r[2], r[5], r[8], r[3], r[6], r[9] }
  local px = -(n[1] * c.x + n[2] * c.y + n[3] * c.z)
  local py = -(n[4] * c.x + n[5] * c.y + n[6] * c.z)
  local pz = -(n[7] * c.x + n[8] * c.y + n[9] * c.z)
  return mk(px, py, pz, table.unpack(n))
end
function CF.ToWorldSpace(a, b) return a * b end
function CF.ToObjectSpace(a, b) return a:Inverse() * b end
function CF.PointToWorldSpace(a, v) return a * v end
function CF.PointToObjectSpace(a, v) return a:Inverse() * v end
function CF.VectorToWorldSpace(a, v) local r = a.r return V3.new(r[1] * v.x + r[2] * v.y + r[3] * v.z, r[4] * v.x + r[5] * v.y + r[6] * v.z, r[7] * v.x + r[8] * v.y + r[9] * v.z) end
function CF.VectorToObjectSpace(a, v) return a:Inverse():VectorToWorldSpace(v) end
function CF.Lerp(a, b, t)
  local rel = a:Inverse() * b
  local r = rel.r
  local tr = r[1] + r[5] + r[9]
  local ang = acos(math.clamp((tr - 1) / 2, -1, 1))
  local pos = a.Position + (b.Position - a.Position) * t
  if ang < 1e-6 then return mk(pos.x, pos.y, pos.z, table.unpack(a.r)) end
  local ax = V3.new(r[8] - r[6], r[3] - r[7], r[4] - r[2])
  if ax.Magnitude < 1e-9 then return mk(pos.x, pos.y, pos.z, table.unpack(a.r)) end
  local res = CF.new(0, 0, 0) * a
  local rot = (mk(0, 0, 0, table.unpack(a.r))) * CF.fromAxisAngle(ax, ang * t)
  return mk(pos.x, pos.y, pos.z, table.unpack(rot.r))
end
function CF.GetComponents(c) return c.x, c.y, c.z, table.unpack(c.r) end
function CF.ToEulerAnglesXYZ(c)
  local r = c.r
  local y = math.asin(math.clamp(r[3], -1, 1))
  local x, z
  if abs(r[3]) < 0.999999 then x = atan(-r[6], r[9]) z = atan(-r[2], r[1]) else x = atan(r[8], r[5]) z = 0 end
  return x, y, z
end
CF.ToOrientation = function(c)
  local r = c.r
  local x = math.asin(math.clamp(-r[6], -1, 1))
  local y, z
  if abs(r[6]) < 0.999999 then y = atan(r[3], r[9]) z = atan(r[4], r[5]) else y = atan(-r[7], r[1]) z = 0 end
  return x, y, z
end
function CF.Orthonormalize(c) return c end
function CF.FuzzyEq(a, b, e) e = e or 1e-5 for i = 1, 9 do if abs(a.r[i] - b.r[i]) > e then return false end end return (a.Position - b.Position).Magnitude <= e end
CF.identity = mk(0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1)
CF.__tostring = function(c) return string.format("%g, %g, %g", c.x, c.y, c.z) end
G.CFrame = CF

------------------------------------------------------------------ Color3
local C3 = {}
C3.__rbxtype = "Color3"
C3.__index = function(c, k)
  if k == "R" then return c.r elseif k == "G" then return c.g elseif k == "B" then return c.b end
  local f = C3[k] if f then return f end
  fail(tostring(k) .. " is not a valid member of Color3")
end
function C3.new(r, g, b) return setmetatable({ r = r or 0, g = g or 0, b = b or 0 }, C3) end
function C3.fromRGB(r, g, b) return C3.new((r or 0) / 255, (g or 0) / 255, (b or 0) / 255) end
function C3.fromHSV(h, s, v)
  local i = floor(h * 6) local f = h * 6 - i
  local p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
  i = i % 6
  if i == 0 then return C3.new(v, t, p) elseif i == 1 then return C3.new(q, v, p) elseif i == 2 then return C3.new(p, v, t)
  elseif i == 3 then return C3.new(p, q, v) elseif i == 4 then return C3.new(t, p, v) else return C3.new(v, p, q) end
end
function C3.fromHex(h) h = h:gsub("#", "") return C3.fromRGB(tonumber(h:sub(1, 2), 16), tonumber(h:sub(3, 4), 16), tonumber(h:sub(5, 6), 16)) end
function C3.Lerp(a, b, t) return C3.new(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t) end
function C3.ToHSV(c)
  local mx, mn = math.max(c.r, c.g, c.b), math.min(c.r, c.g, c.b)
  local d = mx - mn local h = 0
  if d > 0 then
    if mx == c.r then h = ((c.g - c.b) / d) % 6 elseif mx == c.g then h = (c.b - c.r) / d + 2 else h = (c.r - c.g) / d + 4 end
    h = h / 6
  end
  return h, (mx == 0) and 0 or d / mx, mx
end
C3.__eq = function(a, b) return a.r == b.r and a.g == b.g and a.b == b.b end
G.Color3 = C3

------------------------------------------------------------------ UDim / UDim2 / ranges / sequences
local UD = { __rbxtype = "UDim" }
UD.__index = function(u, k) if k == "Scale" then return u.s elseif k == "Offset" then return u.o end fail(tostring(k) .. " is not a valid member of UDim") end
function UD.new(s, o) return setmetatable({ s = s or 0, o = o or 0 }, UD) end
G.UDim = UD
local U2 = { __rbxtype = "UDim2" }
U2.__index = function(u, k)
  if k == "X" then return u.xd elseif k == "Y" then return u.yd elseif k == "Width" then return u.xd elseif k == "Height" then return u.yd end
  local f = U2[k] if f then return f end fail(tostring(k) .. " is not a valid member of UDim2")
end
function U2.new(sx, ox, sy, oy)
  if typeof_(sx) == "UDim" then return setmetatable({ xd = sx, yd = ox }, U2) end
  return setmetatable({ xd = UD.new(sx, ox), yd = UD.new(sy, oy) }, U2)
end
function U2.fromScale(x, y) return U2.new(x, 0, y, 0) end
function U2.fromOffset(x, y) return U2.new(0, x, 0, y) end
function U2.Lerp(a, b, t) return U2.new(a.xd.s + (b.xd.s - a.xd.s) * t, a.xd.o + (b.xd.o - a.xd.o) * t, a.yd.s + (b.yd.s - a.yd.s) * t, a.yd.o + (b.yd.o - a.yd.o) * t) end
G.UDim2 = U2
local NR = { __rbxtype = "NumberRange" }
NR.__index = function(n, k) if k == "Min" then return n.min elseif k == "Max" then return n.max end fail(tostring(k) .. " is not a valid member of NumberRange") end
function NR.new(a, b) b = b or a if a > b then fail("NumberRange: min must be <= max") end return setmetatable({ min = a, max = b }, NR) end
G.NumberRange = NR

local NSK = { __rbxtype = "NumberSequenceKeypoint" }
NSK.__index = function(n, k) if k == "Time" then return n.t elseif k == "Value" then return n.v elseif k == "Envelope" then return n.e end fail("bad NumberSequenceKeypoint member " .. tostring(k)) end
function NSK.new(t, v, e) if t < 0 or t > 1 then fail("NumberSequenceKeypoint time must be in [0,1]") end return setmetatable({ t = t, v = v, e = e or 0 }, NSK) end
G.NumberSequenceKeypoint = NSK
local NS = { __rbxtype = "NumberSequence" }
NS.__index = function(n, k) if k == "Keypoints" then return n.kp end fail("bad NumberSequence member " .. tostring(k)) end
function NS.new(a, b)
  local kp
  if type(a) == "number" then kp = { NSK.new(0, a), NSK.new(1, b or a) }
  elseif type(a) == "table" then kp = a
  else fail("NumberSequence.new: bad argument") end
  if #kp < 2 then fail("NumberSequence: requires at least 2 keypoints") end
  if kp[1].t ~= 0 then fail("NumberSequence: first time must be 0") end
  if kp[#kp].t ~= 1 then fail("NumberSequence: last time must be 1") end
  for i = 2, #kp do if kp[i].t < kp[i - 1].t then fail("NumberSequence: keypoints must be sorted") end end
  return setmetatable({ kp = kp }, NS)
end
G.NumberSequence = NS
local CSK = { __rbxtype = "ColorSequenceKeypoint" }
CSK.__index = function(n, k) if k == "Time" then return n.t elseif k == "Value" then return n.v end fail("bad ColorSequenceKeypoint member " .. tostring(k)) end
function CSK.new(t, v) if t < 0 or t > 1 then fail("ColorSequenceKeypoint time must be in [0,1]") end if typeof_(v) ~= "Color3" then fail("ColorSequenceKeypoint needs a Color3") end return setmetatable({ t = t, v = v }, CSK) end
G.ColorSequenceKeypoint = CSK
local CS = { __rbxtype = "ColorSequence" }
CS.__index = function(n, k) if k == "Keypoints" then return n.kp end fail("bad ColorSequence member " .. tostring(k)) end
function CS.new(a, b)
  local kp
  if typeof_(a) == "Color3" then kp = { CSK.new(0, a), CSK.new(1, b or a) }
  elseif type(a) == "table" then kp = a
  else fail("ColorSequence.new: bad argument") end
  if #kp < 2 then fail("ColorSequence: requires at least 2 keypoints") end
  if kp[1].t ~= 0 then fail("ColorSequence: first time must be 0") end
  if kp[#kp].t ~= 1 then fail("ColorSequence: last time must be 1") end
  for i = 2, #kp do if kp[i].t < kp[i - 1].t then fail("ColorSequence: keypoints must be sorted") end end
  return setmetatable({ kp = kp }, CS)
end
G.ColorSequence = CS
local RC = { __rbxtype = "Rect" }
RC.__index = function(r, k) if k == "Min" then return r.mn elseif k == "Max" then return r.mx end fail("bad Rect member " .. tostring(k)) end
function RC.new(a, b, c, d) if typeof_(a) == "Vector2" then return setmetatable({ mn = a, mx = b }, RC) end return setmetatable({ mn = V2.new(a, b), mx = V2.new(c, d) }, RC) end
G.Rect = RC
local TI = { __rbxtype = "TweenInfo" }
TI.__index = function(t, k) local v = rawget(t, k) if v ~= nil then return v end fail("bad TweenInfo member " .. tostring(k)) end
G.TweenInfo = { new = function(time, style, dir, rep, rev, delay)
  return setmetatable({ Time = time or 1, EasingStyle = style or Enum.EasingStyle.Quad, EasingDirection = dir or Enum.EasingDirection.Out, RepeatCount = rep or 0, Reverses = rev or false, DelayTime = delay or 0 }, TI)
end }
local RND = {}
RND.__index = RND
function RND.NextNumber(s, a, b) s.st = (s.st * 1103515245 + 12345) % 2147483648 local u = s.st / 2147483648 if a then return a + (b - a) * u end return u end
function RND.NextInteger(s, a, b) return a + floor(RND.NextNumber(s) * (b - a + 1)) end
function RND.NextUnitVector(s) local x, y, z = RND.NextNumber(s, -1, 1), RND.NextNumber(s, -1, 1), RND.NextNumber(s, -1, 1) if x == 0 and y == 0 and z == 0 then x = 1 end return V3.new(x, y, z).Unit end
G.Random = { new = function(seed) return setmetatable({ st = ((seed or 1) * 2654435761) % 2147483648 }, RND) end }
G.Region3 = nil
G.BrickColor = { new = function(n) return setmetatable({ Name = tostring(n) }, { __rbxtype = "BrickColor" }) end }
G.RaycastParams = { new = function() return { FilterDescendantsInstances = {}, FilterType = nil, IgnoreWater = false } end }
G.OverlapParams = G.RaycastParams
G.Font = { new = function(f) return setmetatable({ Family = f }, { __rbxtype = "Font" }) end, fromEnum = function(e) return setmetatable({ Family = e }, { __rbxtype = "Font" }) end }
G.PhysicalProperties = { new = function() return setmetatable({}, { __rbxtype = "PhysicalProperties" }) end }

------------------------------------------------------------------ Enum
local Enum = {}
local EnumItemMT = { __rbxtype = "EnumItem", __tostring = function(i) return "Enum." .. i.EnumType.Name .. "." .. i.Name end }
EnumItemMT.__index = EnumItemMT
for ename, items in pairs(API.enums) do
  local et = { Name = ename, _items = {} }
  local list = {}
  for iname, val in pairs(items) do
    local it = setmetatable({ Name = iname, Value = val, EnumType = et }, EnumItemMT)
    et[iname] = it list[#list + 1] = it
    et._items[iname] = it
  end
  table.sort(list, function(a, b) return a.Value < b.Value end)
  et._list = list
  setmetatable(et, { __index = function(t, k)
    if k == "GetEnumItems" then return function() return t._list end end
    fail(tostring(k) .. " is not a valid member of Enum." .. ename)
  end })
  Enum[ename] = et
end
setmetatable(Enum, { __index = function(_, k) fail(tostring(k) .. " is not a valid member of Enum") end })
G.Enum = Enum
local function firstEnum(name) local e = Enum[name] return e._list[1] end

------------------------------------------------------------------ Signals
local Signal = {}
Signal.__index = Signal
Signal.__rbxtype = "RBXScriptSignal"
local Conn = {} Conn.__index = Conn Conn.__rbxtype = "RBXScriptConnection"
function Conn.Disconnect(c) c.Connected = false c.sig.list[c.id] = nil end
local function newSignal() return setmetatable({ list = {}, n = 0 }, Signal) end
function Signal.Connect(s, fn)
  if type(fn) ~= "function" then fail("Connect needs a function") end
  s.n = s.n + 1
  local c = setmetatable({ Connected = true, sig = s, id = s.n, fn = fn }, Conn)
  s.list[s.n] = c return c
end
function Signal.Once(s, fn)
  local c c = s:Connect(function(...) c:Disconnect() fn(...) end) return c
end
function Signal.Wait(s)
  local co = coroutine.running()
  local c c = s:Connect(function(...) c:Disconnect() MOCK.resume(co, ...) end)
  return coroutine.yield()
end
function Signal.Fire(s, ...)
  local ids = {}
  for id in pairs(s.list) do ids[#ids + 1] = id end
  table.sort(ids)
  for _, id in ipairs(ids) do
    local c = s.list[id]
    if c then
      local ok, err = xpcall(c.fn, debug.traceback, ...)
      if not ok then MOCK.errors[#MOCK.errors + 1] = "[signal] " .. tostring(err) end
    end
  end
end
Signal.ConnectParallel = Signal.Connect
MOCK.newSignal = newSignal

------------------------------------------------------------------ Scheduler (task.*)
local threads = {}   -- {time=, co=, args=}
local seq = 0
function MOCK.resume(co, ...)
  local ok, err = coroutine.resume(co, ...)
  if not ok then MOCK.errors[#MOCK.errors + 1] = "[thread] " .. tostring(err) .. "\n" .. debug.traceback(co) end
end
local function sched(delay, co, ...)
  seq = seq + 1
  threads[#threads + 1] = { time = MOCK.now + delay, co = co, args = table.pack(...), seq = seq }
  return threads[#threads]
end
task = {}
function task.spawn(f, ...)
  local co = type(f) == "thread" and f or coroutine.create(f)
  MOCK.resume(co, ...)
  return co
end
function task.defer(f, ...) local co = type(f) == "thread" and f or coroutine.create(f) sched(0, co, ...) return co end
function task.delay(t, f, ...) local co = type(f) == "thread" and f or coroutine.create(f) sched(t or 0, co, ...) return co end
function task.wait(t)
  local co = coroutine.running()
  if not co then fail("task.wait called outside a thread") end
  sched(t or 0.016, co)
  coroutine.yield()
  return t or 0.016
end
function task.cancel(co) for i = #threads, 1, -1 do if threads[i].co == co then table.remove(threads, i) end end end
G.task = task
G.wait = function(t) return task.wait(t) end
G.spawn = task.spawn
G.delay = task.delay
G.os.clock = function() return MOCK.now end
G.tick = function() return 1.7e9 + MOCK.now end
G.time = function() return MOCK.now end
G.elapsedTime = G.time
function G.warn(...) local t = {} for i = 1, select("#", ...) do t[i] = tostring((select(i, ...))) end MOCK.warns[#MOCK.warns + 1] = table.concat(t, " ") end
local oprint = print
function G.print(...) local t = {} for i = 1, select("#", ...) do t[i] = tostring((select(i, ...))) end MOCK.prints[#MOCK.prints + 1] = table.concat(t, " ") end

------------------------------------------------------------------ Instances
local D = setmetatable({}, { __mode = "k" })   -- données privées par instance
local InstMT = { __rbxtype = "Instance" }
local classCache = {}
local function classInfo(name)
  local c = classCache[name]
  if c then return c end
  local props, methods, events = {}, {}, {}
  local chain = {}
  local n = name
  while n and n ~= "" and n ~= "<<<ROOT>>>" do
    local cl = API.classes[n]
    if not cl then break end
    chain[#chain + 1] = n
    for k, v in pairs(cl.props) do if props[k] == nil then props[k] = v end end
    for k in pairs(cl.methods) do methods[k] = true end
    for k in pairs(cl.events) do events[k] = true end
    n = cl.super
  end
  c = { props = props, methods = methods, events = events, chain = chain }
  c.isa = {} for _, n2 in ipairs(chain) do c.isa[n2] = true end
  classCache[name] = c
  return c
end

local DEFAULTS = {
  ["Vector3"] = function() return V3.zero end, ["Vector2"] = function() return V2.zero end,
  ["CFrame"] = function() return CF.identity end, ["Color3"] = function() return C3.new(0.64, 0.64, 0.65) end,
  ["UDim2"] = function() return U2.new(0, 0, 0, 0) end, ["UDim"] = function() return UD.new(0, 0) end,
  ["NumberSequence"] = function() return NS.new(0) end, ["ColorSequence"] = function() return CS.new(C3.new(1, 1, 1)) end,
  ["NumberRange"] = function() return NR.new(0, 0) end, ["Rect"] = function() return RC.new(0, 0, 0, 0) end,
}
local PROP_DEFAULT = {
  ["BasePart.Size"] = V3.new(4, 1, 2), ["Part.Size"] = V3.new(4, 1, 2), ["BasePart.Anchored"] = false, ["BasePart.CanCollide"] = true,
  ["BasePart.Transparency"] = 0, ["BasePart.Massless"] = false, ["Attachment.CFrame"] = CF.identity, ["Camera.FieldOfView"] = 70,
  ["Camera.CFrame"] = CF.new(0, 10, 20), ["Humanoid.Health"] = 100, ["Sound.Volume"] = 0.5, ["Sound.PlaybackSpeed"] = 1,
  ["ParticleEmitter.Rate"] = 20, ["ParticleEmitter.Enabled"] = true, ["ParticleEmitter.Size"] = NS.new(1), ["ParticleEmitter.Lifetime"] = NR.new(5, 10),
  ["Trail.Enabled"] = true, ["Trail.Lifetime"] = 2, ["Beam.Enabled"] = true, ["Beam.Segments"] = 10, ["Beam.Width0"] = 1, ["Beam.Width1"] = 1,
  ["GuiObject.Size"] = U2.new(0, 100, 0, 100), ["GuiObject.Visible"] = true, ["LayerCollector.Enabled"] = true,
  ["PointLight.Brightness"] = 1, ["PointLight.Range"] = 8, ["Lighting.Brightness"] = 2, ["Lighting.ClockTime"] = 14,
  ["Highlight.FillTransparency"] = 0.5, ["Highlight.OutlineTransparency"] = 0, ["Highlight.Enabled"] = true,
  ["BloomEffect.Intensity"] = 1, ["BloomEffect.Size"] = 24, ["BloomEffect.Threshold"] = 0.5, ["PostEffect.Enabled"] = true,
  ["Atmosphere.Density"] = 0.395, ["TextLabel.TextTransparency"] = 0, ["TextLabel.TextSize"] = 14, ["TextLabel.Text"] = "",
  ["SurfaceGui.Brightness"] = 1, ["BillboardGui.Brightness"] = 1, ["UIStroke.Thickness"] = 1, ["UIStroke.Transparency"] = 0,
  ["Frame.BackgroundTransparency"] = 0, ["GuiObject.BackgroundTransparency"] = 0, ["GuiObject.Rotation"] = 0, ["GuiObject.AnchorPoint"] = V2.zero,
  ["Part.Shape"] = Enum.PartType.Block, ["BasePart.Material"] = Enum.Material.Plastic, ["Model.PrimaryPart"] = nil, ["Humanoid.WalkSpeed"] = 16, ["Camera.ViewportSize"] = V2.new(1280, 720), ["Workspace.Gravity"] = 196.2,
}

local function defaultFor(class, prop, spec)
  local info = classInfo(class)
  for _, cn in ipairs(info.chain) do
    local v = PROP_DEFAULT[cn .. "." .. prop]
    if v ~= nil then return v end
  end
  local cat, nm = spec:match("^(%w+):([^:]+):")
  if cat == "Primitive" then
    if nm == "bool" then return false elseif nm == "string" then return "" else return 0 end
  elseif cat == "DataType" then
    local f = DEFAULTS[nm] return f and f() or nil
  elseif cat == "Enum" then
    return Enum[nm] and firstEnum(nm) or nil
  end
  return nil
end

local function isA(inst, cname)
  local d = D[inst]
  return classInfo(d.class).isa[cname] == true
end

local function checkValue(class, prop, spec, v)
  local cat, nm, flags = spec:match("^(%w+):([^:]+):(%w*)")
  local tv = typeof_(v)
  local where = class .. "." .. prop
  if cat == "Primitive" then
    if nm == "bool" then if tv ~= "boolean" then fail(where .. ": expected boolean, got " .. tv, 3) end
    elseif nm == "string" then if tv ~= "string" then fail(where .. ": expected string, got " .. tv, 3) end
    elseif nm == "int" or nm == "float" or nm == "double" or nm == "int64" then
      if tv ~= "number" then fail(where .. ": expected number, got " .. tv, 3) end
      if v ~= v then fail(where .. ": NaN assigned", 3) end
    end
  elseif cat == "DataType" then
    if nm == "Color3uint8" then nm = "Color3" end
    if nm == "Content" or nm == "ContentId" then return end
    if nm == "BrickColor" or nm == "Font" or nm == "PhysicalProperties" or nm == "Faces" or nm == "Axes" or nm == "Region3" or nm == "Secret" then return end
    if tv ~= nm then fail(where .. ": expected " .. nm .. ", got " .. tv, 3) end
    if nm == "Vector3" and (v.x ~= v.x or v.y ~= v.y or v.z ~= v.z) then fail(where .. ": NaN vector", 3) end
    if nm == "CFrame" and (v.x ~= v.x or v.y ~= v.y or v.z ~= v.z or v.r[1] ~= v.r[1]) then fail(where .. ": NaN CFrame", 3) end
  elseif cat == "Enum" then
    if tv ~= "EnumItem" or v.EnumType.Name ~= nm then fail(where .. ": expected Enum." .. nm .. ", got " .. tostring(v), 3) end
  elseif cat == "Class" then
    if v ~= nil then
      if tv ~= "Instance" then fail(where .. ": expected Instance, got " .. tv, 3) end
      if nm ~= "Instance" and not isA(v, nm) then fail(where .. ": expected " .. nm .. ", got " .. D[v].class, 3) end
    end
  end
end

local signalsFor
local function getSignal(inst, name)
  local d = D[inst]
  local s = d.sig[name]
  if not s then s = newSignal() d.sig[name] = s end
  return s
end

local function descendantsOf(inst, out)
  out = out or {}
  for _, c in ipairs(D[inst].children) do out[#out + 1] = c descendantsOf(c, out) end
  return out
end

local function detach(inst)
  local d = D[inst]
  local p = d.parent
  if p then
    local pd = D[p]
    for i, c in ipairs(pd.children) do if c == inst then table.remove(pd.children, i) break end end
    d.parent = nil
  end
end

local function setParent(inst, newp)
  local d = D[inst]
  if d.destroyed then fail("The Parent property of " .. d.props.Name .. " is locked because the object has been destroyed", 3) end
  if newp ~= nil and typeof_(newp) ~= "Instance" then fail("Parent must be an Instance or nil", 3) end
  if newp == inst then fail("Attempt to set " .. d.props.Name .. " as its own parent", 3) end
  if newp then local a = newp while a do if a == inst then fail("Attempt to set parent would result in circular reference", 3) end a = D[a].parent end end
  detach(inst)
  d.parent = newp
  if newp then
    local pd = D[newp]
    pd.children[#pd.children + 1] = inst
    if pd.sig.ChildAdded then pd.sig.ChildAdded:Fire(inst) end
  end
  if d.sig.AncestryChanged then d.sig.AncestryChanged:Fire(inst, newp) end
end

local function newInst(class, internal)
  local info = classInfo(class)
  if not API.classes[class] then fail("Unable to create an Instance of type \"" .. tostring(class) .. "\"", 3) end
  local inst = setmetatable({}, InstMT)
  D[inst] = { class = class, props = { Name = class }, children = {}, parent = nil, attrs = {}, sig = {}, destroyed = false }
  MOCK.stats.instances = MOCK.stats.instances + 1
  if MOCK.stats.instances > MOCK.stats.peak then MOCK.stats.peak = MOCK.stats.instances end
  return inst
end

local function destroyInst(inst, top)
  local d = D[inst]
  if d.destroyed then return end
  if d.sig.Destroying then d.sig.Destroying:Fire() end
  d.destroyed = true
  MOCK.stats.instances = MOCK.stats.instances - 1
  local kids = {}
  for i, c in ipairs(d.children) do kids[i] = c end
  for _, c in ipairs(kids) do destroyInst(c) end
  detach(inst)
end

local METHODS = {}
function METHODS.Destroy(self) destroyInst(self) end
function METHODS.ClearAllChildren(self) local kids = {} for i, c in ipairs(D[self].children) do kids[i] = c end for _, c in ipairs(kids) do destroyInst(c) end end
function METHODS.GetChildren(self) local r = {} for i, c in ipairs(D[self].children) do r[i] = c end return r end
function METHODS.GetDescendants(self) return descendantsOf(self) end
function METHODS.FindFirstChild(self, name, rec)
  for _, c in ipairs(D[self].children) do if D[c].props.Name == name then return c end end
  if rec then for _, c in ipairs(descendantsOf(self)) do if D[c].props.Name == name then return c end end end
  return nil
end
function METHODS.FindFirstChildOfClass(self, cn) for _, c in ipairs(D[self].children) do if D[c].class == cn then return c end end return nil end
function METHODS.FindFirstChildWhichIsA(self, cn, rec)
  for _, c in ipairs(D[self].children) do if isA(c, cn) then return c end end
  if rec then for _, c in ipairs(descendantsOf(self)) do if isA(c, cn) then return c end end end
  return nil
end
function METHODS.FindFirstAncestor(self, name) local p = D[self].parent while p do if D[p].props.Name == name then return p end p = D[p].parent end return nil end
function METHODS.FindFirstAncestorOfClass(self, cn) local p = D[self].parent while p do if D[p].class == cn then return p end p = D[p].parent end return nil end
function METHODS.FindFirstAncestorWhichIsA(self, cn) local p = D[self].parent while p do if isA(p, cn) then return p end p = D[p].parent end return nil end
function METHODS.WaitForChild(self, name, timeout)
  local c = METHODS.FindFirstChild(self, name)
  if c then return c end
  local co = coroutine.running()
  local t0 = MOCK.now
  while true do
    task.wait(0.05)
    c = METHODS.FindFirstChild(self, name)
    if c then return c end
    if MOCK.now - t0 > (timeout or 5) then
      MOCK.warns[#MOCK.warns + 1] = "Infinite yield possible on " .. D[self].props.Name .. ":WaitForChild(\"" .. tostring(name) .. "\")"
      if timeout then return nil end
      MOCK.errors[#MOCK.errors + 1] = "[WaitForChild] never found " .. tostring(name) .. " in " .. D[self].props.Name
      coroutine.yield() -- bloque ce thread
    end
  end
end
function METHODS.IsA(self, cn) return isA(self, cn) end
function METHODS.IsDescendantOf(self, a) local p = D[self].parent while p do if p == a then return true end p = D[p].parent end return false end
function METHODS.IsAncestorOf(self, a) return METHODS.IsDescendantOf(a, self) end
function METHODS.SetAttribute(self, k, v) D[self].attrs[k] = v end
function METHODS.GetAttribute(self, k) return D[self].attrs[k] end
function METHODS.GetAttributes(self) local r = {} for k, v in pairs(D[self].attrs) do r[k] = v end return r end
function METHODS.GetFullName(self) local n = D[self].props.Name local p = D[self].parent while p do n = D[p].props.Name .. "." .. n p = D[p].parent end return n end
function METHODS.AddTag(self, t) D[self].tags = D[self].tags or {} D[self].tags[t] = true end
function METHODS.HasTag(self, t) return D[self].tags ~= nil and D[self].tags[t] == true end
function METHODS.GetPropertyChangedSignal(self, p)
  local info = classInfo(D[self].class)
  if not info.props[p] then fail(tostring(p) .. " is not a valid property of " .. D[self].class, 2) end
  return getSignal(self, "PC_" .. p)
end
local function cloneInst(self)
  local d = D[self]
  local n = newInst(d.class)
  local nd = D[n]
  for k, v in pairs(d.props) do nd.props[k] = v end
  for k, v in pairs(d.attrs) do nd.attrs[k] = v end
  nd.src = d.src
  for _, c in ipairs(d.children) do local cc = cloneInst(c) setParent(cc, n) end
  return n
end
function METHODS.Clone(self) return cloneInst(self) end

-- méthodes spécifiques
local function setProp(inst, k, v) local d = D[inst] d.props[k] = v end
function METHODS.PivotTo(self, cf)
  local d = D[self]
  local cur = METHODS.GetPivot(self)
  local delta = cf * cur:Inverse()
  local list = isA(self, "BasePart") and { self } or {}
  for _, c in ipairs(descendantsOf(self)) do if isA(c, "BasePart") then list[#list + 1] = c end end
  for _, p in ipairs(list) do D[p].props.CFrame = delta * (D[p].props.CFrame or CF.identity) end
  d.pivot = cf
end
function METHODS.GetPivot(self)
  local d = D[self]
  if isA(self, "BasePart") then return d.props.CFrame or CF.identity end
  if d.pivot then return d.pivot end
  local pp = d.props.PrimaryPart
  if pp then return D[pp].props.CFrame or CF.identity end
  for _, c in ipairs(descendantsOf(self)) do if isA(c, "BasePart") then return D[c].props.CFrame or CF.identity end end
  return CF.identity
end
function METHODS.GetBoundingBox(self) return METHODS.GetPivot(self), V3.new(4, 4, 4) end
function METHODS.GetExtentsSize(self) return V3.new(4, 4, 4) end
function METHODS.BulkMoveTo(self, parts, cfs, mode)
  for i, p in ipairs(parts) do
    if typeof_(p) ~= "Instance" or not isA(p, "BasePart") then fail("BulkMoveTo: not a BasePart at " .. i, 2) end
    local c = cfs[i]
    if typeof_(c) ~= "CFrame" then fail("BulkMoveTo: not a CFrame at " .. i, 2) end
    D[p].props.CFrame = c
  end
end
function METHODS.GetMass(self) return 1 end
function METHODS.Emit(self, n) MOCK.stats.calls.Emit = (MOCK.stats.calls.Emit or 0) + (n or 1) end
function METHODS.Clear(self) end
function METHODS.Play(self) end
function METHODS.Stop(self) end
function METHODS.Pause(self) end
function METHODS.Resume(self) end
function METHODS.GetPlayingAnimationTracks(self) return {} end
function METHODS.Raycast(self, o, dir, params) return nil end
function METHODS.WorldToViewportPoint(self, p) return V3.new(640, 360, 10), true end
function METHODS.WorldToScreenPoint(self, p) return V3.new(640, 360, 10), true end
function METHODS.ViewportPointToRay(self, x, y) return { Origin = V3.zero, Direction = V3.new(0, 0, -1) } end
function METHODS.ScreenPointToRay(self, x, y) return { Origin = V3.zero, Direction = V3.new(0, 0, -1) } end
function METHODS.GetServerTimeNow(self) return 1.7e9 + MOCK.now end
function METHODS.GetMouse(self) return setmetatable({}, { __index = function() return nil end }) end
function METHODS.GetPartBoundsInRadius() return {} end
function METHODS.SetCoreGuiEnabled() end
function METHODS.SetCore() end
function METHODS.LoadCharacter() end
function METHODS.GetEnumItems(self) return {} end

InstMT.__index = function(self, k)
  local d = D[self]
  if k == "ClassName" then return d.class end
  if k == "Parent" then return d.parent end
  if k == "Name" then return d.props.Name end
  local info = classInfo(d.class)
  local spec = info.props[k]
  if spec then
    local flags = spec:match("^%w+:[^:]+:(%w*)")
    if d.class ~= "Camera" or true then
      if k == "Position" and info.isa.BasePart then return (d.props.CFrame or CF.identity).Position end
      if k == "CFrame" and info.isa.Attachment then end
      if k == "WorldPosition" and info.isa.Attachment then
        local par = d.parent
        local base = par and D[par].props.CFrame or CF.identity
        return (base * (d.props.CFrame or CF.identity)).Position
      end
      if k == "WorldCFrame" and info.isa.Attachment then
        local par = d.parent
        local base = par and D[par].props.CFrame or CF.identity
        return base * (d.props.CFrame or CF.identity)
      end
      if k == "Position" and info.isa.Attachment then return (d.props.CFrame or CF.identity).Position end
      if k == "Value" or k == "PrimaryPart" then return d.props[k] end
    end
    local v = d.props[k]
    if v == nil then v = defaultFor(d.class, k, spec) end
    return v
  end
  if info.events[k] then return getSignal(self, k) end
  local m = METHODS[k]
  if m and (info.methods[k] or k == "GetFullName") then return m end
  if info.methods[k] then
    return function(...) MOCK.stats.calls[d.class .. "." .. k] = (MOCK.stats.calls[d.class .. "." .. k] or 0) + 1 return nil end
  end
  local ch = METHODS.FindFirstChild(self, k)
  if ch then return ch end
  fail(tostring(k) .. " is not a valid member of " .. d.class .. " \"" .. METHODS.GetFullName(self) .. "\"", 2)
end

InstMT.__newindex = function(self, k, v)
  local d = D[self]
  if k == "Parent" then setParent(self, v) return end
  local info = classInfo(d.class)
  local spec = info.props[k]
  if not spec then fail(tostring(k) .. " is not a valid member of " .. d.class .. " \"" .. METHODS.GetFullName(self) .. "\"", 2) end
  local flags = spec:match("^%w+:[^:]+:(%w*)")
  if flags:find("R") then fail("Unable to assign property " .. k .. ". Property is read only", 2) end
  if flags:find("N") then fail("Unable to assign property " .. k .. ". Property is not scriptable", 2) end
  if flags:find("P") then fail("The current thread cannot write '" .. k .. "' (lacking capability Plugin)", 2) end
  checkValue(d.class, k, spec, v)
  if k == "Position" and info.isa.BasePart then
    d.props.CFrame = CF.new(v.x, v.y, v.z) * CF.new(0, 0, 0, table.unpack((d.props.CFrame or CF.identity).r))
    return
  end
  if k == "Position" and info.isa.Attachment then
    d.props.CFrame = CF.new(v.x, v.y, v.z) * CF.new(0, 0, 0, table.unpack((d.props.CFrame or CF.identity).r))
    d.props.Position = v
    return
  end
  if k == "Size" and info.isa.BasePart then
    if v.x <= 0 or v.y <= 0 or v.z <= 0 then fail("Part.Size components must be positive", 2) end
  end
  if (k == "Rate" and d.class == "ParticleEmitter") and v < 0 then fail("ParticleEmitter.Rate must be >= 0", 2) end
  local old = d.props[k]
  d.props[k] = v
  if k == "Name" then return end
  if old ~= v then
    local s = d.sig["PC_" .. k]
    if s then s:Fire() end
    if d.sig.Changed then d.sig.Changed:Fire(k) end
  end
end
InstMT.__tostring = function(self) return D[self].props.Name end

local Instance = {}
function Instance.new(class, parent)
  if type(class) ~= "string" then fail("Instance.new needs a class name", 2) end
  local NOCREATE = { Workspace = true, Player = true, Players = true, Lighting = true, Camera = false, DataModel = true }
  if NOCREATE[class] then fail("Unable to create an Instance of type \"" .. class .. "\"", 2) end
  local inst = newInst(class)
  if class == "Part" or class == "WedgePart" or class == "TrussPart" or class == "Seat" or class == "SpawnLocation" then
    D[inst].props.Material = Enum.Material.Plastic
  end
  if parent then setParent(inst, parent) end
  return inst
end
G.Instance = Instance

------------------------------------------------------------------ Services & arbre de jeu
local game = newInst("DataModel", true)
D[game].props.Name = "Game"
local services = {}
local function service(name, class)
  local s = newInst(class or name, true)
  D[s].props.Name = name
  setParent(s, game)
  services[name] = s
  return s
end
local ws = service("Workspace")
local cam = newInst("Camera", true) setParent(cam, ws)
D[cam].props.CFrame = CF.new(0, 20, 40) * CF.Angles(-0.4, 0, 0)
D[ws].props.CurrentCamera = cam
local lighting = service("Lighting")
local players = service("Players")
local rs = service("ReplicatedStorage") service("ServerStorage") service("ServerScriptService")
local sp = service("StarterPlayer") service("StarterGui") service("StarterPack")
local sps = newInst("StarterPlayerScripts", true) setParent(sps, services.StarterPlayer)
local scs = newInst("StarterCharacterScripts", true) setParent(scs, services.StarterPlayer)
local runService = service("RunService")
local uis = service("UserInputService")
local tweenService = service("TweenService")
local debris = service("Debris")
service("ContentProvider") service("SoundService") service("GuiService") service("HttpService") service("TextService")
service("CollectionService") service("MarketplaceService") service("Teams") service("Chat") service("TextChatService")
service("ContextActionService") service("PhysicsService") service("ReplicatedFirst") service("MaterialService")
service("VRService") service("ProximityPromptService") service("LocalizationService") service("PathfindingService") service("TeleportService")

local player = newInst("Player", true)
D[player].props.Name = "LocalPlayer"
setParent(player, players)
D[players].props.LocalPlayer = player
local pgui = newInst("PlayerGui", true) setParent(pgui, player)
local pscripts = newInst("PlayerScripts", true) setParent(pscripts, player)
local mouse = newInst("Mouse", true)

function METHODS.GetService(self, name)
  local s = services[name]
  if not s then fail("'" .. tostring(name) .. "' is not a valid Service name", 2) end
  return s
end
function METHODS.FindService(self, name) return services[name] end
-- game:GetService via __index : DataModel a la méthode GetService dans l'API
G.game = game
G.workspace = ws
G.script = nil
-- propriétés de service lues par les scripts
D[players].props.CharacterAutoLoads = true

-- UserInputService : état clavier
local keysDown = {}
function METHODS.IsKeyDown(self, kc) return keysDown[kc] == true end
function METHODS.IsMouseButtonPressed(self, b) return keysDown[b] == true end
function METHODS.GetMouseLocation(self) return V2.new(640, 360) end
function METHODS.GetMouseDelta(self) return V2.new(0, 0) end
function METHODS.GetFocusedTextBox(self) return nil end
function METHODS.GetStringForKeyCode(self, kc) return kc.Name end
D[uis].props.TouchEnabled = false
D[uis].props.KeyboardEnabled = true
D[uis].props.MouseEnabled = true
D[uis].props.GamepadEnabled = false

-- RunService
local binds = {}
function METHODS.IsClient() return true end
function METHODS.IsServer() return false end
function METHODS.IsStudio() return true end
function METHODS.BindToRenderStep(self, name, prio, fn) binds[#binds + 1] = { name = name, prio = prio, fn = fn } table.sort(binds, function(a, b) return a.prio < b.prio end) end
function METHODS.UnbindFromRenderStep(self, name) for i = #binds, 1, -1 do if binds[i].name == name then table.remove(binds, i) end end end

-- Debris
function METHODS.AddItem(self, inst, t)
  if self ~= debris then end
  task.delay(t or 10, function() if D[inst] and not D[inst].destroyed then destroyInst(inst) end end)
end

-- TweenService
local EASE = {}
local function ease(style, dir, a)
  local s = style and style.Name or "Quad"
  local d = dir and dir.Name or "Out"
  local function base(t)
    if s == "Linear" then return t
    elseif s == "Sine" then return 1 - cos(t * math.pi / 2)
    elseif s == "Quad" then return t * t elseif s == "Cubic" then return t * t * t
    elseif s == "Quart" then return t ^ 4 elseif s == "Quint" then return t ^ 5
    elseif s == "Exponential" then return t == 0 and 0 or 2 ^ (10 * (t - 1))
    elseif s == "Circular" then return 1 - sqrt(1 - t * t)
    elseif s == "Back" then return t * t * (2.70158 * t - 1.70158)
    elseif s == "Elastic" then if t == 0 or t == 1 then return t end return -(2 ^ (10 * t - 10)) * sin((t * 10 - 10.75) * (2 * math.pi / 3))
    elseif s == "Bounce" then return 1 - (function(x) if x < 1 / 2.75 then return 7.5625 * x * x elseif x < 2 / 2.75 then x = x - 1.5 / 2.75 return 7.5625 * x * x + 0.75 elseif x < 2.5 / 2.75 then x = x - 2.25 / 2.75 return 7.5625 * x * x + 0.9375 else x = x - 2.625 / 2.75 return 7.5625 * x * x + 0.984375 end end)(1 - t)
    end
    return t
  end
  if d == "In" then return base(a)
  elseif d == "Out" then return 1 - base(1 - a)
  else if a < 0.5 then return base(a * 2) / 2 end return 1 - base((1 - a) * 2) / 2 end
end
local function lerpVal(a, b, t)
  local ta = typeof_(a)
  if ta == "number" then return a + (b - a) * t
  elseif ta == "Color3" or ta == "Vector3" or ta == "Vector2" or ta == "CFrame" or ta == "UDim2" then return a:Lerp(b, t)
  end
  return t >= 1 and b or a
end
local tweens = {}
local Tween = {} Tween.__index = function(t, k) if k == "Completed" then return t._done end local f = Tween[k] if f then return f end return rawget(t, k) end
Tween.__rbxtype = "Tween"
function Tween.Play(tw)
  tw.PlaybackState = Enum.PlaybackState.Playing
  tw.t0 = MOCK.now + (tw.info.DelayTime or 0)
  tw.from = {}
  local ok = true
  for k in pairs(tw.goal) do tw.from[k] = tw.inst[k] end
  tw.active = true
  tweens[#tweens + 1] = tw
end
function Tween.Cancel(tw) tw.active = false tw.PlaybackState = Enum.PlaybackState.Cancelled end
function Tween.Pause(tw) tw.active = false end
function METHODS.Create(self, inst, info, goal)
  if typeof_(inst) ~= "Instance" then fail("TweenService:Create expects an Instance", 2) end
  if typeof_(info) ~= "TweenInfo" then fail("TweenService:Create expects a TweenInfo", 2) end
  local ci = classInfo(D[inst].class)
  for k, v in pairs(goal) do
    local spec = ci.props[k]
    if not spec then fail("TweenService: " .. tostring(k) .. " is not a valid property of " .. D[inst].class, 2) end
    local cat, nm = spec:match("^(%w+):([^:]+):")
    local okT = (nm == "float" or nm == "int" or nm == "double" or nm == "bool" or nm == "Color3" or nm == "Vector3" or nm == "Vector2" or nm == "CFrame" or nm == "UDim2" or nm == "UDim" or nm == "Color3uint8" or nm == "Rect" or nm == "Enum")
    if not okT then fail("TweenService: property " .. k .. " of type " .. nm .. " cannot be tweened", 2) end
    checkValue(D[inst].class, k, spec, v)
  end
  local tw = setmetatable({ inst = inst, info = info, goal = goal, PlaybackState = Enum.PlaybackState.Begin, _done = newSignal() }, Tween)
  return tw
end
local function stepTweens()
  for i = #tweens, 1, -1 do
    local tw = tweens[i]
    if not tw.active then table.remove(tweens, i)
    else
      local alpha = (MOCK.now - tw.t0) / math.max(tw.info.Time, 1e-6)
      if alpha >= 0 then
        local a = math.min(alpha, 1)
        local e = ease(tw.info.EasingStyle, tw.info.EasingDirection, a)
        local alive = D[tw.inst] and not D[tw.inst].destroyed
        if alive then
          for k, v in pairs(tw.goal) do
            local ok, err = pcall(function() tw.inst[k] = lerpVal(tw.from[k], v, e) end)
            if not ok then MOCK.errors[#MOCK.errors + 1] = "[tween] " .. tostring(err) end
          end
        end
        if alpha >= 1 then
          tw.active = false tw.PlaybackState = Enum.PlaybackState.Completed
          table.remove(tweens, i)
          tw._done:Fire(Enum.PlaybackState.Completed)
        end
      end
    end
  end
end

-- ContentProvider / Sound : stubs
function METHODS.PreloadAsync() end
-- Players
function METHODS.GetPlayers() return { player } end
-- Instance.Mouse
D[player].props.PlayerGui = pgui

-- DataModel / services : GetService dispo comme méthode
InstMT.__index_orig = InstMT.__index
local baseIndex = InstMT.__index
InstMT.__index = function(self, k)
  if k == "GetService" or k == "FindService" then return METHODS[k] end
  if k == "Create" and D[self].class == "TweenService" then return METHODS.Create end
  if k == "AddItem" and D[self].class == "Debris" then return METHODS.AddItem end
  if D[self].class == "Players" and k == "GetPlayers" then return METHODS.GetPlayers end
  if D[self].class == "Players" and k == "LocalPlayer" then return player end
  if D[self].class == "Player" and k == "PlayerGui" then return pgui end
  if D[self].class == "Player" and k == "Character" then return D[self].props.Character end
  if D[self].class == "Player" and k == "GetMouse" then return function() return mouse end end
  if k == "BulkMoveTo" and D[self].class == "Workspace" then return METHODS.BulkMoveTo end
  if k == "PivotTo" or k == "GetPivot" then if METHODS[k] then return METHODS[k] end end
  if (k == "IsKeyDown" or k == "IsMouseButtonPressed" or k == "GetMouseLocation" or k == "GetMouseDelta" or k == "GetFocusedTextBox") and D[self].class == "UserInputService" then return METHODS[k] end
  if (k == "IsClient" or k == "IsServer" or k == "IsStudio" or k == "BindToRenderStep" or k == "UnbindFromRenderStep") and D[self].class == "RunService" then return METHODS[k] end
  if D[self].class == "Workspace" and k == "GetServerTimeNow" then return METHODS.GetServerTimeNow end
  if D[self].class == "Workspace" and k == "Raycast" then return METHODS.Raycast end
  if D[self].class == "Camera" and (k == "WorldToViewportPoint" or k == "WorldToScreenPoint" or k == "ViewportPointToRay" or k == "ScreenPointToRay") then return METHODS[k] end
  if k == "Emit" and D[self].class == "ParticleEmitter" then return METHODS.Emit end
  return baseIndex(self, k)
end

local origNew = InstMT.__newindex
local lightingScratch = {}

------------------------------------------------------------------ require / scripts
local moduleCache = {}
local function makeEnv(scr)
  local env = setmetatable({ script = scr }, { __index = G })
  return env
end
function G.require(mod)
  if typeof_(mod) ~= "Instance" or not isA(mod, "ModuleScript") then fail("require expects a ModuleScript", 2) end
  local d = D[mod]
  if moduleCache[mod] ~= nil then return moduleCache[mod].v end
  local src = d.props.Source
  local fn, err = load(src, "=" .. METHODS.GetFullName(mod), "t", makeEnv(mod))
  if not fn then error("Syntax error in " .. METHODS.GetFullName(mod) .. ": " .. tostring(err), 2) end
  local entry = { v = nil }
  moduleCache[mod] = entry
  entry.v = fn()
  return entry.v
end
function MOCK.runScript(scr)
  local d = D[scr]
  local fn, err = load(d.props.Source, "=" .. METHODS.GetFullName(scr), "t", makeEnv(scr))
  if not fn then MOCK.errors[#MOCK.errors + 1] = "[syntax] " .. tostring(err) return end
  task.spawn(fn)
end

------------------------------------------------------------------ driver
local frame = 0
function MOCK.step(dt)
  MOCK.now = MOCK.now + dt
  frame = frame + 1
  -- threads dus
  table.sort(threads, function(a, b) if a.time == b.time then return a.seq < b.seq end return a.time < b.time end)
  local due = {}
  local keep = {}
  for _, t in ipairs(threads) do if t.time <= MOCK.now then due[#due + 1] = t else keep[#keep + 1] = t end end
  threads = keep
  for _, t in ipairs(due) do if coroutine.status(t.co) == "suspended" then MOCK.resume(t.co, table.unpack(t.args, 1, t.args.n)) end end
  stepTweens()
  getSignal(runService, "Stepped"):Fire(MOCK.now, dt)
  getSignal(runService, "PreSimulation"):Fire(dt)
  getSignal(runService, "PreRender"):Fire(dt)
  getSignal(runService, "PreAnimation"):Fire(dt)
  for _, b in ipairs(binds) do local ok, err = xpcall(b.fn, debug.traceback, dt) if not ok then MOCK.errors[#MOCK.errors + 1] = "[bind " .. b.name .. "] " .. tostring(err) end end
  getSignal(runService, "RenderStepped"):Fire(dt)
  getSignal(runService, "Heartbeat"):Fire(dt)
  getSignal(runService, "PostSimulation"):Fire(dt)
end
function MOCK.key(kc, down)
  local item = Enum.KeyCode[kc]
  keysDown[item] = down
  local obj = { KeyCode = item, UserInputType = Enum.UserInputType.Keyboard, UserInputState = down and Enum.UserInputState.Begin or Enum.UserInputState.End, Delta = V3.zero, Position = V3.zero }
  getSignal(uis, down and "InputBegan" or "InputEnded"):Fire(obj, false)
end
function MOCK.mouse(btn, down)
  local item = Enum.UserInputType[btn]
  keysDown[item] = down
  local obj = { KeyCode = (pcall(function() return Enum.KeyCode.Unknown end) and Enum.KeyCode.Unknown or Enum.KeyCode.Space), UserInputType = item, UserInputState = down and Enum.UserInputState.Begin or Enum.UserInputState.End, Delta = V3.zero, Position = V3.zero }
  getSignal(uis, down and "InputBegan" or "InputEnded"):Fire(obj, false)
end
function MOCK.wheel(dy)
  local obj = { KeyCode = (pcall(function() return Enum.KeyCode.Unknown end) and Enum.KeyCode.Unknown or Enum.KeyCode.Space), UserInputType = Enum.UserInputType.MouseWheel, UserInputState = Enum.UserInputState.Change, Delta = V3.new(0, 0, dy), Position = V3.new(0, dy, 0) }
  getSignal(uis, "InputChanged"):Fire(obj, false)
end
function MOCK.newInstance(class, name, parent, source)
  local i = newInst(class, true)
  D[i].props.Name = name or class
  if source then D[i].props.Source = source end
  if parent then setParent(i, parent) end
  return i
end
function MOCK.get(path)
  local cur = game
  for part in path:gmatch("[^%.]+") do cur = METHODS.FindFirstChild(cur, part) if not cur then return nil end end
  return cur
end
function MOCK.countInstances(class)
  local n = 0
  for _, c in ipairs(descendantsOf(game)) do if D[c].class == class then n = n + 1 end end
  return n
end
function MOCK.describe(path)
  local i = MOCK.get(path)
  if not i then return nil end
  return D[i].class .. " children=" .. #D[i].children
end
function MOCK.partCFrame(inst) return D[inst].props.CFrame end
MOCK.D = D
MOCK.game = game
MOCK.G = G
MOCK.service = function(n) return services[n] end
MOCK.player = player
MOCK.pgui = pgui
MOCK.camera = cam
return MOCK
