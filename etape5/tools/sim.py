"""Joue l'atelier de l'étape 5 (épée + dagues) dans le simulateur d'API Roblox et vérifie : 0 erreur, 0 propriété refusée,
pas de fuite d'effets, journal des touches et des écarts entre touches de chaque enchaînement."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "tools"))
from luaenv import new_env, load_modules, report

SRC = os.path.join(HERE, "..", "src")
MODULES = ["Util", "Rig", "AnimData", "ClipsEpee", "ClipsDague", "Anim", "Fx", "Cam", "World", "UI", "Dummy", "Kits", "Lame"]
lua, mock = new_env()
folder, mods = load_modules(lua, mock, MODULES, src=SRC)
folder.Name = "Armes"
scr = mock.newInstance("LocalScript", "Main", mock.get("ReplicatedStorage"), open(os.path.join(SRC, "Main.luau"), encoding="utf-8").read())
mock.runScript(scr)

def step(n, dt=1/60):
    for _ in range(n):
        mock.step(dt)
def tap(k):
    mock.key(k, True); step(1); mock.key(k, False)
def click():
    mock.mouse("MouseButton1", True); step(1); mock.mouse("MouseButton1", False)
def lx(code):
    return lua.eval(code)

step(60)
lua.execute("""
_G.LOG = {}
local H = getmetatable(_G.Hero).__index
local orig = H.strike
H.strike = function(self, d, cfg, p, side, power, travel)
  table.insert(_G.LOG, string.format('%.2f   touche %s dmg=%s dist=%.1f', self.t, d.rig.name, tostring(math.floor(cfg.dmg)), (d.pos - self.pos).Magnitude))
  return orig(self, d, cfg, p, side, power, travel)
end
local origM = H.onMarker
H.onMarker = function(self, name, n, mt)
  if string.sub(name, 1, 3) == 'Hit' then table.insert(_G.LOG, string.format('%.2f HIT %s step %d (%s) pos=(%.1f,%.1f)', self.t, name, n, self.kit.STEP[n].name, self.pos.X, self.pos.Z)) end
  return origM(self, name, n, mt)
end
""")
base = mock.stats["instances"]
print("base", base)

def place(x=0, z=10, yaw=0):
    lua.execute(f"_G.Hero.pos = Vector3.new({x}, 0, {z}) _G.Hero.yaw = {yaw} _G.Hero.vel = Vector3.new(0,0,0)")
def mark(s):
    lua.execute(f"_G.LOG[#_G.LOG + 1] = '--- {s}'")
def wait_free(maxf=400):
    f = lx("function() return _G.Hero.state, _G.Hero.window end")
    for i in range(maxf):
        s, w = f()
        if s == "free": return
        step(1)
def wait_window(maxf=200):
    f = lx("function() return _G.Hero.window end")
    for i in range(maxf):
        if f(): return
        step(1)

def kit_scenario(key, name, chain_len):
    tap(key); step(30)
    mark(name + " : combo de base ×5 clics")
    place(); step(240)
    mock.key("W", True); step(20); mock.key("W", False); step(30)
    for i in range(5):
        click(); step(15)
    step(120)
    mark(name + " : Q puis clics (volée)")
    place(); step(300)
    tap("Q"); wait_window()
    for i in range(chain_len):
        click(); step(14)
    step(150)
    mark(name + " : E")
    place(); step(300)
    tap("E"); wait_free(); step(60)
    if key == "Two":
        mark(name + " : E puis Q (vers la dague)")
        place(); step(300)
        tap("E"); wait_free(); step(20)
        tap("Q"); wait_window()
        for i in range(3):
            click(); step(14)
        step(150)
    mark(name + " : F")
    place(-2, -14); step(300)
    tap("F"); wait_free(); step(60)
    for rk in ("E", "F"):
        mark(name + " : 4 clics, puis " + rk + " (suite), puis 3 clics")
        place(); step(300)
        for i in range(4):
            click(); step(14)
        wait_window()
        tap(rk); wait_window(300)
        for i in range(3):
            click(); step(14)
        step(160)
    if key == "Two":
        mark(name + " : E puis Espace (vers la dague)")
        place(); step(300)
        tap("E"); wait_free(); step(20)
        tap("Space"); wait_window()
        for i in range(2):
            click(); step(14)
        step(150)
        mark(name + " : R éclipse")
        place(); step(300)
        tap("R"); wait_free(900); step(60)
        mark(name + " : 4 clics puis R")
        place(); step(300)
        for i in range(4):
            click(); step(14)
        wait_window()
        tap("R"); wait_free(900); step(60)
    mark(name + " : esquive puis riposte")
    place(); step(300)
    mock.key("A", True); tap("Space"); mock.key("A", False); wait_window(); click(); wait_free(); step(60)
    mark(name + " : Q seul, sans cible")
    place(60, 0); step(300)
    tap("Q"); wait_free(); step(60)

kit_scenario("One", "ÉPÉE", 3)
kit_scenario("Two", "DAGUES", 3)
mock.mouse("MouseButton2", True); mock.wheel(2); mock.mouse("MouseButton2", False)
step(60 * 6)
per = lua.eval("function() local t = {} for i, d in ipairs(_G.Hero.env.dummies) do t[i] = d.hits end return t end")()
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
