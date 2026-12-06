"""Joue un scénario dans le simulateur et rend des images aux moments clés (tools/frame.py), caméra de profil."""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "tools")); sys.path.insert(0, HERE)
from luaenv import new_env, load_modules, report
from frame import render, EXTRACT

OUT = sys.argv[1]
WHICH = sys.argv[2].split(",") if len(sys.argv) > 2 else None
os.makedirs(OUT, exist_ok=True)
SRC = os.path.join(HERE, "..", "src")
MODULES = ["Util", "Rig", "AnimData", "ClipsEpee", "ClipsDague", "Anim", "Fx", "Cam", "World", "UI", "Dummy", "Kits", "Lame"]
lua, mock = new_env()
folder, mods = load_modules(lua, mock, MODULES, src=SRC)
folder.Name = "Armes"
scr = mock.newInstance("LocalScript", "Main", mock.get("ReplicatedStorage"), open(os.path.join(SRC, "Main.luau"), encoding="utf-8").read())
mock.runScript(scr)
ext = lua.eval(EXTRACT)
heroPos = lua.eval("function() local m = workspace:FindFirstChild('Heros') return m and m.HumanoidRootPart.Position or Vector3.new() end")

def step(n):
    for _ in range(n): mock.step(1 / 60)
def tap(k): mock.key(k, True); step(1); mock.key(k, False)
def click(): mock.mouse("MouseButton1", True); step(1); mock.mouse("MouseButton1", False)
def shot(name, radius=50):
    if WHICH and not any(name.startswith(w) for w in WHICH): return
    p = heroPos()
    n = render(lua, ext, (p.X, p.Y, p.Z), radius, os.path.join(OUT, name + ".png"), name)
    st = lua.eval("function() local h = _G.Hero return h.state, h.player.name, h.player.t end")()
    print("image", name, n, st)
def place(x=0, z=10, yaw=0):
    lua.execute(f"_G.Hero.pos = Vector3.new({x}, 0, {z}) _G.Hero.yaw = {yaw} _G.Hero.vel = Vector3.new(0,0,0)")
st = lua.eval("function() local h = _G.Hero return h.combo, h.window, h.player.name, h.player.t, h.state end")
def until(clipname, t, maxf=300):
    for i in range(maxf):
        c, w, nm, tt, s = st()
        if nm == clipname and tt >= t: return
        step(1)
def wait_window():
    for i in range(300):
        if st()[1]: return
        step(1)

step(2)
lua.execute("""
local Cam = require(game.ReplicatedStorage.Armes.Cam)
Cam.override = function()
  local h = _G.Hero
  local f = h:forward()
  local mid = h.pos + f * 3.0 + Vector3.new(0, 3.4, 0)
  local side = Vector3.new(-f.Z, 0, f.X)
  local pos = mid + side * 17 - f * 2 + Vector3.new(0, 4.5, 0)
  Cam.ocf = nil
  return CFrame.lookAt(pos, mid), 50
end
""")

def clips(prefix, frames, key_to_open=None):
    pass

def seq(kit_key, tag, base_clips, chain):
    tap(kit_key); step(40)
    place(); step(300)
    shot(tag + "00_garde")
    # combo de base
    for i, (clipname, t, name) in enumerate(base_clips):
        click()
        until(clipname, t); shot(tag + "1" + str(i) + "_" + name)
        step(8)
    step(150)
    for key, frames in chain:
        place(); step(300)
        if key == "Space":
            mock.key("A", True); tap("Space"); mock.key("A", False); wait_window()
        elif key == "E2":
            tap("E"); step(80); tap("Q")
        else:
            tap(key)
        for clipname, t, name, clicks in frames:
            if clicks: click()
            until(clipname, t); shot(tag + name)
        step(60)

seq("One", "e", [("A1", 0.14, "A1_taille"), ("A2", 0.14, "A2_revers"), ("A3", 0.15, "A3_estoc"), ("A4", 0.26, "A4_toupie"), ("A4", 0.356, "A4_contact")],
    [("Q", [("QP", 0.12, "20_passe_trajet", False), ("QP", 0.2, "21_passe_invisible", False), ("QP", 0.44, "22_passe_retour", False), ("R1", 0.12, "23_croix", True), ("R2", 0.12, "24_remontee", True), ("R3", 0.24, "25_fendoir_haut", True), ("R3", 0.32, "26_fendoir_contact", False)]),
     ("E", [("EV", 0.11, "30_eventail_1", False), ("EV", 0.22, "31_eventail_2", False), ("EV", 0.4, "32_eventail_3", False)]),
     ("F", [("EF", 0.1, "40_fente_armee", False), ("EF", 0.18, "41_fente_contact", False)]),
     ("Space", [("EDG", 0.1, "50_pas_de_cote", False), ("EC", 0.12, "51_riposte", True)])])
seq("Two", "d", [("D1", 0.1, "D1_entaille"), ("D2", 0.1, "D2_contre"), ("D3", 0.12, "D3_croix"), ("D4", 0.245, "D4_pirouette_1"), ("D4", 0.395, "D4_pirouette_2")],
    [("E", [("T1", 0.1, "20_lancer_arme", False), ("T1", 0.14, "21_lancer", False)]),
     ("Q", [("QS", 0.12, "30_ombre_trajet", False), ("QS", 0.4, "31_ombre_retour", False), ("G1", 0.08, "32_estoc_d", True), ("G2", 0.08, "33_estoc_g", True), ("G3", 0.22, "34_bond_haut", True), ("G3", 0.3, "35_bond_contact", False)]),
     ("F", [("DF", 0.3, "40_lotus_1", False), ("DF", 0.6, "41_lotus_2", False), ("DF", 0.9, "42_lotus_3", False)]),
     ("Space", [("DDG", 0.1, "50_roulade", False), ("DC", 0.09, "51_contre", True)]),
     ("R", [("UL", 0.5, "60_eclipse_toupie", False), ("UL", 0.93, "61_eclipse_haut", False), ("UL", 1.07, "62_eclipse_yeux", False), ("UL", 1.3, "63_eclipse_atterrit", False), ("UL", 1.58, "64_eclipse_rappel", False), ("UL", 1.75, "65_eclipse_reprise", False)])])
report(mock)
