-- Cam : caméra à la troisième personne (orbite, zoom, secousses, coup de FOV, cadrage d'ultime).
local Util = require(script.Parent.Util)

local Cam = {}
Cam.yaw = 0          -- 0 = la caméra est derrière le héros, côté +Z
Cam.pitch = 0.5
Cam.dist = 34
Cam.fov = 70
Cam.ult = 0          -- 0..1 : cadrage d'ultime (rapproché, plus bas)
Cam.ultTarget = 0
local shakeForce, shakeTime, shakeDur = 0, 0, 1
local fovAdd, fovDur, fovT = 0, 1, 0
local focus = Vector3.new(0, 4, 0)
local cam

function Cam.init()
  cam = workspace.CurrentCamera
  cam.CameraType = Enum.CameraType.Scriptable
  cam.FieldOfView = Cam.fov
end

function Cam.rotate(dx, dy)
  Cam.yaw = Cam.yaw - dx * 0.0065
  Cam.pitch = math.clamp(Cam.pitch + dy * 0.0055, -0.1, 1.2)
end
function Cam.zoom(d) Cam.dist = math.clamp(Cam.dist - d * 2.2, 9, 60) end

function Cam.shake(force, dur)
  if force >= shakeForce * math.max(0, 1 - shakeTime / shakeDur) then
    shakeForce = force
    shakeTime = 0
    shakeDur = math.max(dur, 0.05)
  end
end
function Cam.punchFov(delta, dur) fovAdd = delta fovDur = dur fovT = 0 end
function Cam.setUlt(a) Cam.ultTarget = a end

-- direction avant de la caméra projetée au sol
function Cam.forward() return Vector3.new(-math.sin(Cam.yaw), 0, -math.cos(Cam.yaw)) end
function Cam.right() return Vector3.new(math.cos(Cam.yaw), 0, -math.sin(Cam.yaw)) end
function Cam.position() return cam and cam.CFrame.Position or Vector3.new(0, 10, 30) end

function Cam.update(dt, target)
  if not cam then return end
  focus = focus:Lerp(target + Vector3.new(0, 1.2, 0), math.min(1, dt * 9))
  Cam.ult = Cam.ult + (Cam.ultTarget - Cam.ult) * math.min(1, dt * 2.5)
  local u = Util.smooth(Cam.ult)
  local dist = Cam.dist * (1 - 0.38 * u)
  local pitch = Cam.pitch * (1 - 0.7 * u) + 0.02 * u
  local dir = Vector3.new(math.sin(Cam.yaw) * math.cos(pitch), math.sin(pitch), math.cos(Cam.yaw) * math.cos(pitch))
  local pos = focus + dir * dist
  local look = focus + Vector3.new(0, 0.8 * u, 0)
  local cf = CFrame.lookAt(pos, look)
  local fovOver = nil
  if Cam.override then
    local ok, ocf, ofov = pcall(Cam.override, dt)
    if ok and ocf then
      Cam.ocf = Cam.ocf and Cam.ocf:Lerp(ocf, math.min(1, dt * 6)) or ocf
      cf = Cam.ocf
      fovOver = ofov
    else
      Cam.override = nil
    end
  else
    Cam.ocf = nil
  end
  if shakeTime < shakeDur then
    shakeTime = shakeTime + dt
    local k = shakeForce * math.max(0, 1 - shakeTime / shakeDur)
    cf = cf * CFrame.new(Util.rand(-1, 1) * k * 0.45, Util.rand(-1, 1) * k * 0.45, 0) * CFrame.Angles(0, 0, Util.rand(-1, 1) * k * 0.012)
  end
  cam.CFrame = cf
  fovT = fovT + dt
  local f = 0
  if fovT < fovDur then f = fovAdd * (1 - Util.outCubic(fovT / fovDur)) end
  cam.FieldOfView = (fovOver or Cam.fov) + f + 6 * u
end

return Cam
