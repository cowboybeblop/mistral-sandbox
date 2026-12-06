-- AnimData : poses et clips d'attaque (données pures, sans code).
-- Convention : angles en degrés {rx, ry, rz} appliqués comme CFrame.Angles(rx, ry, rz) = Rx*Ry*Rz,
-- c.-à-d. le Motor6D.Transform d'un rig R15 (axes du parent).
--   Épaule : rx+ lève le bras vers l'avant, rz+ l'écarte vers +X (droite) ; pour le bras gauche rz- l'écarte.
--   Coude  : rx+ plie l'avant-bras vers l'avant/le haut.     Genou : rx- plie vers l'arrière.
--   Hanche : rx+ lève la cuisse vers l'avant.                  Taille : rx- penche en avant, ry+ tourne à gauche.
-- Chaque clé : {temps_s, easing, {surcharges}} ; les articulations non citées gardent la valeur de la clé précédente.
-- Easing appliqué sur le segment QUI ARRIVE à la clé : snap (arrive vite et s'arrête net), smooth, launch
-- (démarre doucement puis accélère), flat (linéaire), hold (constante jusqu'à la clé), back (dépassement).
-- Marqueurs : {temps_s, nom}. move : {t0, t1, distance} = déplacement de la racine par le code (pas dans le clip).
local D = {}

D.REST = {}

D.GUARD = {
  Root = { 0, 0, 0 },
  Waist = { -8, -35, 0 }, Neck = { -4, 30, 0 },
  LeftShoulder = { 50, 0, -10 }, LeftElbow = { 95, 0, 0 }, LeftWrist = { 0, 0, 0 },
  RightShoulder = { 35, 0, 8 }, RightElbow = { 125, 0, 0 }, RightWrist = { 0, 0, 0 },
  LeftHip = { 30, 0, -5 }, LeftKnee = { -40, 0, 0 }, LeftAnkle = { 10, 0, 0 },
  RightHip = { 10, 0, 5 }, RightKnee = { -45, 0, 0 }, RightAnkle = { 35, 0, 0 },
}

D.clips = {}

-- 1. Direct du bras arrière (cross). Démarrage 0,14 s, coup à 0,14 s, durée 0,50 s.
D.clips.M1 = {
  length = 0.50, fps = 30,
  markers = { { 0.07, "TrailOn" }, { 0.14, "Hit" }, { 0.21, "TrailOff" }, { 0.30, "ComboWindow" } },
  move = { { 0.06, 0.14, 1.3 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.07, "smooth", { Waist = { -8, -58, 0 }, RightShoulder = { 18, 0, 10 }, RightElbow = { 150, 0, 0 }, LeftShoulder = { 35, 0, -6 }, LeftElbow = { 130, 0, 0 }, RightHip = { 18, 0, 5 }, RightKnee = { -55, 0, 0 }, RightAnkle = { 38, 0, 0 } } },
    { 0.14, "snap", { Waist = { -14, 18, 0 }, Neck = { -2, -8, 0 }, RightShoulder = { 94, 0, -3 }, RightElbow = { 4, 0, 0 }, LeftShoulder = { 38, 0, -8 }, LeftElbow = { 128, 0, 0 }, LeftHip = { 38, 0, -5 }, LeftKnee = { -52, 0, 0 }, LeftAnkle = { 14, 0, 0 }, RightHip = { -6, 0, 5 }, RightKnee = { -30, 0, 0 }, RightAnkle = { 34, 0, 0 } } },
    { 0.21, "hold", {} },
    { 0.50, "smooth", "GUARD" },
  },
}

-- 2. Crochet du bras avant : balayage horizontal.
D.clips.M2 = {
  length = 0.54, fps = 30,
  markers = { { 0.09, "TrailOn" }, { 0.17, "Hit" }, { 0.24, "TrailOff" }, { 0.32, "ComboWindow" } },
  move = { { 0.07, 0.17, 1.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.08, "smooth", { Waist = { -10, 8, 4 }, LeftShoulder = { 8, -30, -88 }, LeftElbow = { 70, 0, 0 }, RightShoulder = { 40, 0, 8 }, RightElbow = { 130, 0, 0 }, LeftKnee = { -46, 0, 0 }, RightKnee = { -50, 0, 0 } } },
    { 0.17, "snap", { Waist = { -14, -70, -4 }, Neck = { -2, 52, 0 }, LeftShoulder = { 8, -78, -88 }, LeftElbow = { 92, 0, 0 }, RightShoulder = { 50, 0, 6 }, RightElbow = { 120, 0, 0 }, LeftHip = { 36, 0, -5 }, LeftKnee = { -50, 0, 0 }, RightHip = { 8, 0, 5 } } },
    { 0.24, "hold", {} },
    { 0.54, "smooth", "GUARD" },
  },
}

-- 3. Uppercut montant avec saut : accroupi puis détente.
D.clips.M3 = {
  length = 0.70, fps = 30,
  markers = { { 0.10, "TrailOn" }, { 0.21, "Hit" }, { 0.32, "TrailOff" }, { 0.42, "ComboWindow" } },
  move = { { 0.08, 0.21, 1.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.10, "smooth", { Waist = { -26, -20, 6 }, Neck = { 8, 14, 0 }, RightShoulder = { -26, 0, 14 }, RightElbow = { 58, 0, 0 }, LeftShoulder = { 56, 0, -12 }, LeftElbow = { 100, 0, 0 }, LeftHip = { 62, 0, -6 }, LeftKnee = { -86, 0, 0 }, LeftAnkle = { 24, 0, 0 }, RightHip = { 46, 0, 8 }, RightKnee = { -98, 0, 0 }, RightAnkle = { 50, 0, 0 }, Lift = 0 } },
    { 0.21, "snap", { Waist = { 14, 10, 0 }, Neck = { 22, -10, 0 }, RightShoulder = { 172, 0, 4 }, RightElbow = { 18, 0, 0 }, LeftShoulder = { 44, 0, -22 }, LeftElbow = { 118, 0, 0 }, LeftHip = { -6, 0, -5 }, LeftKnee = { -12, 0, 0 }, LeftAnkle = { 22, 0, 0 }, RightHip = { 22, 0, 5 }, RightKnee = { -48, 0, 0 }, RightAnkle = { 26, 0, 0 }, Lift = 2.2 } },
    { 0.32, "hold", {} },
    { 0.52, "smooth", { Waist = { -10, -30, 0 }, Neck = { 0, 24, 0 }, RightShoulder = { 120, 0, 10 }, RightElbow = { 60, 0, 0 }, LeftHip = { 34, 0, -5 }, LeftKnee = { -50, 0, 0 }, LeftAnkle = { 16, 0, 0 }, RightHip = { 20, 0, 5 }, RightKnee = { -60, 0, 0 }, RightAnkle = { 40, 0, 0 }, Lift = 0.6 } },
    { 0.70, "smooth", "GUARD" },
  },
}

-- 4. Coup de pied circulaire avec rotation complète : l'angle ry de la taille/racine dépasse 360°.
D.clips.M4 = {
  length = 0.82, fps = 30,
  markers = { { 0.20, "TrailOn" }, { 0.34, "Hit" }, { 0.44, "TrailOff" }, { 0.56, "ComboWindow" } },
  move = { { 0.10, 0.34, 1.2 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.12, "smooth", { Root = { 0, 0, 0 }, Waist = { -6, -10, -4 }, Neck = { 0, 10, 0 }, LeftShoulder = { 20, 0, -60 }, LeftElbow = { 40, 0, 0 }, RightShoulder = { 20, 0, 60 }, RightElbow = { 40, 0, 0 }, LeftHip = { 24, 0, -6 }, LeftKnee = { -70, 0, 0 }, LeftAnkle = { 20, 0, 0 }, RightHip = { 76, 0, 10 }, RightKnee = { -108, 0, 0 }, RightAnkle = { 20, 0, 0 } } },
    { 0.34, "snap", { Root = { 0, 330, 0 }, Waist = { 0, 6, -10 }, Neck = { 0, -4, 0 }, LeftShoulder = { 16, 0, -80 }, LeftElbow = { 20, 0, 0 }, RightShoulder = { 30, 0, 70 }, RightElbow = { 30, 0, 0 }, LeftHip = { 10, 0, -4 }, LeftKnee = { -26, 0, 0 }, LeftAnkle = { 16, 0, 0 }, RightHip = { 88, 0, 18 }, RightKnee = { -6, 0, 0 }, RightAnkle = { 4, 0, 0 } } },
    { 0.46, "hold", {} },
    { 0.60, "smooth", { Root = { 0, 360, 0 }, Waist = { -8, -35, 0 }, Neck = { -4, 30, 0 }, LeftShoulder = { 50, 0, -10 }, LeftElbow = { 95, 0, 0 }, RightShoulder = { 35, 0, 8 }, RightElbow = { 125, 0, 0 }, RightHip = { 40, 0, 6 }, RightKnee = { -60, 0, 0 }, RightAnkle = { 20, 0, 0 }, LeftHip = { 30, 0, -5 }, LeftKnee = { -46, 0, 0 }, LeftAnkle = { 14, 0, 0 } } },
    { 0.82, "smooth", { Root = { 0, 360, 0 }, RightHip = { 10, 0, 5 }, RightKnee = { -45, 0, 0 }, RightAnkle = { 35, 0, 0 }, LeftHip = { 30, 0, -5 }, LeftKnee = { -40, 0, 0 }, LeftAnkle = { 10, 0, 0 } } },
  },
}

-- 5. Finisher : saut, deux poings joints au-dessus de la tête, écrasement.
D.clips.M5 = {
  length = 1.20, fps = 30,
  markers = { { 0.30, "TrailOn" }, { 0.58, "Hit" }, { 0.78, "TrailOff" }, { 0.92, "ComboWindow" } },
  move = { { 0.40, 0.58, 1.6 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.20, "smooth", { Waist = { -22, -10, 0 }, Neck = { 12, 10, 0 }, LeftShoulder = { -30, 0, -22 }, LeftElbow = { 50, 0, 0 }, RightShoulder = { -30, 0, 22 }, RightElbow = { 50, 0, 0 }, LeftHip = { 60, 0, -8 }, LeftKnee = { -96, 0, 0 }, LeftAnkle = { 30, 0, 0 }, RightHip = { 60, 0, 8 }, RightKnee = { -96, 0, 0 }, RightAnkle = { 30, 0, 0 } } },
    { 0.40, "snap", { Waist = { 22, 0, 0 }, Neck = { 28, 0, 0 }, LeftShoulder = { 168, 0, -12 }, LeftElbow = { 14, 0, 0 }, RightShoulder = { 168, 0, 12 }, RightElbow = { 14, 0, 0 }, LeftHip = { 12, 0, -6 }, LeftKnee = { -22, 0, 0 }, LeftAnkle = { 22, 0, 0 }, RightHip = { 6, 0, 6 }, RightKnee = { -30, 0, 0 }, RightAnkle = { 26, 0, 0 }, Lift = 3.4 } },
    { 0.58, "snap", { Waist = { -40, 0, 0 }, Neck = { -22, 0, 0 }, LeftShoulder = { 52, 0, -6 }, LeftElbow = { 12, 0, 0 }, RightShoulder = { 52, 0, 6 }, RightElbow = { 12, 0, 0 }, LeftHip = { 74, 0, -8 }, LeftKnee = { -100, 0, 0 }, LeftAnkle = { 26, 0, 0 }, RightHip = { 52, 0, 8 }, RightKnee = { -110, 0, 0 }, RightAnkle = { 50, 0, 0 }, Lift = 0 } },
    { 0.78, "hold", {} },
    { 1.20, "smooth", "GUARD" },
  },
}

-- Dash (E) : fente en avant, direct du bras arrière.
D.clips.Dash = {
  length = 0.62, fps = 30,
  markers = { { 0.02, "DashStart" }, { 0.14, "TrailOn" }, { 0.26, "Hit" }, { 0.36, "TrailOff" }, { 0.46, "ComboWindow" } },
  move = { { 0.02, 0.22, 11.0 } },
  keys = {
    { 0.00, "hold", {} },
    { 0.08, "smooth", { Waist = { -38, -30, 0 }, Neck = { 18, 20, 0 }, LeftShoulder = { 70, 0, -12 }, LeftElbow = { 70, 0, 0 }, RightShoulder = { 20, 0, 8 }, RightElbow = { 150, 0, 0 }, LeftHip = { 60, 0, -6 }, LeftKnee = { -60, 0, 0 }, LeftAnkle = { 0, 0, 0 }, RightHip = { -40, 0, 6 }, RightKnee = { -30, 0, 0 }, RightAnkle = { 60, 0, 0 } } },
    { 0.26, "snap", { Waist = { -34, 10, 0 }, Neck = { 22, -6, 0 }, RightShoulder = { 100, 0, -2 }, RightElbow = { 3, 0, 0 }, LeftShoulder = { 30, 0, -14 }, LeftElbow = { 120, 0, 0 }, LeftHip = { 84, 0, -8 }, LeftKnee = { -62, 0, 0 }, LeftAnkle = { 10, 0, 0 }, RightHip = { -46, 0, 6 }, RightKnee = { -12, 0, 0 }, RightAnkle = { 52, 0, 0 } } },
    { 0.38, "hold", {} },
    { 0.62, "smooth", "GUARD" },
  },
}

-- Rafale (F) : deux directs très brefs, alternés par le code.
D.clips.PunchR = {
  length = 0.20, fps = 30,
  markers = { { 0.05, "Hit" } },
  move = {},
  keys = {
    { 0.00, "hold", {} },
    { 0.05, "snap", { Waist = { -12, 20, 0 }, Neck = { -2, -10, 0 }, RightShoulder = { 94, 0, -3 }, RightElbow = { 4, 0, 0 }, LeftShoulder = { 38, 0, -8 }, LeftElbow = { 128, 0, 0 } } },
    { 0.20, "smooth", "GUARD" },
  },
}
D.clips.PunchL = {
  length = 0.20, fps = 30,
  markers = { { 0.05, "Hit" } },
  move = {},
  keys = {
    { 0.00, "hold", {} },
    { 0.05, "snap", { Waist = { -12, -56, 0 }, Neck = { -2, 44, 0 }, LeftShoulder = { 94, 0, -3 }, LeftElbow = { 4, 0, 0 }, RightShoulder = { 38, 0, 8 }, RightElbow = { 128, 0, 0 } } },
    { 0.20, "smooth", "GUARD" },
  },
}

-- Charge de l'ultime : accroupi, poings aux hanches, la tenue reste sur la dernière pose (hold).
D.clips.Charge = {
  length = 0.50, fps = 30, hold = true,
  markers = {},
  move = {},
  keys = {
    { 0.00, "hold", {} },
    { 0.50, "smooth", { Waist = { -26, -4, 0 }, Neck = { -10, 4, 0 }, LeftShoulder = { -14, 0, -22 }, LeftElbow = { 92, 0, 0 }, RightShoulder = { -14, 0, 22 }, RightElbow = { 92, 0, 0 }, LeftHip = { 66, 0, -16 }, LeftKnee = { -100, 0, 0 }, LeftAnkle = { 34, 0, 0 }, RightHip = { 66, 0, 16 }, RightKnee = { -100, 0, 0 }, RightAnkle = { 34, 0, 0 } } },
  },
}

-- Libération : les deux paumes poussent vers l'avant.
D.clips.Release = {
  length = 1.10, fps = 30,
  markers = { { 0.16, "Hit" }, { 0.90, "ComboWindow" } },
  move = {},
  keys = {
    { 0.00, "hold", { Waist = { -26, -4, 0 }, Neck = { -10, 4, 0 }, LeftShoulder = { -14, 0, -22 }, LeftElbow = { 92, 0, 0 }, RightShoulder = { -14, 0, 22 }, RightElbow = { 92, 0, 0 }, LeftHip = { 66, 0, -16 }, LeftKnee = { -100, 0, 0 }, LeftAnkle = { 34, 0, 0 }, RightHip = { 66, 0, 16 }, RightKnee = { -100, 0, 0 }, RightAnkle = { 34, 0, 0 } } },
    { 0.16, "snap", { Waist = { -14, 0, 0 }, Neck = { 4, 0, 0 }, LeftShoulder = { 90, 0, -10 }, LeftElbow = { 4, 0, 0 }, RightShoulder = { 90, 0, 10 }, RightElbow = { 4, 0, 0 }, LeftHip = { 52, 0, -16 }, LeftKnee = { -44, 0, 0 }, LeftAnkle = { -6, 0, 0 }, RightHip = { -30, 0, 16 }, RightKnee = { -24, 0, 0 }, RightAnkle = { 52, 0, 0 } } },
    { 0.70, "hold", {} },
    { 1.10, "smooth", "GUARD" },
  },
}

-- Éveil : ramassé puis explosion de puissance, bras écartés, tête en arrière.
D.clips.Awaken = {
  length = 1.50, fps = 30,
  markers = { { 0.55, "Burst" } },
  move = {},
  keys = {
    { 0.00, "hold", {} },
    { 0.50, "smooth", { Waist = { -34, 0, 0 }, Neck = { -22, 0, 0 }, LeftShoulder = { -20, 0, -10 }, LeftElbow = { 70, 0, 0 }, RightShoulder = { -20, 0, 10 }, RightElbow = { 70, 0, 0 }, LeftHip = { 70, 0, -14 }, LeftKnee = { -108, 0, 0 }, LeftAnkle = { 36, 0, 0 }, RightHip = { 70, 0, 14 }, RightKnee = { -108, 0, 0 }, RightAnkle = { 36, 0, 0 } } },
    { 0.62, "snap", { Waist = { 16, 0, 0 }, Neck = { 30, 0, 0 }, LeftShoulder = { 10, 0, -82 }, LeftElbow = { 24, 0, 0 }, RightShoulder = { 10, 0, 82 }, RightElbow = { 24, 0, 0 }, LeftHip = { 16, 0, -22 }, LeftKnee = { -34, 0, 0 }, LeftAnkle = { 18, 0, 0 }, RightHip = { 16, 0, 22 }, RightKnee = { -34, 0, 0 }, RightAnkle = { 18, 0, 0 }, Lift = 0.5 } },
    { 1.05, "hold", {} },
    { 1.50, "smooth", "GUARD" },
  },
}

return D
