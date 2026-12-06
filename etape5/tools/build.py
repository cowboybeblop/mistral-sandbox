"""Assemble dist/etape5_armes.rbxlx depuis etape5/src : ReplicatedStorage/Cogneur/<modules + LISEZ_MOI>,
StarterPlayer/StarterPlayerScripts/Main (LocalScript), ServerScriptService/Server. Tout est procédural, aucun asset."""
import os, sys, itertools
from xml.sax.saxutils import escape
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "src")
ROOT = os.path.join(HERE, "..", "..")
MODULES = ["Util", "Rig", "AnimData", "ClipsEpee", "ClipsDague", "Anim", "Fx", "Cam", "World", "UI", "Dummy", "Kits", "Lame"]
ref = itertools.count()
def src(n):
    s = open(os.path.join(SRC, n + ".luau"), encoding="utf-8").read()
    assert "]]>" not in s, n
    return s
def item(cls, name, props="", children="", source=None):
    p = f'<string name="Name">{escape(name)}</string>' + props
    if source is not None:
        p += f'<ProtectedString name="Source"><![CDATA[{source}]]></ProtectedString>'
    return f'<Item class="{cls}" referent="RBX{next(ref)}"><Properties>{p}</Properties>{children}</Item>'
readme = "--[[\n" + open(os.path.join(HERE, "..", "LISEZ_MOI.txt"), encoding="utf-8").read() + "\n]]\nreturn nil\n"
mods = "".join(item("ModuleScript", m, source=src(m)) for m in MODULES) + item("ModuleScript", "LISEZ_MOI", source=readme)
tree = [
    item("Workspace", "Workspace"),
    item("Lighting", "Lighting", '<token name="Technology">4</token><float name="ClockTime">10.8</float>'),
    item("ReplicatedStorage", "ReplicatedStorage", children=item("Folder", "Armes", children=mods)),
    item("ServerScriptService", "ServerScriptService", children=item("Script", "Server", source=src("Server"))),
    item("StarterPlayer", "StarterPlayer", children=item("StarterPlayerScripts", "StarterPlayerScripts", children=item("LocalScript", "Main", source=src("Main"))) + item("StarterCharacterScripts", "StarterCharacterScripts")),
]
xml = ('<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" '
       'xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4"><Meta name="ExplicitAutoJoints">true</Meta>' + "".join(tree) + "</roblox>")
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "dist", "etape5_armes.rbxlx")
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, "w", encoding="utf-8").write(xml)
print(out, len(xml) // 1024, "Ko")
