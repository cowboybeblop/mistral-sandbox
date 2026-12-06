"""Assemble atelier_etape2.rbxlx à partir de src/*.luau.
Arborescence : ReplicatedStorage/ComboKit/<modules>, StarterPlayer/StarterPlayerScripts/Main (LocalScript),
ServerScriptService/Server (Script). Aucun asset externe : tout est procédural."""
import os, sys, itertools
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODULES = ["Util", "Rig", "Seal", "AnimData", "Anim", "Aura", "Fx", "Cam", "World", "UI", "Dummy", "Hero"]
ref = itertools.count()

def src(name):
    s = open(os.path.join(ROOT, "src", name + ".luau"), encoding="utf-8").read()
    assert "]]>" not in s, name
    return s

def item(cls, name, props="", children="", source=None):
    r = f"RBX{next(ref)}"
    p = f'<string name="Name">{escape(name)}</string>' + props
    if source is not None:
        p += f'<ProtectedString name="Source"><![CDATA[{source}]]></ProtectedString>'
    return f'<Item class="{cls}" referent="{r}"><Properties>{p}</Properties>{children}</Item>'

mods = "".join(item("ModuleScript", m, source=src(m)) for m in MODULES)
tree = [
    item("Workspace", "Workspace"),
    item("Lighting", "Lighting", '<token name="Technology">4</token><float name="ClockTime">0</float>'),
    item("ReplicatedStorage", "ReplicatedStorage", children=item("Folder", "ComboKit", children=mods)),
    item("ServerScriptService", "ServerScriptService", children=item("Script", "Server", source=src("Server"))),
    item("StarterPlayer", "StarterPlayer",
         children=item("StarterPlayerScripts", "StarterPlayerScripts", children=item("LocalScript", "Main", source=src("Main")))
         + item("StarterCharacterScripts", "StarterCharacterScripts")),
]
xml = ('<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" '
       'xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">'
       '<Meta name="ExplicitAutoJoints">true</Meta>' + "".join(tree) + "</roblox>")
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "dist", "atelier_etape2.rbxlx")
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, "w", encoding="utf-8").write(xml)
print(out, len(xml) // 1024, "Ko")
