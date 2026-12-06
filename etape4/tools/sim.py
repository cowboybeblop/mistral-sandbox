"""Joue l'atelier de l'étape 4 dans le simulateur d'API Roblox et vérifie : 0 erreur, 0 propriété refusée,
pas de fuite d'effets (le nombre d'instances revient près de la base), pas de pièce d'accessoire détachée."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "tools"))
from luaenv import new_env, load_modules, report

SRC = os.path.join(HERE, "..", "src")
MODULES = ["Util", "Rig", "AnimData", "Anim", "Fx", "Cam", "World", "UI", "Dummy", "Cogneur"]
lua, mock = new_env()
folder, mods = load_modules(lua, mock, MODULES, src=SRC)
folder.Name = "Cogneur"
scr = mock.newInstance("LocalScript", "Main", mock.get("ReplicatedStorage"), open(os.path.join(SRC, "Main.luau"), encoding="utf-8").read())
mock.runScript(scr)

def step(n, dt=1/60):
    for _ in range(n):
        mock.step(dt)
def tap(k):
    mock.key(k, True); step(1); mock.key(k, False)
def click():
    mock.mouse("MouseButton1", True); step(1); mock.mouse("MouseButton1", False)

step(60)
lua.execute("""
_G.LOG = {}
local H = getmetatable(_G.Cogneur).__index
local orig = H.strike
H.strike = function(self, d, cfg, p, side, power)
  table.insert(_G.LOG, string.format('%.2f %s %s dmg=%s dist=%.1f', self.t, self.player.name or '?', d.rig.name, tostring(math.floor(cfg.dmg)), (d.pos - self.pos).Magnitude))
  return orig(self, d, cfg, p, side, power)
end
local origM = H.onMarker
H.onMarker = function(self, name, n, mt)
  if name == 'Hit' then table.insert(_G.LOG, string.format('%.2f HIT step %d pos=(%.1f,%.1f) yaw=%.0f', self.t, n, self.pos.X, self.pos.Z, math.deg(self.yaw))) end
  return origM(self, name, n, mt)
end
local origR = H.chargeRelease
H.chargeRelease = function(self)
  if self.state == 'charge' then table.insert(_G.LOG, string.format('%.2f RELEASE charge=%.2f', self.t, self.charge)) end
  return origR(self)
end
""")
base = mock.stats["instances"]
print("base", base)
mock.key("W", True); step(30); mock.key("W", False); step(30)
for i in range(9):
    click(); step(14)
step(90)
mock.key("E", True); step(40); mock.key("E", False); step(70)
step(200)
mock.key("E", True); step(100); mock.key("E", False); step(80)
lua.execute("_G.Cogneur.pos = Vector3.new(0, 0, -8) _G.Cogneur.yaw = 0")
step(30)
tap("F"); step(80)
mock.key("A", True); tap("Space"); step(30); mock.key("A", False)
tap("Space"); step(40)
step(320)
tap("F"); step(60)
for i in range(12):
    click(); step(10)
mock.mouse("MouseButton2", True); mock.wheel(2); mock.mouse("MouseButton2", False)
step(120)
# combo prolongé : 4 clics, Q pendant la fenêtre, puis 5 clics (rapprochement vers le mannequin de devant)
lua.execute("_G.Cogneur.pos = Vector3.new(0, 0, 10) _G.Cogneur.yaw = 0")
step(240)
st = lua.eval("function() local h = _G.Cogneur return h.combo, h:canRoute() end")
for i in range(4):
    click(); step(16)
for i in range(120):
    c, ok = st()
    if ok: break
    step(1)
print("fenêtre de relance ouverte :", ok, "combo", c)
tap("Q"); step(8)
for i in range(6):
    click(); step(18)
def route(key):
    lua.execute("_G.Cogneur.pos = Vector3.new(0, 0, 10) _G.Cogneur.yaw = 0")
    step(300)
    for i in range(4):
        click(); step(16)
    for i in range(120):
        if st()[1]: break
        step(1)
    tap(key); step(6)
    for i in range(4):
        click(); step(20)
    step(60)
lua.execute("_G.LOG[#_G.LOG + 1] = '--- route E'")
route("E")
lua.execute("_G.LOG[#_G.LOG + 1] = '--- route F'")
route("F")
lua.execute("_G.LOG[#_G.LOG + 1] = '--- route Espace'")
route("Space")
step(60 * 8)
per = lua.eval("function() local t = {} for i, d in ipairs(_G.Cogneur.env.dummies) do t[i] = d.hits end return t end")()
print("coups reçus par mannequin", list(per.values()))
L = lua.eval("_G.LOG")
for i in range(1, len(L)+1): print(L[i])
print("fin", mock.stats["instances"], "pic", mock.stats["peak"])
Util = lua.eval("(function(m) return require(m) end)")(mods["Util"])
print("failures", len(Util.failures), "errors", len(Util.errors))
for k, v in list(Util.failures.items())[:20]: print("FAIL", v)
for k, v in list(Util.errors.items())[:20]: print("UERR", v)
n = report(mock)
sys.exit(1 if (n or len(Util.failures) or len(Util.errors)) else 0)
