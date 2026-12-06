"""Charge le simulateur Roblox (Lua 5.4 via lupa) et les modules de src/ comme des ModuleScripts."""
import os, sys
from lupa.lua54 import LuaRuntime

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
API_LUA = os.environ.get("API_LUA", "/tmp/claude-0/s/954520527628/scratchpad/tools/api_data.lua")


def new_env():
    lua = LuaRuntime(unpack_returned_tuples=True, register_eval=False)
    api = lua.eval("(function(p) return dofile(p) end)")(API_LUA)
    mock = lua.eval("(function(p, api) return assert(loadfile(p))(api) end)")(os.path.join(HERE, "mock_roblox.lua"), api)
    return lua, mock


def load_modules(lua, mock, names, parent_path="ReplicatedStorage.ComboKit", extra=None, src=None):
    """Crée ReplicatedStorage.ComboKit.<name> (ModuleScript) pour chaque fichier src/<name>.luau"""
    folder = mock.newInstance("Folder", "ComboKit", mock.get("ReplicatedStorage"), None)
    mods = {}
    for n in names:
        code = open(os.path.join(src or os.path.join(ROOT, "src"), n + ".luau"), encoding="utf-8").read()
        mods[n] = mock.newInstance("ModuleScript", n, folder, code)
    return folder, mods


def report(mock, limit=30):
    errs = list(mock.errors.values())
    warns = list(mock.warns.values())
    print(f"erreurs={len(errs)} avertissements={len(warns)}")
    for e in errs[:limit]:
        print("ERREUR:", e[:600])
    seen = set()
    for w in warns:
        if w not in seen and len(seen) < limit:
            seen.add(w)
            print("WARN:", w[:300])
    return len(errs)
