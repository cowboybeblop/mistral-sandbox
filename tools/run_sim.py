"""Joue l'atelier complet dans le simulateur : charge tous les modules + Main, envoie des entrées, vérifie 0 erreur."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from luaenv import *

MODULES = ["Util", "Rig", "Seal", "AnimData", "Anim", "Aura", "Fx", "Cam", "World", "UI", "Dummy", "Hero"]
lua, mock = new_env()
folder, mods = load_modules(lua, mock, MODULES)
main_src = open(os.path.join(ROOT, "src", "Main.luau"), encoding="utf-8").read()
sps = mock.get("StarterPlayer")
scr = mock.newInstance("LocalScript", "Main", mock.get("ReplicatedStorage"), main_src)
mock.runScript(scr)

def step(n, dt=1/60):
    for _ in range(n):
        mock.step(dt)

def tap(k, hold=1):
    mock.key(k, True); step(hold); mock.key(k, False)

def click():
    mock.mouse("MouseButton1", True); step(1); mock.mouse("MouseButton1", False)

step(60)
print("après démarrage : instances", mock.stats["instances"])
# déplacement
mock.key("W", True); step(60); mock.key("W", False); step(20)
mock.key("D", True); step(30); mock.key("D", False)
tap("Space"); step(50)
# 6 auras
for k in ["One", "Two", "Three", "Four", "Five", "Six"]:
    tap(k); step(40)
# combo complet (clics cadencés) + clic tampon
for i in range(7):
    click(); step(28)
step(90)
# dash, rafale, éveil, ultime
tap("E"); step(80)
tap("F"); step(160)
tap("R"); step(160)
tap("G"); step(480)
# intensité, caméra, zoom
tap("LeftBracket"); tap("RightBracket"); tap("RightBracket")
mock.mouse("MouseButton2", True); mock.wheel(2); mock.wheel(-3); mock.mouse("MouseButton2", False)
step(60)
# chaque aura en combat (couleurs/flavors)
for k in ["Two", "Four", "Six"]:
    tap(k); step(20)
    for i in range(5):
        click(); step(30)
    step(40)
step(240)
print("fin : instances", mock.stats["instances"], "pic", mock.stats["peak"])
Util = lua.eval("(function(m) return require(m) end)")(mods["Util"])
print("failures", len(Util.failures), "errors", len(Util.errors))
for k, v in Util.failures.items(): print("FAIL", v)
for k, v in Util.errors.items(): print("UERR", v)
n = report(mock)
sys.exit(1 if (n or len(Util.failures) or len(Util.errors)) else 0)
