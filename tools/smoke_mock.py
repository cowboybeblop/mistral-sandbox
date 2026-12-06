import sys, lupa
from lupa.lua54 import LuaRuntime
lua = LuaRuntime(unpack_returned_tuples=True)
api = lua.eval("(function(p) return dofile(p) end)")(sys.argv[1])
mock = lua.eval("(function(p, api) return assert(loadfile(p))(api) end)")("/home/user/mistral-sandbox/tools/mock_roblox.lua", api)
test = lua.eval("""
function(MOCK)
  local p = Instance.new("Part")
  p.Size = Vector3.new(1,2,3)
  p.Anchored = true
  p.Material = Enum.Material.Neon
  p.CFrame = CFrame.new(1,2,3) * CFrame.Angles(0, math.pi/2, 0)
  local ok, e = pcall(function() p.Bogus = 1 end) print("bogus:", ok, e)
  ok, e = pcall(function() p.Transparency = "x" end) print("type:", ok, e)
  ok, e = pcall(function() p.Material = Enum.PartType.Ball end) print("enum:", ok, e)
  ok, e = pcall(function() local pe = Instance.new("ParticleEmitter") pe.Size = 3 end) print("ns:", ok, e)
  ok, e = pcall(function() NumberSequence.new({NumberSequenceKeypoint.new(0.1,1), NumberSequenceKeypoint.new(1,0)}) end) print("seq:", ok, e)
  local pe = Instance.new("ParticleEmitter", p)
  pe.Rate = 10 pe.Orientation = Enum.ParticleOrientation.VelocityParallel
  local tw = game:GetService("TweenService"):Create(p, TweenInfo.new(0.5), {Transparency = 1})
  tw:Play()
  print(p.Position, p.CFrame.LookVector)
  for i = 1, 40 do MOCK.step(1/60) end
  print("transp", p.Transparency, #MOCK.errors)
  local v = (CFrame.new(0,0,0) * CFrame.Angles(math.pi/2,0,0)) * Vector3.new(0,-1,0)
  print("rotX90 of -Y =", v)
  local v2 = CFrame.Angles(0, math.pi/2, 0) * Vector3.new(0,0,-1)
  print("rotY90 of fwd =", v2)
  local c = CFrame.new(1,2,3) * CFrame.Angles(0.3,0.4,0.5)
  print("inv ok", (c * c:Inverse()):FuzzyEq(CFrame.new(0,0,0)))
  return true
end
""")
print(test(mock))
for l in mock.prints.values(): print('PRINT', l)
for l in mock.errors.values(): print('ERR', l)
