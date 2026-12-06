-- AnimData : cadre commun des poses et clips (données pures). Les clips de chaque arme sont dans ClipsEpee / ClipsDague.
-- Torse, cou, jambes : Euler en degrés {rx, ry, rz} (Transform R15). Root ry+ = tourne à gauche, Waist rx- = penche en avant,
-- Hip rx+ = jambe en avant, Knee rx- = genou plié. Les hanches reçoivent ry = -Root ry : les pieds restent orientés
-- vers l'avant quand le bassin pivote (pas de patinage visible des pieds).
-- Mains : RF / LF = {x, y, z, coude} dans le repère de la racine (X droite, Y haut, -Z avant ; épaules à y ≈ 1,5).
-- Lames : RB / LB = {dx, dy, dz, roulis} = où POINTE la lame, dans le même repère ; l'IK place la main, le poignet tourne la lame.
-- Clé : {temps_s, easing, surcharges} ; easing du segment QUI ARRIVE (snap = arrive vite et s'arrête net).
-- Marqueurs : TrailOn/TrailOff (la traînée suit la lame), Hit, Hit2, Hit3... (une touche chacun), ComboWindow, + Blink, Appear, Throw.
-- move : {t0, t1, distance} = poussée de racine faite par le code. hands : { 1 } droite, { -1 } gauche, { 1, -1 } les deux.
local D = {}

local function with(a, b)
  local n = {}
  for k, v in pairs(a) do n[k] = v end
  for k, v in pairs(b) do n[k] = v end
  return n
end
-- rotation du bassin avec contre-rotation des hanches (pieds plantés)
local function hips(rootY, lh, rh)
  return { Root = { 0, rootY, 0 }, LeftHip = { lh[1], -rootY, lh[2] }, RightHip = { rh[1], -rootY, rh[2] } }
end
-- une main sur un cercle autour de la racine : az 0 = devant, +90 = à gauche, -90 = à droite ; r = rayon ; y = hauteur
local function RH(az, r, y, e)
  local a = math.rad(az)
  return { -r * math.sin(a), y, -r * math.cos(a), e or 0 }
end
-- direction de la lame : az 0 = devant, el + = vers le haut ; roulis en degrés (180 = revers)
local function BD(az, el, roll)
  local a, e = math.rad(az), math.rad(el)
  return { -math.sin(a) * math.cos(e), math.sin(e), -math.cos(a) * math.cos(e), roll or 0 }
end
D.helpers = { with = with, hips = hips, RH = RH, BD = BD }

D.GUARDS = {}
-- Duelliste : pied gauche devant, lame haute devant, main libre en arrière pour l'équilibre
D.GUARDS.epee = {
  Root = { 0, -16, 0 }, Waist = { -4, -8, 0 }, Neck = { 2, 20, 0 },
  RF = RH(-35, 1.65, 1.15, 12), RB = BD(-8, 34, 0),
  LF = { -1.8, 1.35, -0.1, 35 },
  LeftHip = { 26, 16, -6 }, LeftKnee = { -30, 0, 0 }, LeftAnkle = { 6, 0, 0 },
  RightHip = { -16, 16, 8 }, RightKnee = { -26, 0, 0 }, RightAnkle = { 34, 0, 0 },
  RootPos = { 0, 0, 0 }, Lift = 0, Snap = 1,
}
-- Lame courte : plus bas, penchée en avant, une dague de chaque côté, pointes vers l'avant
D.GUARDS.dague = {
  Root = { 0, -10, 0 }, Waist = { -14, -4, 0 }, Neck = { 8, 14, 0 },
  RF = { 1.25, 1.1, -1.4, 20 }, RB = BD(-10, 8, 0),
  LF = { -1.2, 1.0, -1.25, 15 }, LB = BD(12, 8, 0),
  LeftHip = { 34, 10, -8 }, LeftKnee = { -46, 0, 0 }, LeftAnkle = { 8, 0, 0 },
  RightHip = { -20, 10, 10 }, RightKnee = { -42, 0, 0 }, RightAnkle = { 38, 0, 0 },
  RootPos = { 0, -0.3, 0 }, Lift = 0, Snap = 1,
}

D.clips = {}

------------------------------------------------------------------ PHRASÉ (rythme des combos)
-- Un combo se lit comme une phrase : des temps courts, une respiration, UN temps fort.
--   pause(clip, t, d) : à l'instant t, le corps tient sa pose d secondes (clés, marqueurs et poussées décalés).
--   tempo(clip, k)    : tout le clip joue k fois plus vite (k > 1 = plus serré).
local function pause(clip, at, d)
  local keys = {}
  for _, k in ipairs(clip.keys) do
    if k[1] > at + 1e-6 then keys[#keys + 1] = { k[1] + d, k[2], k[3] } else keys[#keys + 1] = k end
    if math.abs(k[1] - at) < 1e-6 then keys[#keys + 1] = { at + d, "smooth", {} } end
  end
  clip.keys = keys
  for _, m in ipairs(clip.markers) do if m[1] > at + 1e-6 then m[1] = m[1] + d end end
  for _, mv in ipairs(clip.move or {}) do
    if mv[1] >= at - 1e-6 then mv[1], mv[2] = mv[1] + d, mv[2] + d
    elseif mv[2] > at then mv[2] = mv[2] + d end
  end
  clip.length = clip.length + d
  clip._res = nil
end
local function tempo(clip, k)
  for _, key in ipairs(clip.keys) do key[1] = key[1] / k end
  for _, m in ipairs(clip.markers) do m[1] = m[1] / k end
  for _, mv in ipairs(clip.move or {}) do mv[1], mv[2] = mv[1] / k, mv[2] / k end
  clip.length = clip.length / k
  clip._res = nil
end
D.pause, D.tempo = pause, tempo

require(script.Parent.ClipsEpee)(D)
require(script.Parent.ClipsDague)(D)

return D
