-- AnimData : poses et clips du Calligraphe (données pures).
-- Torse, cou, jambes : Euler en degrés {rx, ry, rz} (Transform R15). Root ry+ = tourne à gauche, Waist rx- = penche en avant.
-- Bras (repère du haut du torse) : RA = {az, el bras, az, el avant-bras, az, el LAME}, LA = {az, el, az, el, prise}
--   az 0 = devant, +90 = gauche, -90 = droite, ±180 = derrière ; el +90 = haut ; el > 90 passe par-dessus la tête.
--   Direction de la lame dans le monde ≈ Root ry + Waist ry + az de la lame : c'est ce qui dessine l'arc.
-- Clé : {temps_s, easing, surcharges} ; easing du segment QUI ARRIVE (snap = arrive vite et s'arrête net).
-- Marqueurs : TrailOn/TrailOff (le pinceau suit la lame), Hit, ComboWindow, + commandes (Dash, Jump, Dive, Land, Burst, Sheathe).
-- move : {t0, t1, distance} = poussée de racine faite par le code.
local D = {}

D.GUARD = {
  Root = { 0, 0, 0 },
  Waist = { -14, -28, 0 }, Neck = { 6, 26, 0 },
  RA = { -110, -62, -125, -40, -132, -10 },
  LA = { 30, -40, 46, -10, 0 },
  LeftHip = { 38, 0, -10 }, LeftKnee = { -52, 0, 0 }, LeftAnkle = { 14, 0, 0 },
  RightHip = { -4, 0, 12 }, RightKnee = { -42, 0, 0 }, RightAnkle = { 40, 0, 0 },
  Lift = 0, Snap = 1,
}

-- garde complète avec quelques surcharges (pour finir un clip sans « dérouler » un tour de racine)
local function G(over)
  local n = {}
  for k, v in pairs(D.GUARD) do n[k] = v end
  for k, v in pairs(over) do n[k] = v end
  return n
end

local CROUCH = { LeftHip = { 64, 0, -12 }, LeftKnee = { -96, 0, 0 }, LeftAnkle = { 30, 0, 0 }, RightHip = { 40, 0, 14 }, RightKnee = { -100, 0, 0 }, RightAnkle = { 56, 0, 0 } }
local TUCK = { LeftHip = { 70, 0, -10 }, LeftKnee = { -110, 0, 0 }, LeftAnkle = { 20, 0, 0 }, RightHip = { 50, 0, 10 }, RightKnee = { -105, 0, 0 }, RightAnkle = { 20, 0, 0 } }
local function with(a, b)
  local n = {}
  for k, v in pairs(a) do n[k] = v end
  for k, v in pairs(b) do n[k] = v end
  return n
end

D.clips = {}

-- 1. FAUCHÉE : grand arc horizontal droite -> gauche (≈ 275° de lame), pas en avant.
D.clips.A1 = {
  length = 0.95,
  markers = { { 0.17, "TrailOn" }, { 0.27, "Hit" }, { 0.40, "TrailOff" }, { 0.55, "ComboWindow" } },
  move = { { 0.12, 0.30, 3.5 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.16, "smooth", with(CROUCH, { Root = { 0, -20, 0 }, Waist = { -12, -55, 0 }, Neck = { 4, 50, 0 }, RA = { -75, 15, -85, 20, -95, 28 }, LA = { 60, -10, 80, 10, 0 } }) },
    { 0.27, "snap", { Root = { 0, 10, 0 }, Waist = { -16, 10, 0 }, Neck = { 0, -6, 0 }, RA = { -35, -4, -25, 0, -20, 2 }, LA = { 0, -40, -20, -30, 0 },
      LeftHip = { 56, 0, -10 }, LeftKnee = { -70, 0, 0 }, RightHip = { -20, 0, 12 }, RightKnee = { -30, 0, 0 } } },
    { 0.36, "flat", { Root = { 0, 30, 0 }, Waist = { -16, 40, 0 }, Neck = { 0, -30, 0 }, RA = { 20, -18, 30, -20, 40, -22 }, LA = { -40, -40, -60, -30, 0 } } },
    { 0.48, "out", { Waist = { -18, 48, 4 }, RA = { 30, -30, 40, -30, 47, -30 } } },
    { 0.95, "smooth", "GUARD" },
  },
}

-- 2. REVERS ASCENDANT : diagonale gauche-bas -> droite-haut, petit bond.
D.clips.A2 = {
  length = 1.0,
  markers = { { 0.16, "TrailOn" }, { 0.26, "Hit" }, { 0.40, "TrailOff" }, { 0.58, "ComboWindow" } },
  move = { { 0.12, 0.30, 3.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.15, "smooth", with(CROUCH, { Root = { 0, 25, 0 }, Waist = { -24, 40, 0 }, Neck = { 0, -40, 0 }, RA = { 50, -35, 65, -30, 80, -18 }, LA = { -40, -30, -60, -10, 0 } }) },
    { 0.26, "snap", { Root = { 0, -5, 0 }, Waist = { -6, -10, -8 }, Neck = { 10, 10, 0 }, RA = { -20, 30, -25, 40, -30, 45 }, LA = { 60, -20, 80, 0, 0 },
      LeftHip = { 30, 0, -10 }, LeftKnee = { -40, 0, 0 }, RightHip = { 0, 0, 12 }, RightKnee = { -30, 0, 0 }, Lift = 0.8, Snap = 0.7 } },
    { 0.36, "flat", { Root = { 0, -30, 0 }, Waist = { 4, -40, -10 }, Neck = { 16, 30, 0 }, RA = { -70, 60, -80, 70, -95, 75 }, Lift = 1.3, Snap = 0.5 } },
    { 0.52, "out", { RA = { -80, 55, -95, 60, -110, 55 }, Lift = 0.6, Snap = 0.8 } },
    { 1.0, "smooth", "GUARD" },
  },
}

-- 3. TOURBILLON CÉLESTE : saut, deux tours complets lame tendue (spirale), trois touches.
D.clips.A3 = {
  length = 1.3,
  markers = { { 0.30, "TrailOn" }, { 0.40, "Hit" }, { 0.56, "Hit" }, { 0.72, "Hit" }, { 0.88, "TrailOff" }, { 0.98, "Land" }, { 1.05, "ComboWindow" } },
  move = { { 0.30, 0.90, 5.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.18, "smooth", with(CROUCH, { Root = { 0, 30, 0 }, Waist = { -20, 30, 0 }, Neck = { 0, -30, 0 }, RA = { -90, -20, -90, -15, -90, -12 }, LA = { 90, -20, 90, -10, 0 } }) },
    { 0.32, "launch", with(TUCK, { Root = { 0, -200, 0 }, Waist = { -6, 0, 0 }, Neck = { 0, 0, 0 }, RA = { -90, -8, -90, -8, -90, -5 }, LA = { 90, -5, 90, 0, 0 }, Lift = 3, Snap = 0 }) },
    { 0.62, "flat", { Root = { 0, -470, 0 }, RA = { -90, -6, -90, -6, -90, -2 }, Lift = 5.5 } },
    { 0.86, "flat", { Root = { 0, -720, 0 }, RA = { -90, -14, -90, -14, -90, -28 }, Lift = 4.0 } },
    { 0.98, "snap", with(CROUCH, { Root = { 0, -720, 0 }, Waist = { -26, 0, 0 }, RA = { -100, -30, -110, -25, -120, -20 }, Lift = 0, Snap = 1 }) },
    { 1.30, "smooth", G({ Root = { 0, -720, 0 } }) },
  },
}

-- 4. PERCÉE DU DRAGON : armement bas et tourné, fente de 9 studs, estoc tendu.
D.clips.A4 = {
  length = 1.05,
  markers = { { 0.25, "TrailOn" }, { 0.30, "Hit" }, { 0.37, "TrailOff" }, { 0.62, "ComboWindow" } },
  move = { { 0.23, 0.32, 9.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.22, "smooth", with(CROUCH, { Root = { 0, -30, 0 }, Waist = { -20, -30, 0 }, Neck = { 4, 50, 0 }, RA = { -150, -30, -20, 10, 60, 5 }, LA = { 50, 0, 40, 10, 0 } }) },
    { 0.30, "snap", { Root = { 0, 0, 0 }, Waist = { -24, 0, 0 }, Neck = { 10, 0, 0 }, RA = { 0, 6, 0, 6, 0, 5 }, LA = { 150, -10, 170, -10, 0 },
      LeftHip = { 80, 0, -10 }, LeftKnee = { -85, 0, 0 }, LeftAnkle = { 10, 0, 0 }, RightHip = { -50, 0, 10 }, RightKnee = { -10, 0, 0 }, RightAnkle = { 50, 0, 0 } } },
    { 0.45, "hold", {} },
    { 0.62, "smooth", { RA = { -20, -20, -10, -20, 0, -25 }, Waist = { -20, -10, 0 } } },
    { 1.05, "smooth", "GUARD" },
  },
}

-- 5. CHUTE CÉLESTE : accroupi, saut de 9 studs, salto avant lame au-dessus de la tête, écrasement à deux mains.
D.clips.A5 = {
  length = 1.9,
  markers = { { 0.47, "TrailOn" }, { 0.92, "Hit" }, { 0.96, "TrailOff" }, { 0.92, "Land" }, { 1.30, "ComboWindow" } },
  move = { { 0.30, 0.90, 7.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.25, "smooth", with(CROUCH, { Waist = { -30, 0, 0 }, Neck = { 20, 0, 0 }, RA = { -30, -40, -20, -30, -10, -28 }, LA = { 30, -50, 20, -50, 1 } }) },
    { 0.45, "launch", with(TUCK, { Waist = { 12, 0, 0 }, Neck = { 20, 0, 0 }, RA = { 0, 75, 0, 85, 0, 140 }, LA = { 30, 60, 20, 70, 1 }, Lift = 6, Snap = 0 }) },
    { 0.65, "flat", { Root = { -200, 0, 0 }, Lift = 9 } },
    { 0.80, "flat", { Root = { -360, 0, 0 }, Waist = { 16, 0, 0 }, Lift = 7.5 } },
    { 0.92, "snap", with(CROUCH, { Root = { -360, 0, 0 }, Waist = { -45, 0, 0 }, Neck = { 10, 0, 0 }, RA = { 0, 10, 0, -5, 0, -16 }, LA = { 20, 0, 10, -10, 1 },
      LeftHip = { 84, 0, -12 }, LeftKnee = { -118, 0, 0 }, RightHip = { 30, 0, 14 }, RightKnee = { -120, 0, 0 }, Lift = 0, Snap = 1 }) },
    { 1.15, "hold", {} },
    { 1.90, "smooth", G({ Root = { -360, 0, 0 } }) },
  },
}

-- ÉCLAIRS (Frappe Alpha) : coupes très brèves jouées après chaque téléportation.
D.clips.Eclair1 = {
  length = 0.40,
  markers = { { 0.01, "TrailOn" }, { 0.08, "Hit" }, { 0.17, "TrailOff" } },
  move = {},
  keys = {
    { 0.00, "hold", with(CROUCH, { Waist = { -14, -50, 0 }, Neck = { 0, 40, 0 }, RA = { -80, -5, -90, 0, -100, 5 }, LA = { 60, -10, 80, 0, 0 } }) },
    { 0.08, "snap", { Waist = { -14, 10, 0 }, Neck = { 0, -6, 0 }, RA = { -10, -8, 0, -4, 0, -2 } } },
    { 0.20, "flat", { Waist = { -16, 40, 0 }, RA = { 30, -10, 40, -8, 50, -6 }, LA = { -40, -40, -60, -30, 0 } } },
    { 0.40, "smooth", { Waist = { -16, 30, 0 }, RA = { 20, -30, 30, -26, 40, -20 } } },
  },
}
D.clips.Eclair2 = {
  length = 0.40,
  markers = { { 0.01, "TrailOn" }, { 0.08, "Hit" }, { 0.18, "TrailOff" } },
  move = {},
  keys = {
    { 0.00, "hold", with(CROUCH, { Waist = { -20, 40, 0 }, Neck = { 0, -40, 0 }, RA = { 50, -45, 65, -50, 80, -40 }, LA = { -40, -30, -60, -10, 0 } }) },
    { 0.08, "snap", { Waist = { -6, -10, 0 }, RA = { -20, 25, -25, 35, -30, 40 }, LA = { 60, -20, 80, 0, 0 } } },
    { 0.20, "flat", { Waist = { 0, -40, 0 }, RA = { -70, 55, -80, 65, -95, 70 } } },
    { 0.40, "smooth", { RA = { -80, 40, -90, 45, -100, 40 } } },
  },
}
D.clips.Eclair3 = {
  length = 0.42,
  markers = { { 0.01, "TrailOn" }, { 0.10, "Hit" }, { 0.18, "TrailOff" } },
  move = {},
  keys = {
    { 0.00, "hold", with(TUCK, { Waist = { 10, 0, 0 }, RA = { 0, 75, 0, 85, 0, 140 }, LA = { 30, 60, 20, 70, 1 }, Snap = 0 }) },
    { 0.10, "snap", with(CROUCH, { Waist = { -40, 0, 0 }, RA = { 0, 10, 0, -10, 0, -40 }, LA = { 20, 0, 10, -10, 1 }, Snap = 1 }) },
    { 0.42, "smooth", { Waist = { -30, 0, 0 }, RA = { 0, 0, 0, -20, 0, -50 } } },
  },
}
-- plongée finale : lame pointe en bas, à deux mains
D.clips.Plongee = {
  length = 1.1,
  markers = { { 0.25, "Hit" } },
  move = {},
  keys = {
    { 0.00, "hold", with(TUCK, { Waist = { -10, 0, 0 }, Neck = { -10, 0, 0 }, RA = { 0, 40, 0, 30, 0, -80 }, LA = { 20, 40, 10, 30, 1 }, Snap = 0 }) },
    { 0.25, "snap", with(CROUCH, { Waist = { -38, 0, 0 }, Neck = { 10, 0, 0 }, RA = { 0, -20, 0, -40, 0, -88 }, LA = { 20, -20, 10, -40, 1 }, Snap = 1,
      LeftHip = { 84, 0, -12 }, LeftKnee = { -118, 0, 0 }, RightHip = { 30, 0, 14 }, RightKnee = { -120, 0, 0 } }) },
    { 0.60, "hold", {} },
    { 1.10, "smooth", "GUARD" },
  },
}

-- TRAIT UNIQUE (iaido) : garde de dégainage, fente de 30 studs en 0,12 s, pose figée, rengainage = tout explose.
D.clips.Iai = {
  length = 1.95,
  markers = { { 0.58, "TrailOn" }, { 0.60, "Dash" }, { 0.72, "TrailOff" }, { 1.45, "Sheathe" } },
  move = { { 0.60, 0.72, 30.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.35, "smooth", with(CROUCH, { Waist = { -30, -50, 0 }, Neck = { 4, 50, 0 }, RA = { -150, -60, -170, -30, -170, -8 }, LA = { 40, -30, 30, -20, 0 },
      LeftHip = { 74, 0, -12 }, LeftKnee = { -112, 0, 0 } }) },
    { 0.58, "hold", {} },
    { 0.66, "snap", { Root = { 0, 20, 0 }, Waist = { -24, 55, 0 }, Neck = { 0, -40, 0 }, RA = { 60, -15, 80, -10, 110, -8 }, LA = { -60, -40, -80, -20, 0 },
      LeftHip = { 70, 0, -10 }, LeftKnee = { -100, 0, 0 }, LeftAnkle = { 20, 0, 0 }, RightHip = { -40, 0, 12 }, RightKnee = { -20, 0, 0 }, RightAnkle = { 50, 0, 0 } } },
    { 1.30, "hold", {} },
    { 1.48, "snap", { Root = { 0, 0, 0 }, Waist = { -14, -20, 0 }, Neck = { 6, 20, 0 }, RA = { -120, -50, -140, -20, -130, -5 }, LA = { 30, -40, 46, -10, 0 } } },
    { 1.95, "smooth", "GUARD" },
  },
}

-- ÉVEIL, phase 1 : un genou à terre, lame plantée devant, mains sur la poignée (tenue jusqu'à l'arrêt).
D.clips.Kneel = {
  length = 0.6, hold = true,
  markers = {},
  move = {},
  keys = {
    { 0.00, "hold", {} },
    { 0.60, "smooth", { Root = { 0, 0, 0 }, Waist = { -10, 0, 0 }, Neck = { -24, 0, 0 }, RA = { 20, -20, 10, -10, 0, -35 }, LA = { 20, -20, 10, -10, 1 },
      LeftHip = { 84, 0, -8 }, LeftKnee = { -92, 0, 0 }, LeftAnkle = { 8, 0, 0 }, RightHip = { -6, 0, 6 }, RightKnee = { -100, 0, 0 }, RightAnkle = { -10, 0, 0 } } },
  },
}
-- ÉVEIL, phase 3 : se relève d'un coup, lame dressée vers le ciel à deux mains.
D.clips.Ascend = {
  length = 1.8,
  markers = { { 0.30, "Burst" } },
  move = {},
  keys = {
    { 0.00, "hold", { Waist = { -10, 0, 0 }, Neck = { -24, 0, 0 }, RA = { 20, -20, 10, -10, 0, -35 }, LA = { 20, -20, 10, -10, 1 },
      LeftHip = { 84, 0, -8 }, LeftKnee = { -92, 0, 0 }, LeftAnkle = { 8, 0, 0 }, RightHip = { -6, 0, 6 }, RightKnee = { -100, 0, 0 }, RightAnkle = { -10, 0, 0 } } },
    { 0.30, "snap", { Waist = { 12, 0, 0 }, Neck = { 26, 0, 0 }, RA = { 0, 85, 5, 88, 0, 92 }, LA = { 20, 80, 10, 85, 1 },
      LeftHip = { 6, 0, -14 }, LeftKnee = { -14, 0, 0 }, LeftAnkle = { 8, 0, 0 }, RightHip = { 4, 0, 14 }, RightKnee = { -14, 0, 0 }, RightAnkle = { 8, 0, 0 }, Lift = 1.2, Snap = 0.4 } },
    { 1.10, "hold", {} },
    { 1.80, "smooth", "GUARD" },
  },
}

-- ENSŌ (ultime) : bond, un tour et demi lame tendue pour peindre le cercle dans le ciel, plongée au centre.
D.clips.Enso = {
  length = 2.7,
  markers = { { 0.42, "Jump" }, { 0.62, "TrailOn" }, { 1.32, "TrailOff" }, { 1.45, "Dive" }, { 1.75, "Hit" } },
  move = {},
  keys = {
    { 0.00, "hold", {} },
    { 0.25, "smooth", with(CROUCH, { Waist = { -30, 0, 0 }, RA = { -30, -40, -20, -30, -10, -28 }, LA = { 30, -50, 20, -50, 1 } }) },
    { 0.45, "launch", with(TUCK, { Waist = { 10, 0, 0 }, RA = { 0, 75, 0, 85, 0, 140 }, LA = { 30, 60, 20, 70, 1 }, Snap = 0 }) },
    { 0.60, "smooth", { Waist = { -6, 0, 0 }, RA = { -90, -15, -90, -15, -90, -25 }, LA = { 90, -10, 90, 0, 0 } } },
    { 1.30, "flat", { Root = { 0, -400, 0 } } },
    { 1.50, "smooth", with(TUCK, { Root = { 0, -360, 0 }, Waist = { -10, 0, 0 }, RA = { 0, 40, 0, 30, 0, -80 }, LA = { 20, 40, 10, 30, 1 } }) },
    { 1.75, "snap", with(CROUCH, { Root = { 0, -360, 0 }, Waist = { -38, 0, 0 }, RA = { 0, -20, 0, -40, 0, -88 }, LA = { 20, -20, 10, -40, 1 }, Snap = 1,
      LeftHip = { 84, 0, -12 }, LeftKnee = { -118, 0, 0 }, RightHip = { 30, 0, 14 }, RightKnee = { -120, 0, 0 } }) },
    { 2.10, "hold", {} },
    { 2.70, "smooth", G({ Root = { 0, -360, 0 } }) },
  },
}

return D
