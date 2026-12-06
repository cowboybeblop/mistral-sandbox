-- Script serveur : pas de personnage Roblox par défaut, l'atelier est entièrement piloté par le client.
local Players = game:GetService("Players")
Players.CharacterAutoLoads = false
local function clear(plr)
  if plr.Character then plr.Character:Destroy() end
end
for _, p in ipairs(Players:GetPlayers()) do clear(p) end
Players.PlayerAdded:Connect(function(p)
  p.CharacterAdded:Connect(function(c) task.defer(function() c:Destroy() end) end)
end)
