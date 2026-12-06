import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from luaenv import *
lua, mock = new_env()
folder, mods = load_modules(lua, mock, ["Util","Rig","Seal","AnimData","Anim","Aura"])
req = lua.eval("function(m) return require(m) end")
Aura = req(mods["Aura"]); Rig = req(mods["Rig"]); Util = req(mods["Util"])
run = lua.eval("""
function(Aura, Rig, Util, MOCK)
  local auras = {}
  for i, id in ipairs(Aura.ORDER) do
    local rig = Rig.build({name='R'..i, kind='hero', accent=Aura.INFO[id].p, seed=i})
    rig:setGround(Vector3.new(i*10,0,0), 0)
    rig:applyPose({})
    auras[i] = Aura.new(rig, id)
    auras[i]:setTarget(1)
  end
  for f = 1, 240 do
    MOCK.step(1/60)
    for i, a in ipairs(auras) do a:update(1/60, f/60, Vector3.new(0,10,40)) end
  end
  for i, a in ipairs(auras) do a:burst(1) a:setTarget(0.5) end
  for f = 1, 120 do MOCK.step(1/60) for i, a in ipairs(auras) do a:update(1/60, 4+f/60, Vector3.new(0,10,40)) end end
  for i, a in ipairs(auras) do a:setSleep(true) end
  for f = 1, 10 do MOCK.step(1/60) for i, a in ipairs(auras) do a:update(1/60, 7, Vector3.new(0,10,40)) end end
  for i, a in ipairs(auras) do a:setSleep(false) end
  for f = 1, 30 do MOCK.step(1/60) for i, a in ipairs(auras) do a:update(1/60, 8+f/60, Vector3.new(0,10,40)) end end
  return #Util.failures, #Util.errors, MOCK.stats.instances, MOCK.stats.peak
end
""")
res = run(Aura, Rig, Util, mock)
print("failures, errors, instances, peak =", res)
for k,v in Util.failures.items(): print("FAIL", v)
for k,v in Util.errors.items(): print("UERR", v)
report(mock)
