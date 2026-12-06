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
MODULES = ["Util", "Rig", "AnimData", "Anim", "Fx", "Cam", "World", "UI", "Dummy", "Cogneur"]
lua, mock = new_env()
folder, mods = load_modules(lua, mock, MODULES, src=SRC)
folder.Name = "Cogneur"
scr = mock.newInstance("LocalScript", "Main", mock.get("ReplicatedStorage"), open(os.path.join(SRC, "Main.luau"), encoding="utf-8").read())
mock.runScript(scr)
ext = lua.eval(EXTRACT)
heroPos = lua.eval("function() local m = workspace:FindFirstChild('Cogneur') return m and m.HumanoidRootPart.Position or Vector3.new() end")

def step(n):
    for _ in range(n): mock.step(1 / 60)
def tap(k): mock.key(k, True); step(1); mock.key(k, False)
def click(): mock.mouse("MouseButton1", True); step(1); mock.mouse("MouseButton1", False)
def shot(name, radius=50):
    if WHICH and not any(name.startswith(w) for w in WHICH): return
    p = heroPos()
    n = render(lua, ext, (p.X, p.Y, p.Z), radius, os.path.join(OUT, name + ".png"), name)
    st = lua.eval("function() local h = _G.Cogneur return h.state, h.player.name, h.player.t, h.h, h.player.clip ~= nil end")()
    print("image", name, n, "hrp_y=%.2f" % p.Y, st)

CAM = lua.eval("function(y, d, p) local Cam = require(game.ReplicatedStorage.Cogneur.Cam) Cam.yaw = y Cam.dist = d Cam.pitch = p end")
step(2)
mock.key("W", True); step(30); mock.key("W", False); step(30)
lua.execute("""
local Cam = require(game.ReplicatedStorage.Cogneur.Cam)
Cam.override = function()
  local h = _G.Cogneur
  local f = h:forward()
  local mid = h.pos + f * 2.2 + Vector3.new(0, 3.6, 0)
  local side = Vector3.new(-f.Z, 0, f.X)
  local pos = mid + side * 15 - f * 6 + Vector3.new(0, 4.5, 0)
  return CFrame.lookAt(pos, mid), 50
end
""")
step(30); shot("00_depart")
click(); step(8); shot("01_J1_contact")
step(12); click(); step(11); shot("02_J2_contact")
step(14); click(); step(9); shot("03_J3_crochet"); step(5); shot("03b_J3_contact")
step(16); click(); step(16); shot("04_J4_uppercut"); step(8); shot("04b_J4_apres")
step(120)
mock.key("E", True); step(40); shot("05_charge"); step(30); shot("05b_charge_pleine"); mock.key("E", False); step(8); shot("06_charge_contact"); step(8); shot("06b_charge_apres")
step(200)
lua.execute("_G.Cogneur.pos = Vector3.new(0, 0, -8) _G.Cogneur.yaw = 0")
step(30)
tap("F"); step(14); shot("07_fracas_ouvert"); step(5); shot("07b_fracas"); step(3); shot("08_fracas_contact")
step(60)
mock.key("D", True); tap("Space"); step(8); shot("09_esquive"); mock.key("D", False)
step(200)
lua.execute("_G.Cogneur.pos = Vector3.new(0, 0, 10) _G.Cogneur.yaw = 0")
step(200)
st = lua.eval("function() local h = _G.Cogneur return h.combo, h:canRelance(), h.player.name, h.player.t end")
for i in range(4):
    click(); step(16)
for i in range(120):
    if st()[1]: break
    step(1)
tap("Q"); step(9); shot("10_relance")
def until(clipname, t):
    for i in range(200):
        c, ok, nm, tt = st()
        if nm == clipname and tt >= t: return
        step(1)
click()
until("K1", 0.26); shot("11_K1_grand_crochet")
click(); until("K2", 0.22); shot("12_K2_revers")
click(); until("K3", 0.13); shot("13_K3_direct_court")
click(); until("K4", 0.16); shot("14_K4_rafale")
click(); until("K5", 0.22); shot("15_K5_armee"); until("K5", 0.38); shot("16_K5_contact"); until("K5", 0.46); shot("17_K5_sol")
step(40); shot("18_a_terre"); step(70); shot("19_releve")
def route_shots(key, prefix, frames):
    lua.execute("_G.Cogneur.pos = Vector3.new(0, 0, 10) _G.Cogneur.yaw = 0")
    step(300)
    for i in range(4):
        click(); step(16)
    for i in range(120):
        if lua.eval("function() return _G.Cogneur:canRoute() end")(): break
        step(1)
    tap(key)
    for clipname, t, name in frames:
        if clipname not in ("ChargeRelease", "Clap", "S0") and not (clipname == "L3" and name.startswith("3b")): click()
        until(clipname, t); shot(prefix + name)
route_shots("E", "2", [("ChargeRelease", 0.11, "0_eclat_express"), ("E1", 0.16, "1_coude"), ("E2", 0.21, "2_genou"), ("E3", 0.26, "3_belier")])
step(30); shot("23b_belier_recul")
route_shots("F", "3", [("Clap", 0.34, "0_etau_fracas"), ("F1", 0.16, "1_foie"), ("F2", 0.15, "2_uppercut_court"), ("F3", 0.31, "3_coup_de_tete")])
route_shots("Space", "4", [("S0", 0.23, "0_low_kick"), ("L1", 0.21, "1_marteau"), ("L2", 0.17, "2_crochet_remontant"), ("L3", 0.27, "3a_retourne_tour"), ("L3", 0.34, "3b_retourne_contact")])
step(30); shot("43c_retourne_recul")
report(mock)
