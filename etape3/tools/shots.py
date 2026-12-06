"""Joue un scénario dans le simulateur et rend des images aux moments clés (tools/frame.py)."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "tools")); sys.path.insert(0, HERE)
from luaenv import new_env, load_modules, report
from frame import render, EXTRACT

OUT = sys.argv[1]
WHICH = sys.argv[2].split(",") if len(sys.argv) > 2 else None
os.makedirs(OUT, exist_ok=True)
SRC = os.path.join(HERE, "..", "src")
MODULES = ["Util", "Rig", "AnimData", "Anim", "Ink", "Cam", "World", "UI", "Dummy", "Calligraphe"]
lua, mock = new_env()
folder, mods = load_modules(lua, mock, MODULES, src=SRC)
folder.Name = "Calligraphe"
scr = mock.newInstance("LocalScript", "Main", mock.get("ReplicatedStorage"), open(os.path.join(SRC, "Main.luau"), encoding="utf-8").read())
mock.runScript(scr)
ext = lua.eval(EXTRACT)
heroPos = lua.eval("function() local m = workspace:FindFirstChild('Calligraphe') return m and m.HumanoidRootPart.Position or Vector3.new() end")

def step(n):
    for _ in range(n): mock.step(1 / 60)
def tap(k): mock.key(k, True); step(1); mock.key(k, False)
def click(): mock.mouse("MouseButton1", True); step(1); mock.mouse("MouseButton1", False)
def shot(name, radius=70):
    if WHICH and not any(name.startswith(w) for w in WHICH): return
    p = heroPos()
    n = render(lua, ext, (p.X, p.Y, p.Z), radius, os.path.join(OUT, name + ".png"), name)
    st = lua.eval("function() local h = _G.Calligraphe return h.state, h.player.name, h.player.t, h.h, h.player.clip ~= nil end")()
    print("image", name, n, "hrp_y=%.2f" % p.Y, st)

step(60); shot("00_depart")
mock.key("W", True); step(40); mock.key("W", False); step(10)
click(); step(17); shot("01_A1")
step(16); click(); step(20); shot("02_A2")
step(18); click(); step(30); shot("03_A3")
step(30); click(); step(20); shot("04_A4")
step(20); click(); step(84); shot("05_A5_impact")
step(90)
tap("E"); step(80); shot("06_alpha_sauts"); step(80); shot("07_alpha_sauts2"); step(110); shot("08_alpha_chute")
step(60)
tap("F"); step(50); shot("09_iai_garde"); step(10); shot("10_iai_trait"); step(50); shot("11_iai_fige"); step(40); shot("12_iai_rengaine")
step(80)
tap("R"); step(50); shot("13_eveil_recueillement"); step(90); shot("14_eveil_peinture"); step(110); shot("15_eveil_embrasement"); step(50); shot("16_eveil_dragon"); step(50); shot("17_eveil_debout")
step(120)
click(); step(17); shot("18_A1_eveil")
step(16); click(); step(50)
click(); step(30); click(); step(20); click(); step(58); shot("19_A5_eveil")
step(100)
tap("G"); step(45); shot("20_enso_saut"); step(30); shot("21_enso_cercle"); step(45); shot("22_enso_impact"); step(40); shot("23_enso_coupes")
report(mock)
