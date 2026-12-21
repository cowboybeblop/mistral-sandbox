-- binaire.luau (Lune) : convertit un .rbxmx (XML, lourd) en .rbxm binaire (environ 20 fois plus léger), même contenu.
--   lune run binaire.luau Armures.rbxmx Armures.rbxm
local fs = require("@lune/fs"); local roblox = require("@lune/roblox"); local process = require("@lune/process")
local m = roblox.deserializeModel(fs.readFile(process.args[1]))
fs.writeFile(process.args[2], roblox.serializeModel(m))
print("ok", process.args[2])
