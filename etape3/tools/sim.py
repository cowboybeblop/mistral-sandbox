"""Joue l'atelier de l'étape 3 dans le simulateur d'API Roblox et vérifie : 0 erreur, 0 propriété refusée,
pas de fuite d'effets (le nombre d'instances revient près de la base), pas de pièce d'accessoire détachée."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "tools"))
from luaenv import new_env, load_modules, report

SRC = os.path.join(HERE, "..", "src")
MODULES = ["Util", "Rig", "AnimData", "Anim", "Ink", "Cam", "World", "UI", "Dummy", "Calligraphe"]
lua, mock = new_env()
folder, mods = load_modules(lua, mock, MODULES, src=SRC)
folder.Name = "Calligraphe"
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
base = mock.stats["instances"]
print("base", base)
mock.key("W", True); step(70); mock.key("W", False); step(30)
tap("Space"); step(60)
for i in range(6):
    click(); step(36)
step(120)
tap("E"); step(330)
tap("F"); step(180)
tap("G"); step(240)
tap("R"); step(480)
for i in range(5):
    click(); step(40)
step(60)
tap("E"); step(360)
tap("G"); step(260)
tap("F"); step(200)
mock.mouse("MouseButton2", True); mock.wheel(2); mock.mouse("MouseButton2", False)
step(60 * 32)
print("fin", mock.stats["instances"], "pic", mock.stats["peak"])
Util = lua.eval("(function(m) return require(m) end)")(mods["Util"])
print("failures", len(Util.failures), "errors", len(Util.errors))
for k, v in list(Util.failures.items())[:20]: print("FAIL", v)
for k, v in list(Util.errors.items())[:20]: print("UERR", v)
n = report(mock)
sys.exit(1 if (n or len(Util.failures) or len(Util.errors)) else 0)
