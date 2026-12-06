-- AnimData : poses et clips du Cogneur (données pures).
-- Torse, cou, jambes : Euler en degrés {rx, ry, rz} (Transform R15). Root ry+ = tourne à gauche, Waist rx- = penche en avant,
-- Hip rx+ = jambe en avant, Knee rx- = genou plié. Les hanches reçoivent ry = -Root ry : les pieds restent orientés
-- vers l'avant quand le bassin pivote (pas de patinage visible des pieds).
-- Poings : RF / LF = {x, y, z, coude} dans le repère de la racine (X droite, Y haut, -Z avant ; épaules à y ≈ 1,5,
-- menton à y ≈ 1,8). Le poing va où on le dit, l'IK s'occupe du bras. Un direct = un poing qui part en ligne droite.
-- Clé : {temps_s, easing, surcharges} ; easing du segment QUI ARRIVE (snap = arrive vite et s'arrête net).
-- Marqueurs : TrailOn/TrailOff (la traînée suit les jointures), Hit, ComboWindow, + Pull, Land.
-- move : {t0, t1, distance} = poussée de racine faite par le code. fist : 1 droit, -1 gauche, 0 les deux.
local D = {}

D.GUARD = {
  Root = { 0, -18, 0 },
  Waist = { -6, -6, 0 }, Neck = { 2, 22, 0 },
  RF = { 0.8, 1.72, -1.0, 25 },
  LF = { -0.45, 1.85, -1.55, 15 },
  LeftHip = { 26, 18, -6 }, LeftKnee = { -30, 0, 0 }, LeftAnkle = { 6, 0, 0 },
  RightHip = { -16, 18, 8 }, RightKnee = { -26, 0, 0 }, RightAnkle = { 34, 0, 0 },
  RootPos = { 0, 0, 0 }, Lift = 0, Snap = 1,
}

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

D.clips = {}

-- 1. JAB GAUCHE : court, sec, le poing avant part droit devant ; l'épaule gauche avance, le menton reste caché.
D.clips.J1 = {
  length = 0.4, fist = -1,
  markers = { { 0.06, "TrailOn" }, { 0.11, "Hit" }, { 0.15, "TrailOff" }, { 0.16, "ComboWindow" } },
  move = { { 0.03, 0.13, 1.1 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.05, "smooth", with(hips(-14, { 26, -6 }, { -16, 8 }), { LF = { -0.62, 1.8, -1.2, 10 }, Waist = { -4, -2, 0 } }) },
    { 0.11, "snap", with(hips(-30, { 34, -6 }, { -22, 8 }), { LF = { -0.3, 1.9, -3.5, 5 }, RF = { 0.75, 1.8, -0.95, 25 }, Waist = { -10, -16, 0 }, Neck = { 0, 40, 0 },
      LeftKnee = { -36, 0, 0 }, RightKnee = { -20, 0, 0 }, RightAnkle = { 40, 0, 0 }, RootPos = { 0, -0.1, -0.2 } }) },
    { 0.17, "out", { LF = { -0.34, 1.88, -3.25, 5 } } },
    { 0.40, "smooth", "GUARD" },
  },
}

-- 2. DIRECT DROIT : la hanche arrière tourne, le talon droit se lève, le poing arrière traverse toute la garde.
D.clips.J2 = {
  length = 0.5, fist = 1,
  markers = { { 0.08, "TrailOn" }, { 0.15, "Hit" }, { 0.19, "TrailOff" }, { 0.2, "ComboWindow" } },
  move = { { 0.05, 0.17, 1.6 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.07, "smooth", with(hips(-26, { 28, -6 }, { -14, 8 }), { RF = { 1.0, 1.65, -0.6, 30 }, LF = { -0.6, 1.9, -1.3, 15 }, Waist = { -6, -14, 0 }, Neck = { 2, 36, 0 },
      RightKnee = { -34, 0, 0 }, RootPos = { 0, -0.15, 0 } }) },
    { 0.15, "snap", with(hips(22, { 40, -6 }, { -30, 6 }), { RF = { 0.12, 1.85, -3.6, 0 }, LF = { -0.75, 1.85, -0.95, 20 }, Waist = { -14, 22, 0 }, Neck = { 2, -38, 0 },
      LeftKnee = { -44, 0, 0 }, LeftAnkle = { 10, 0, 0 }, RightKnee = { -12, 0, 0 }, RightAnkle = { 50, 0, 0 }, RootPos = { 0, -0.25, -0.3 } }) },
    { 0.22, "out", { RF = { 0.14, 1.83, -3.35, 0 } } },
    { 0.50, "smooth", "GUARD" },
  },
}

-- 3. CROCHET PLONGEANT : grande fente basse, le poing gauche arrive de côté en arc (coude à l'horizontale).
D.clips.J3 = {
  length = 0.62, fist = -1,
  markers = { { 0.11, "TrailOn" }, { 0.2, "Hit" }, { 0.27, "TrailOff" }, { 0.29, "ComboWindow" } },
  move = { { 0.06, 0.22, 2.4 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.10, "smooth", with(hips(-36, { 36, -8 }, { -12, 8 }), { LF = { -1.95, 1.35, -0.45, 85 }, RF = { 0.7, 1.8, -0.9, 25 }, Waist = { -10, -22, -6 }, Neck = { 0, 50, 0 },
      LeftKnee = { -48, 0, 0 }, RightKnee = { -44, 0, 0 }, RootPos = { 0, -0.3, 0 } }) },
    { 0.16, "flat", with(hips(-18, { 50, -9 }, { -24, 9 }), { LF = { -2.0, 1.6, -1.6, 88 }, Waist = { -18, -12, -4 }, Neck = { 0, 30, 0 } }) },
    { 0.21, "snap", with(hips(0, { 62, -10 }, { -36, 10 }), { LF = { -0.5, 1.6, -2.05, 90 }, RF = { 0.85, 1.75, -0.85, 25 }, Waist = { -24, 6, 6 }, Neck = { 0, -6, 0 },
      LeftKnee = { -82, 0, 0 }, LeftAnkle = { 24, 0, 0 }, RightKnee = { -14, 0, 0 }, RightAnkle = { 52, 0, 0 }, RootPos = { 0, -0.65, -0.3 } }) },
    { 0.28, "out", { LF = { 0.45, 1.5, -1.6, 90 }, Root = { 0, 20, 0 }, LeftHip = { 62, -20, -10 }, RightHip = { -36, -20, 10 }, Waist = { -24, 22, 8 }, Neck = { 0, -30, 0 } } },
    { 0.62, "smooth", "GUARD" },
  },
}

-- 4. UPPERCUT : on plonge (genoux pliés, poing bas), puis tout le corps se déplie vers le haut ; petit décollage.
D.clips.J4 = {
  length = 0.85, fist = 1,
  markers = { { 0.15, "TrailOn" }, { 0.24, "Hit" }, { 0.3, "TrailOff" }, { 0.42, "ComboWindow" }, { 0.5, "Land" } },
  move = { { 0.08, 0.26, 2.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.14, "smooth", with(hips(-24, { 48, -8 }, { 16, 8 }), { RF = { 0.75, 0.55, -1.0, 0 }, LF = { -0.55, 1.85, -1.2, 15 }, Waist = { -26, -16, 0 }, Neck = { 16, 34, 0 },
      LeftKnee = { -80, 0, 0 }, LeftAnkle = { 30, 0, 0 }, RightKnee = { -84, 0, 0 }, RightAnkle = { 44, 0, 0 }, RootPos = { 0, -0.7, 0 } }) },
    { 0.20, "flat", with(hips(0, { 30, -8 }, { 0, 8 }), { RF = { 0.45, 1.8, -1.9, -5 }, Waist = { -6, 0, 0 }, Neck = { 6, 10, 0 }, LeftKnee = { -50, 0, 0 }, RightKnee = { -46, 0, 0 },
      RootPos = { 0, -0.35, -0.2 } }) },
    { 0.25, "snap", with(hips(26, { 20, -6 }, { -26, 6 }), { RF = { 0.25, 3.6, -1.7, -10 }, LF = { -0.8, 1.6, -0.7, 25 }, Waist = { 14, 24, 0 }, Neck = { -14, -30, 0 },
      LeftKnee = { -20, 0, 0 }, LeftAnkle = { 20, 0, 0 }, RightKnee = { -6, 0, 0 }, RightAnkle = { 54, 0, 0 }, Lift = 0.9, RootPos = { 0, 0.2, -0.3 } }) },
    { 0.36, "out", { RF = { 0.3, 3.7, -1.5, -10 }, Lift = 0.7 } },
    { 0.52, "launch", { Lift = 0, Waist = { -4, 18, 0 }, RF = { 0.5, 2.4, -1.4, 0 }, LeftKnee = { -46, 0, 0 }, RightKnee = { -40, 0, 0 }, RootPos = { 0, -0.35, -0.2 } } },
    { 0.85, "smooth", "GUARD" },
  },
}

-- COUP CHARGÉ (E maintenu) : armé loin derrière, tout le poids sur la jambe arrière ; tenu tant que la touche l'est.
local CHARGED = with(hips(-50, { 46, -8 }, { -6, 10 }), { RF = { 1.75, 1.95, 1.3, 70 }, LF = { -0.3, 1.9, -1.8, 15 }, Waist = { -12, -24, 0 }, Neck = { 0, 64, 0 },
  LeftKnee = { -58, 0, 0 }, LeftAnkle = { 16, 0, 0 }, RightKnee = { -58, 0, 0 }, RightAnkle = { 38, 0, 0 }, RootPos = { 0, -0.55, 0.3 } })
D.CHARGED = CHARGED
D.clips.Charge = {
  length = 0.3, hold = true, fist = 1,
  markers = {},
  keys = {
    { 0.00, "hold", {} },
    { 0.30, "back", CHARGED },
  },
}
D.clips.ChargeRelease = {
  length = 0.8, fist = 1,
  markers = { { 0.02, "TrailOn" }, { 0.09, "Hit" }, { 0.13, "TrailOff" }, { 0.3, "ComboWindow" } },
  move = { { 0.0, 0.12, 3.0 } },
  keys = {
    { 0.00, "hold", CHARGED },
    { 0.09, "snap", with(hips(30, { 58, -8 }, { -40, 8 }), { RF = { 0.1, 1.85, -3.8, 0 }, LF = { -0.9, 1.7, -0.6, 30 }, Waist = { -18, 28, 0 }, Neck = { 0, -50, 0 },
      LeftKnee = { -70, 0, 0 }, LeftAnkle = { 20, 0, 0 }, RightKnee = { -8, 0, 0 }, RightAnkle = { 60, 0, 0 }, RootPos = { 0, -0.6, -0.5 } }) },
    { 0.24, "out", { RF = { 0.12, 1.82, -3.55, 0 }, Waist = { -16, 30, 0 } } },
    { 0.80, "smooth", "GUARD" },
  },
}

-- FRACAS (F) : bras grands ouverts (on attire ce qui est à gauche et à droite), puis les deux poings se rejoignent devant.
D.clips.Clap = {
  length = 0.85, fist = 0,
  markers = { { 0.2, "TrailOn" }, { 0.22, "Pull" }, { 0.32, "Hit" }, { 0.35, "TrailOff" }, { 0.42, "ComboWindow" } },
  move = { { 0.24, 0.34, 1.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.14, "smooth", { Root = { 0, 0, 0 }, RF = { 2.9, 1.95, -0.4, 0 }, LF = { -2.9, 1.95, -0.4, 0 }, Waist = { 10, 0, 0 }, Neck = { -6, 0, 0 },
      LeftHip = { 12, 0, -16 }, RightHip = { 6, 0, 16 }, LeftKnee = { -40, 0, 0 }, RightKnee = { -40, 0, 0 }, LeftAnkle = { 20, 0, 0 }, RightAnkle = { 26, 0, 0 },
      RootPos = { 0, -0.3, 0 } } },
    { 0.22, "smooth", { RF = { 2.75, 2.0, 0.35, 10 }, LF = { -2.75, 2.0, 0.35, 10 }, Waist = { 14, 0, 0 } } },
    { 0.32, "snap", { RF = { 0.32, 1.9, -2.45, 90 }, LF = { -0.32, 1.9, -2.45, 90 }, Waist = { -16, 0, 0 }, Neck = { 8, 0, 0 }, LeftHip = { 30, 0, -12 }, RightHip = { 0, 0, 12 },
      LeftKnee = { -52, 0, 0 }, RightKnee = { -30, 0, 0 }, RootPos = { 0, -0.45, -0.2 } } },
    { 0.42, "out", { RF = { 0.3, 1.85, -2.3, 90 }, LF = { -0.3, 1.85, -2.3, 90 } } },
    { 0.85, "smooth", "GUARD" },
  },
}

-- ESQUIVE (Espace) : pas glissé bas, garde serrée, buste penché ; la racine est poussée par le code.
D.clips.Dodge = {
  length = 0.42, fist = 1,
  markers = { { 0.3, "ComboWindow" } },
  keys = {
    { 0.00, "hold", {} },
    { 0.08, "snap", with(hips(-10, { 40, -8 }, { -30, 8 }), { RF = { 0.5, 1.6, -0.9, 10 }, LF = { -0.5, 1.65, -1.0, 10 }, Waist = { -30, -4, 0 }, Neck = { 22, 10, 0 },
      LeftKnee = { -70, 0, 0 }, RightKnee = { -50, 0, 0 }, LeftAnkle = { 26, 0, 0 }, RightAnkle = { 40, 0, 0 }, RootPos = { 0, -0.6, 0 } }) },
    { 0.24, "flat", { Waist = { -24, -4, 0 } } },
    { 0.42, "smooth", "GUARD" },
  },
}

------------------------------------------------------------------ SUITE DU COMBO (après Q, la relance)
-- Logique de la suite : on repart LARGE (deux grands crochets balancés) et on RESSERRE à chaque coup
-- (direct court, rafale collée) jusqu'au crochet plaqueur qui écrase la cible au sol. Durées 0,62 -> 0,55 -> 0,42 -> 0,40,
-- arcs de 3 studs -> 0 : le rythme accélère, puis tout se relâche sur le finisseur long (0,95 s).

-- Q · RELANCE : les jointures se frappent devant la poitrine (« on remet ça »), étincelle d'or.
D.clips.Relance = {
  length = 0.42, fist = 0,
  markers = { { 0.17, "Clink" }, { 0.22, "ComboWindow" } },
  keys = {
    { 0.00, "hold", {} },
    { 0.10, "smooth", with(hips(0, { 20, -8 }, { -10, 8 }), { RF = { 1.25, 1.9, -1.0, 60 }, LF = { -1.25, 1.9, -1.0, 60 }, Waist = { 6, 0, 0 }, Neck = { -4, 0, 0 } }) },
    { 0.17, "snap", { RF = { 0.25, 1.95, -1.35, 80 }, LF = { -0.25, 1.95, -1.35, 80 }, Waist = { -10, 0, 0 }, Neck = { 6, 0, 0 }, RootPos = { 0, -0.2, 0 } } },
    { 0.26, "out", { RF = { 0.42, 1.9, -1.3, 80 }, LF = { -0.42, 1.9, -1.3, 80 } } },
    { 0.42, "smooth", "GUARD" },
  },
}

-- 5. GRAND CROCHET DROIT : balancé de très loin derrière (le plus ample de la suite).
D.clips.K1 = {
  length = 0.62, fist = 1,
  markers = { { 0.15, "TrailOn" }, { 0.24, "Hit" }, { 0.32, "TrailOff" }, { 0.34, "ComboWindow" } },
  move = { { 0.08, 0.25, 1.6 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.14, "smooth", with(hips(-40, { 36, -8 }, { -10, 8 }), { RF = { 2.4, 1.7, 0.6, 80 }, LF = { -0.6, 1.9, -1.3, 15 }, Waist = { -8, -30, 0 }, Neck = { 0, 60, 0 },
      LeftKnee = { -40, 0, 0 }, RightKnee = { -40, 0, 0 }, RootPos = { 0, -0.3, 0 } }) },
    { 0.20, "flat", with(hips(-10, { 42, -8 }, { -20, 8 }), { RF = { 1.95, 1.75, -1.9, 85 }, Waist = { -14, -6, 0 }, Neck = { 0, 20, 0 } }) },
    { 0.25, "snap", with(hips(26, { 48, -8 }, { -30, 8 }), { RF = { 0.3, 1.7, -2.4, 90 }, Waist = { -18, 26, 6 }, Neck = { 0, -40, 0 },
      LeftKnee = { -60, 0, 0 }, LeftAnkle = { 16, 0, 0 }, RightKnee = { -20, 0, 0 }, RightAnkle = { 50, 0, 0 }, RootPos = { 0, -0.45, -0.2 } }) },
    { 0.33, "out", with(hips(40, { 48, -8 }, { -30, 8 }), { RF = { -1.0, 1.6, -1.9, 90 }, Waist = { -18, 40, 8 }, Neck = { 0, -50, 0 } }) },
    { 0.62, "smooth", "GUARD" },
  },
}

-- 6. REVERS GAUCHE : même geste en miroir, un peu moins large, un peu plus vite.
D.clips.K2 = {
  length = 0.55, fist = -1,
  markers = { { 0.13, "TrailOn" }, { 0.2, "Hit" }, { 0.27, "TrailOff" }, { 0.29, "ComboWindow" } },
  move = { { 0.06, 0.21, 1.3 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.12, "smooth", with(hips(30, { 26, -8 }, { -24, 8 }), { LF = { -2.1, 1.7, 0.2, 80 }, RF = { 0.7, 1.85, -1.0, 25 }, Waist = { -8, 24, 0 }, Neck = { 0, -50, 0 },
      RootPos = { 0, -0.25, 0 } }) },
    { 0.17, "flat", with(hips(8, { 38, -8 }, { -24, 8 }), { LF = { -1.75, 1.7, -1.8, 85 }, Waist = { -12, 6, 0 }, Neck = { 0, -14, 0 } }) },
    { 0.21, "snap", with(hips(-24, { 50, -8 }, { -28, 8 }), { LF = { -0.3, 1.7, -2.4, 90 }, Waist = { -18, -24, -6 }, Neck = { 0, 38, 0 },
      LeftKnee = { -64, 0, 0 }, LeftAnkle = { 18, 0, 0 }, RightKnee = { -18, 0, 0 }, RightAnkle = { 46, 0, 0 }, RootPos = { 0, -0.4, -0.2 } }) },
    { 0.28, "out", with(hips(-36, { 50, -8 }, { -28, 8 }), { LF = { 0.8, 1.6, -1.9, 90 }, Waist = { -18, -34, -8 }, Neck = { 0, 46, 0 } }) },
    { 0.55, "smooth", "GUARD" },
  },
}

-- 7. DIRECT COURT : plus de balancier, le poing part de la garde et revient aussitôt.
D.clips.K3 = {
  length = 0.42, fist = 1,
  markers = { { 0.07, "TrailOn" }, { 0.12, "Hit" }, { 0.15, "TrailOff" }, { 0.16, "ComboWindow" } },
  move = { { 0.04, 0.13, 0.8 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.06, "smooth", with(hips(-16, { 28, -6 }, { -16, 8 }), { RF = { 0.9, 1.7, -0.8, 20 } }) },
    { 0.12, "snap", with(hips(20, { 36, -6 }, { -26, 6 }), { RF = { 0.2, 1.8, -3.3, 0 }, LF = { -0.7, 1.85, -1.0, 20 }, Waist = { -12, 16, 0 }, Neck = { 0, -30, 0 },
      RightAnkle = { 44, 0, 0 }, RootPos = { 0, -0.2, -0.2 } }) },
    { 0.18, "out", { RF = { 0.22, 1.8, -3.1, 0 } } },
    { 0.42, "smooth", "GUARD" },
  },
}

-- 8. RAFALE : gauche-droite collés, presque sans élan (le plus compact) ; deux touches.
D.clips.K4 = {
  length = 0.4, fist = 0,
  markers = { { 0.01, "TrailOn" }, { 0.05, "Hit" }, { 0.15, "Hit" }, { 0.17, "TrailOff" }, { 0.18, "ComboWindow" } },
  move = { { 0.0, 0.15, 0.6 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.05, "snap", with(hips(-24, { 30, -6 }, { -16, 8 }), { LF = { -0.3, 1.85, -3.2, 5 }, Waist = { -8, -14, 0 }, Neck = { 0, 34, 0 } }) },
    { 0.10, "smooth", { LF = { -0.6, 1.85, -1.3, 15 }, RF = { 0.8, 1.75, -1.0, 25 } } },
    { 0.15, "snap", with(hips(18, { 34, -6 }, { -22, 6 }), { RF = { 0.15, 1.85, -3.2, 0 }, LF = { -0.7, 1.85, -1.0, 20 }, Waist = { -10, 16, 0 }, Neck = { 0, -30, 0 } }) },
    { 0.21, "out", { RF = { 0.2, 1.83, -3.0, 0 } } },
    { 0.40, "smooth", "GUARD" },
  },
}

-- 9. CROCHET PLAQUEUR : longue armée au-dessus de la tête, puis le poing descend en diagonale et écrase la cible au sol.
D.clips.K5 = {
  length = 0.95, fist = 1,
  markers = { { 0.23, "TrailOn" }, { 0.36, "Hit" }, { 0.43, "Slam" }, { 0.44, "TrailOff" } },
  move = { { 0.1, 0.36, 2.2 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.22, "smooth", with(hips(-34, { 20, -8 }, { -10, 8 }), { RF = { 1.4, 3.5, 0.5, 150 }, LF = { -0.8, 1.9, -1.4, 15 }, Waist = { 14, -28, 0 }, Neck = { -6, 50, 0 },
      RightAnkle = { 30, 0, 0 }, RootPos = { 0, 0.1, 0.2 } }) },
    { 0.32, "flat", with(hips(-4, { 34, -8 }, { -18, 8 }), { RF = { 1.0, 3.2, -1.8, 120 }, Waist = { -6, -4, 0 }, Neck = { 0, 10, 0 } }) },
    { 0.37, "snap", with(hips(22, { 60, -10 }, { -34, 10 }), { RF = { 0.35, 1.4, -2.6, 90 }, LF = { -1.0, 1.5, -0.6, 30 }, Waist = { -34, 22, 8 }, Neck = { 20, -30, 0 },
      LeftKnee = { -88, 0, 0 }, LeftAnkle = { 30, 0, 0 }, RightKnee = { -30, 0, 0 }, RightAnkle = { 56, 0, 0 }, RootPos = { 0, -0.8, -0.3 } }) },
    { 0.45, "out", { RF = { 0.3, 0.7, -2.4, 90 }, Waist = { -40, 26, 8 }, RootPos = { 0, -0.95, -0.3 } } },
    { 0.95, "smooth", "GUARD" },
  },
}

------------------------------------------------------------------ ENCHAÎNEMENTS (après l'uppercut : E ou F, puis clic)
-- Route « Éclat » (4 clics · E · clic) : coude, genou, bélier (double direct qui repousse loin).
-- coude : c'est le coude qui frappe (pas de traînée de jointures, contact au coude)
D.clips.E1 = {
  length = 0.42, fist = 1, noTrail = true,
  markers = { { 0.15, "Hit" }, { 0.21, "ComboWindow" } },
  move = { { 0.06, 0.16, 0.8 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.08, "smooth", with(hips(-20, { 30, -8 }, { -14, 8 }), { RF = { 1.4, 1.9, 0.0, 90 }, Waist = { -6, -16, 0 }, Neck = { 0, 34, 0 } }) },
    { 0.16, "snap", with(hips(30, { 40, -8 }, { -24, 8 }), { RF = { -0.6, 1.95, -1.4, 95 }, LF = { -0.8, 1.8, -0.8, 25 }, Waist = { -14, 30, 0 }, Neck = { 0, -40, 0 },
      RightAnkle = { 44, 0, 0 }, RootPos = { 0, -0.2, -0.2 } }) },
    { 0.24, "out", { RF = { -0.6, 1.9, -0.8, 95 } } },
    { 0.42, "smooth", "GUARD" },
  },
}
-- genou : les deux mains tirent la cible vers le bas, le genou droit monte (pas de traînée : c'est le genou qui frappe)
D.clips.E2 = {
  length = 0.5, fist = 1, noTrail = true,
  markers = { { 0.19, "Hit" }, { 0.26, "ComboWindow" }, { 0.36, "Land" } },
  keys = {
    { 0.00, "hold", {} },
    { 0.10, "smooth", with(hips(0, { 20, -6 }, { -20, 6 }), { RF = { 0.5, 2.0, -2.3, 20 }, LF = { -0.5, 2.0, -2.3, 20 }, Waist = { -4, 0, 0 }, Neck = { 0, 0, 0 } }) },
    { 0.20, "snap", { RF = { 0.4, 1.4, -2.0, 10 }, LF = { -0.4, 1.4, -2.0, 10 }, Waist = { -16, 0, 0 }, Neck = { 10, 0, 0 },
      RightHip = { 105, 0, 4 }, RightKnee = { -125, 0, 0 }, RightAnkle = { 30, 0, 0 }, LeftHip = { -6, 0, -6 }, LeftKnee = { -14, 0, 0 }, Lift = 0.25, Snap = 0 } },
    { 0.30, "out", { RightHip = { 80, 0, 4 }, RightKnee = { -110, 0, 0 }, Lift = 0.15 } },
    { 0.50, "smooth", "GUARD" },
  },
}
-- bélier : les deux poings ramenés à la poitrine, puis double direct de tout le corps
D.clips.E3 = {
  length = 0.8, fist = 0,
  markers = { { 0.17, "TrailOn" }, { 0.24, "Hit" }, { 0.28, "TrailOff" } },
  move = { { 0.1, 0.26, 2.4 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.16, "smooth", with(hips(0, { 36, -8 }, { -10, 8 }), { RF = { 0.9, 1.7, -0.3, 40 }, LF = { -0.9, 1.7, -0.3, 40 }, Waist = { -4, 0, 0 }, Neck = { 6, 0, 0 },
      LeftKnee = { -60, 0, 0 }, RightKnee = { -56, 0, 0 }, RootPos = { 0, -0.5, 0.2 } }) },
    { 0.24, "snap", with(hips(0, { 56, -8 }, { -40, 8 }), { RF = { 0.35, 1.8, -3.4, 0 }, LF = { -0.35, 1.8, -3.4, 0 }, Waist = { -20, 0, 0 }, Neck = { 8, 0, 0 },
      LeftKnee = { -70, 0, 0 }, LeftAnkle = { 20, 0, 0 }, RightKnee = { -10, 0, 0 }, RightAnkle = { 56, 0, 0 }, RootPos = { 0, -0.5, -0.4 } }) },
    { 0.34, "out", { RF = { 0.35, 1.78, -3.2, 0 }, LF = { -0.35, 1.78, -3.2, 0 } } },
    { 0.80, "smooth", "GUARD" },
  },
}

-- Route « Étau » (4 clics · F · clic) : la cible attirée reste collée : foie, uppercut court, coup de tête.
D.clips.F1 = {
  length = 0.45, fist = -1,
  markers = { { 0.08, "TrailOn" }, { 0.15, "Hit" }, { 0.2, "TrailOff" }, { 0.21, "ComboWindow" } },
  move = { { 0.04, 0.15, 0.6 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.08, "smooth", with(hips(-30, { 40, -8 }, { -10, 8 }), { LF = { -1.8, 1.1, -0.5, 80 }, Waist = { -16, -20, -4 }, Neck = { 10, 40, 0 },
      LeftKnee = { -60, 0, 0 }, RightKnee = { -54, 0, 0 }, RootPos = { 0, -0.5, 0 } }) },
    { 0.15, "snap", with(hips(0, { 50, -8 }, { -24, 8 }), { LF = { -0.4, 1.05, -2.0, 85 }, RF = { 0.8, 1.8, -0.9, 25 }, Waist = { -26, 4, -10 }, Neck = { 16, 0, 0 },
      LeftKnee = { -70, 0, 0 }, RightKnee = { -40, 0, 0 }, RootPos = { 0, -0.6, -0.2 } }) },
    { 0.22, "out", { LF = { -0.1, 1.05, -1.8, 85 } } },
    { 0.45, "smooth", "GUARD" },
  },
}
D.clips.F2 = {
  length = 0.45, fist = 1,
  markers = { { 0.07, "TrailOn" }, { 0.14, "Hit" }, { 0.19, "TrailOff" }, { 0.21, "ComboWindow" } },
  move = { { 0.03, 0.14, 0.5 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.07, "smooth", with(hips(-14, { 34, -8 }, { 0, 8 }), { RF = { 0.7, 1.0, -1.0, 0 }, Waist = { -18, -8, 0 }, Neck = { 12, 20, 0 }, LeftKnee = { -56, 0, 0 }, RightKnee = { -60, 0, 0 },
      RootPos = { 0, -0.5, 0 } }) },
    { 0.14, "snap", with(hips(18, { 24, -6 }, { -20, 6 }), { RF = { 0.3, 2.9, -1.9, -10 }, LF = { -0.8, 1.7, -0.8, 25 }, Waist = { 8, 14, 0 }, Neck = { -10, -20, 0 },
      LeftKnee = { -26, 0, 0 }, RightKnee = { -14, 0, 0 }, RightAnkle = { 46, 0, 0 }, Lift = 0.3, RootPos = { 0, 0, -0.2 } }) },
    { 0.22, "out", { RF = { 0.32, 3.0, -1.8, -10 }, Lift = 0.2 } },
    { 0.45, "smooth", "GUARD" },
  },
}
-- coup de tête : les mains saisissent les épaules, le buste se cambre, puis le front part en avant
D.clips.F3 = {
  length = 0.75, fist = 1, noTrail = true, headHit = true,
  markers = { { 0.30, "Hit" } },
  move = { { 0.22, 0.31, 0.8 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.12, "smooth", with(hips(0, { 26, -8 }, { -16, 8 }), { RF = { 0.85, 2.2, -2.4, 30 }, LF = { -0.85, 2.2, -2.4, 30 }, Waist = { 6, 0, 0 }, Neck = { 0, 0, 0 } }) },
    { 0.24, "smooth", { Waist = { 18, 0, 0 }, Neck = { -22, 0, 0 }, RootPos = { 0, 0, 0.2 } } },
    { 0.30, "snap", with(hips(0, { 44, -8 }, { -30, 8 }), { Waist = { -36, 0, 0 }, Neck = { 22, 0, 0 }, RF = { 0.7, 1.9, -2.3, 30 }, LF = { -0.7, 1.9, -2.3, 30 },
      LeftKnee = { -46, 0, 0 }, RightAnkle = { 50, 0, 0 }, RootPos = { 0, -0.3, -0.4 } }) },
    { 0.40, "out", { Waist = { -30, 0, 0 }, RF = { 1.0, 1.7, -1.6, 30 }, LF = { -1.0, 1.7, -1.6, 30 } } },
    { 0.75, "smooth", "GUARD" },
  },
}

-- Route « Fauche » (4 clics · Espace · clic ×3) : low kick qui met la cible à genou, puis on profite de la cible basse.
-- S0 LOW KICK : la jambe droite tendue balaie bas (rz = jambe ouverte sur le côté), le bassin tourne à gauche.
D.clips.S0 = {
  length = 0.62, fist = 1, foot = true, cone = true,
  markers = { { 0.12, "TrailOn" }, { 0.21, "Hit" }, { 0.28, "TrailOff" }, { 0.34, "ComboWindow" } },
  move = { { 0.05, 0.2, 1.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.10, "smooth", { Root = { 0, -25, 0 }, RightHip = { -25, 25, 10 }, RightKnee = { -50, 0, 0 }, LeftHip = { 30, 25, -6 }, LeftKnee = { -46, 0, 0 },
      Waist = { -6, -14, 0 }, Neck = { 0, 36, 0 }, RF = { 0.8, 1.75, -1.0, 25 }, LF = { -0.5, 1.85, -1.4, 15 }, RootPos = { 0, -0.3, 0 } } },
    { 0.17, "flat", { Root = { 0, 10, 0 }, RightHip = { 35, -10, 50 }, RightKnee = { -30, 0, 0 }, LeftHip = { 28, -10, -6 } } },
    { 0.22, "snap", { Root = { 0, 40, 0 }, RightHip = { 70, -40, 30 }, RightKnee = { -6, 0, 0 }, RightAnkle = { -10, 0, 0 }, LeftHip = { 22, -40, -6 }, LeftKnee = { -30, 0, 0 },
      Waist = { -6, 6, -14 }, Neck = { 0, -40, 12 }, LF = { -1.5, 1.5, 0.4, 40 }, RF = { 0.6, 1.95, -0.9, 25 }, RootPos = { 0, -0.2, -0.5 } } },
    { 0.30, "out", { Root = { 0, 55, 0 }, RightHip = { 66, -55, 14 }, LeftHip = { 22, -55, -6 }, Neck = { 0, -52, 12 } } },
    { 0.44, "smooth", { Root = { 0, 15, 0 }, RightHip = { -5, -15, 12 }, RightKnee = { -30, 0, 0 }, LeftHip = { 26, -15, -6 }, Waist = { -6, 0, 0 }, Neck = { 0, -10, 0 } } },
    { 0.62, "smooth", "GUARD" },
  },
}
-- L1 MARTEAU : poing levé haut, frappe vers le bas sur la cible à genou
D.clips.L1 = {
  length = 0.55, fist = 1,
  markers = { { 0.13, "TrailOn" }, { 0.2, "Hit" }, { 0.25, "TrailOff" }, { 0.27, "ComboWindow" } },
  move = { { 0.05, 0.2, 0.6 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.12, "smooth", with(hips(-20, { 28, -8 }, { -14, 8 }), { RF = { 0.9, 3.4, -0.6, 150 }, Waist = { 8, -14, 0 }, Neck = { -4, 30, 0 } }) },
    { 0.20, "snap", with(hips(14, { 44, -8 }, { -24, 8 }), { RF = { 0.3, 1.0, -2.6, 60 }, LF = { -0.8, 1.7, -0.8, 25 }, Waist = { -30, 10, 0 }, Neck = { 20, -16, 0 },
      LeftKnee = { -56, 0, 0 }, RightKnee = { -30, 0, 0 }, RootPos = { 0, -0.45, -0.2 } }) },
    { 0.28, "out", { RF = { 0.3, 0.9, -2.4, 60 } } },
    { 0.55, "smooth", "GUARD" },
  },
}
-- L2 CROCHET REMONTANT : du bas vers le haut, la cible se relève sous le coup
D.clips.L2 = {
  length = 0.5, fist = -1,
  markers = { { 0.08, "TrailOn" }, { 0.16, "Hit" }, { 0.21, "TrailOff" }, { 0.23, "ComboWindow" } },
  move = { { 0.04, 0.16, 0.6 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.08, "smooth", with(hips(-30, { 40, -8 }, { -10, 8 }), { LF = { -1.6, 0.6, -0.6, 80 }, Waist = { -24, -18, -6 }, Neck = { 14, 40, 0 },
      LeftKnee = { -62, 0, 0 }, RightKnee = { -54, 0, 0 }, RootPos = { 0, -0.55, 0 } }) },
    { 0.16, "snap", with(hips(10, { 30, -8 }, { -22, 8 }), { LF = { -0.2, 2.4, -2.2, 85 }, RF = { 0.8, 1.8, -0.9, 25 }, Waist = { 0, 14, 6 }, Neck = { -6, -16, 0 },
      LeftKnee = { -30, 0, 0 }, RightKnee = { -16, 0, 0 }, RightAnkle = { 44, 0, 0 }, RootPos = { 0, -0.1, -0.2 } }) },
    { 0.24, "out", { LF = { 0.1, 2.6, -2.0, 85 } } },
    { 0.50, "smooth", "GUARD" },
  },
}
-- L3 RETOURNÉ : un tour sur soi (Root ry -18 -> -378 : la dernière clé GARDE le tour), talon droit dans le buste.
local GSPIN = {}
for k, v in pairs(D.GUARD) do GSPIN[k] = v end
GSPIN.Root = { 0, -378, 0 }
D.clips.L3 = {
  length = 0.85, fist = 1, foot = true, cone = true,
  markers = { { 0.27, "TrailOn" }, { 0.33, "Hit" }, { 0.4, "TrailOff" } },
  move = { { 0.1, 0.33, 1.4 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.12, "smooth", { Root = { 0, -80, 0 }, LeftHip = { 30, 0, -6 }, LeftKnee = { -40, 0, 0 }, RightHip = { 10, 0, 8 }, RightKnee = { -50, 0, 0 },
      Waist = { -6, -20, 0 }, Neck = { 0, 60, 0 }, RootPos = { 0, -0.2, 0 } } },
    { 0.26, "flat", { Root = { 10, -160, 0 }, RightHip = { -20, 0, 10 }, RightKnee = { -90, 0, 0 }, Waist = { -10, -10, 0 }, Neck = { 0, 40, 0 } } },
    { 0.33, "snap", { Root = { 25, -200, 0 }, RightHip = { -90, 0, 6 }, RightKnee = { -4, 0, 0 }, RightAnkle = { 30, 0, 0 }, LeftKnee = { -30, 0, 0 }, LeftAnkle = { 20, 0, 0 },
      Waist = { -10, 0, 0 }, Neck = { -10, 20, 0 }, RootPos = { 0, -0.2, -0.6 } } },
    { 0.42, "out", { Root = { 22, -212, 0 }, RightHip = { -82, 0, 6 } } },
    { 0.62, "smooth", { Root = { 0, -300, 0 }, RightHip = { 0, 0, 8 }, RightKnee = { -40, 0, 0 }, Waist = { -6, 0, 0 }, Neck = { 0, 0, 0 }, RootPos = { 0, -0.1, -0.4 } } },
    { 0.85, "smooth", GSPIN },
  },
}

------------------------------------------------------------------ PHRASÉ (rythme des combos)
-- Un combo se lit comme une phrase musicale : des temps courts, une respiration, puis UN temps fort.
-- Plutôt que de retoucher chaque clé, on insère des temps morts dans les clips (les poses ne changent pas) :
--   pause(clip, t, d) : à l'instant t, le corps tient sa pose d pendant d secondes (clés, marqueurs et poussées décalés).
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
local C = D.clips

-- Base « ta-ta… TAAA » : jab et direct serrés, une demi-respiration avant le crochet, l'uppercut se prépare à vue.
tempo(C.J1, 1.1)
tempo(C.J2, 1.08)
pause(C.J3, 0.10, 0.06)          -- le poing armé sur le côté reste une fraction : on voit venir le crochet
pause(C.J4, 0.14, 0.12)          -- accroupi, poing bas : tenue avant de se déplier
pause(C.J4, 0.48, 0.15) -- bras en l'air tenu, la cible s'envole (fin de geste)

-- Relance « TAM · TAM · ta-ta-tatata… BOUM » : deux grands coups posés, puis ça accélère, puis le temps fort.
pause(C.K1, 0.14, 0.05)
tempo(C.K3, 1.15)
tempo(C.K4, 1.35)                -- rafale encore plus serrée : le contraste avec le plaqueur
pause(C.K5, 0.22, 0.14)          -- poing au-dessus de la tête : la tenue qui annonce le plaqueur
pause(C.K5, 0.59, 0.15)          -- poing au sol, buste penché : on reste sur l'impact

-- Éclat « BAM · ta-ta… VLAN » : le coude et le genou s'enchaînent sec, le bélier se charge à vue.
tempo(C.E1, 1.1)
tempo(C.E2, 1.1)
pause(C.E3, 0.16, 0.12)
pause(C.E3, 0.46, 0.15)

-- Étau « ta-ta… TOC » : foie et uppercut court collés, le buste se cambre (tenue) avant le coup de tête.
tempo(C.F1, 1.1)
tempo(C.F2, 1.1)
pause(C.F3, 0.24, 0.12)
pause(C.F3, 0.52, 0.12)

-- Fauche « TCHAC · tam-tam… VLOUF » : le low kick pose le rythme, le retourné s'arme genou replié.
pause(C.L3, 0.26, 0.1)
pause(C.L3, 0.52, 0.14)

return D
