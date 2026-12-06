-- ClipsEpee : le Duelliste (épée à une main). Style : coupes nettes et rapides, demi-pas, la lame décrit de grands arcs lisibles.
-- Clic : Taille (D->G), Revers (G->D), Estoc (fente), Tourbillon (finisseur).
-- Q Passe (traverse la cible) puis Volée : Croix, Remontée, Fendoir. E Éventail (trois coupes). F Fente volante. Espace Pas de côté, puis Riposte.
-- La lame est dirigée par BD(azimut, élévation, roulis) ; la main par RH(azimut, rayon, hauteur, coude), tous deux dans le repère de la racine.
return function(D)
  local H = D.helpers
  local with, hips, RH, BD = H.with, H.hips, H.RH, H.BD
  local C = D.clips

  -- 1. TAILLE : coupe horizontale de la droite vers la gauche, à hauteur de poitrine ; le bassin suit la lame.
  local A1w = with(hips(-36, { 30, -6 }, { -18, 8 }), { RF = RH(-82, 1.9, 1.55, 60), RB = BD(-86, 6, 0), LF = { -1.5, 1.4, 0.3, 30 }, Waist = { -4, -26, 0 }, Neck = { 0, 34, 0 }, RootPos = { 0, -0.1, 0.1 } })
  local A1h = with(hips(8, { 38, -6 }, { -24, 8 }), { RF = RH(-8, 2.0, 1.5, 40), RB = BD(-6, 3, 0), LF = { -1.6, 1.0, -0.2, 30 }, Waist = { -8, 12, 0 }, Neck = { 0, -10, 0 }, LeftKnee = { -40, 0, 0 }, RootPos = { 0, -0.2, -0.25 } })
  local A1e = with(hips(32, { 36, -6 }, { -22, 8 }), { RF = RH(60, 1.7, 1.45, 50), RB = BD(72, 0, 0), LF = { -0.9, 1.3, 0.2, 30 }, Waist = { -6, 30, 0 }, Neck = { 0, -24, 0 } })
  C.A1 = { length = 0.36, guard = "epee", hands = { 1 },
    markers = { { 0.09, "TrailOn" }, { 0.14, "Hit" }, { 0.21, "TrailOff" }, { 0.2, "ComboWindow" } },
    move = { { 0.04, 0.14, 1.4 } },
    keys = { { 0, "hold", {} }, { 0.08, "smooth", A1w }, { 0.14, "snap", A1h }, { 0.21, "out", A1e }, { 0.36, "smooth", "GUARD" } } }

  -- 2. REVERS : la lame revient, tranchant retourné ; le corps se détourne dans l'autre sens.
  local A2w = with(hips(34, { 30, -6 }, { -18, 8 }), { RF = RH(64, 1.8, 1.3, 50), RB = BD(74, -6, 180), LF = { -0.9, 1.3, 0.2, 30 }, Waist = { -4, 26, 0 }, Neck = { 0, -30, 0 }, RootPos = { 0, -0.1, 0.1 } })
  local A2h = with(hips(-14, { 36, -6 }, { -22, 8 }), { RF = RH(10, 2.0, 1.35, 40), RB = BD(8, 2, 180), LF = { -1.3, 1.2, -0.4, 30 }, Waist = { -8, -14, 0 }, Neck = { 0, 12, 0 }, LeftKnee = { -40, 0, 0 }, RootPos = { 0, -0.2, -0.25 } })
  local A2e = with(hips(-38, { 34, -6 }, { -20, 8 }), { RF = RH(-66, 1.7, 1.5, 50), RB = BD(-78, 12, 180), LF = { -1.6, 1.4, 0.2, 30 }, Waist = { -6, -30, 0 }, Neck = { 0, 34, 0 } })
  C.A2 = { length = 0.36, guard = "epee", hands = { 1 },
    markers = { { 0.09, "TrailOn" }, { 0.14, "Hit" }, { 0.21, "TrailOff" }, { 0.2, "ComboWindow" } },
    move = { { 0.04, 0.14, 1.4 } },
    keys = { { 0, "hold", {} }, { 0.08, "smooth", A2w }, { 0.14, "snap", A2h }, { 0.21, "out", A2e }, { 0.36, "smooth", "GUARD" } } }

  -- 3. ESTOC : la lame se retire à la hanche, puis fente profonde, bras tendu dans l'axe de la lame.
  local A3w = with(hips(-30, { 26, -6 }, { -10, 8 }), { RF = { 1.0, 1.05, 0.15, 30 }, RB = BD(-4, 6, 0), LF = { -1.7, 1.5, -0.3, 20 }, Waist = { -6, -22, 0 }, Neck = { 0, 28, 0 },
    LeftKnee = { -50, 0, 0 }, RightKnee = { -44, 0, 0 }, RootPos = { 0, -0.25, 0.25 } })
  local A3h = with(hips(-8, { 66, -8 }, { -34, 8 }), { RF = { 0.45, 1.45, -1.35, 0 }, RB = BD(-1, 2, 0), LF = { -1.3, 1.7, 0.5, 40 }, Waist = { -18, 10, 0 }, Neck = { 4, -14, 0 },
    LeftKnee = { -84, 0, 0 }, LeftAnkle = { 26, 0, 0 }, RightKnee = { -10, 0, 0 }, RightAnkle = { 56, 0, 0 }, RootPos = { 0, -0.7, -0.5 } })
  C.A3 = { length = 0.44, guard = "epee", hands = { 1 },
    markers = { { 0.1, "TrailOn" }, { 0.15, "Hit" }, { 0.2, "TrailOff" }, { 0.22, "ComboWindow" } },
    move = { { 0.05, 0.15, 2.8 } },
    keys = { { 0, "hold", {} }, { 0.09, "smooth", A3w }, { 0.15, "snap", A3h }, { 0.23, "out", { RF = { 0.5, 1.45, -1.2, 0 }, RootPos = { 0, -0.65, -0.4 } } }, { 0.44, "smooth", "GUARD" } } }

  -- 4. TOURBILLON (finisseur) : on s'enroule à gauche, accroupi, la lame derrière ; puis un demi-tour et demi de toupie avec petit saut,
  -- la lame passe devant la cible au bout du tour. Racine cumulée : la dernière clé garde 344 (= -16) pour ne pas « dérouler » le tour.
  local function spin(psi, extra)
    local lag = 36
    return with(hips(psi, { 30, -6 }, { -20, 8 }), with({ RF = RH(psi + lag, 2.0, 1.45, 60), RB = BD(psi + lag + 6, 2, 0), LF = RH(psi + 120, 1.6, 1.3, 30),
      Waist = { -8, -10, 0 }, Neck = { 0, 10, 0 }, Lift = 0.5 }, extra or {}))
  end
  local A4k = { { 0, "hold", {} },
    { 0.16, "smooth", with(hips(96, { 40, -6 }, { -20, 8 }), { RF = RH(150, 1.9, 1.4, 40), RB = BD(150, 6, 0), LF = RH(200, 1.5, 1.3, 30), Waist = { -14, 20, 0 }, Neck = { 4, -20, 0 },
      LeftKnee = { -60, 0, 0 }, RightKnee = { -60, 0, 0 }, RootPos = { 0, -0.45, 0.1 } }) },
    { 0.2, "flat", spin(150) }, { 0.24, "flat", spin(205) }, { 0.28, "flat", spin(260) }, { 0.32, "flat", spin(310) },
    { 0.355, "snap", spin(324, { RF = RH(360, 2.1, 1.5, 40), RB = BD(0, 2, 0), LeftKnee = { -46, 0, 0 }, RightKnee = { -30, 0, 0 }, Lift = 0.3, RootPos = { 0, -0.2, -0.3 } }) },
    { 0.44, "out", with(hips(352, { 36, -6 }, { -22, 8 }), { RF = RH(410, 1.9, 1.4, 50), RB = BD(430, 0, 0), LF = RH(470, 1.5, 1.2, 30), Waist = { -8, 20, 0 }, Lift = 0, RootPos = { 0, -0.5, -0.2 } }) },
    { 0.8, "smooth", with(D.GUARDS.epee, { Root = { 0, 344, 0 }, LeftHip = { 26, -344, -6 }, RightHip = { -16, -344, 8 } }) } }
  C.A4 = { length = 0.8, guard = "epee", hands = { 1 }, sdt = 1 / 45,
    markers = { { 0.19, "TrailOn" }, { 0.355, "Hit" }, { 0.46, "TrailOff" }, { 0.5, "ComboWindow" } },
    move = { { 0.1, 0.34, 2.2 } },
    keys = A4k }

  -- Q · PASSE : on s'accroupit, la lame en arrière ; le Duelliste traverse la cible (invisible), réapparaît derrière elle et se retourne d'une coupe.
  C.QP = { length = 0.78, guard = "epee", hands = { 1 },
    markers = { { 0.1, "Blink" }, { 0.12, "Hit" }, { 0.3, "Appear" }, { 0.34, "TrailOn" }, { 0.44, "Hit2" }, { 0.54, "TrailOff" }, { 0.52, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.08, "smooth", with(hips(-40, { 30, -6 }, { -14, 8 }), { RF = { 1.1, 0.9, 0.5, 20 }, RB = BD(-3, 3, 0), LF = { -1.6, 1.3, -0.3, 30 }, Waist = { -28, -24, 0 }, Neck = { 6, 28, 0 },
        LeftKnee = { -70, 0, 0 }, RightKnee = { -60, 0, 0 }, RootPos = { 0, -0.5, 0.2 } }) },
      { 0.12, "snap", with(hips(-10, { 50, -6 }, { -30, 8 }), { RF = RH(0, 1.2, 1.2, 0), RB = BD(0, 0, 0), Waist = { -50, 0, 0 }, Neck = { 20, 0, 0 }, RootPos = { 0, -0.5, -0.6 } }) },
      { 0.3, "hold", with(hips(-180, { 36, -6 }, { -22, 8 }), { RF = RH(-140, 2.0, 1.2, 40), RB = BD(-140, 0, 0), LF = RH(-60, 1.5, 1.2, 30), Waist = { -22, 0, 0 }, Neck = { 0, 0, 0 },
        LeftKnee = { -60, 0, 0 }, RightKnee = { -50, 0, 0 }, RootPos = { 0, -0.45, 0 } }) },
      { 0.38, "flat", with(hips(-110, { 38, -6 }, { -22, 8 }), { RF = RH(-70, 2.0, 1.35, 50), RB = BD(-72, 2, 0), LF = RH(-10, 1.5, 1.2, 30), Waist = { -10, 0, 0 } }) },
      { 0.44, "snap", with(hips(-40, { 40, -6 }, { -24, 8 }), { RF = RH(-2, 2.0, 1.45, 40), RB = BD(0, 2, 0), LF = RH(60, 1.5, 1.2, 30), Waist = { -8, 12, 0 }, LeftKnee = { -50, 0, 0 }, RootPos = { 0, -0.3, -0.3 } }) },
      { 0.54, "out", with(hips(10, { 34, -6 }, { -20, 8 }), { RF = RH(52, 1.7, 1.45, 50), RB = BD(66, 0, 0), Waist = { -6, 24, 0 }, Neck = { 0, -20, 0 } }) },
      { 0.78, "smooth", "GUARD" } } }

  -- VOLÉE (après Q) : trois coupes serrées, qui ne laissent pas à la cible le temps de se relever.
  -- R1 CROIX : diagonale descendante de la droite vers la gauche.
  C.R1 = { length = 0.3, guard = "epee", hands = { 1 },
    markers = { { 0.07, "TrailOn" }, { 0.12, "Hit" }, { 0.18, "TrailOff" }, { 0.17, "ComboWindow" } },
    move = { { 0.03, 0.12, 1.2 } },
    keys = { { 0, "hold", {} },
      { 0.06, "smooth", with(hips(-30, { 28, -6 }, { -16, 8 }), { RF = RH(-50, 1.7, 2.5, 60), RB = BD(-70, 50, 0), LF = { -1.6, 1.5, 0.2, 30 }, Waist = { -2, -22, 0 }, Neck = { 0, 28, 0 }, RootPos = { 0, 0, 0.1 } }) },
      { 0.12, "snap", with(hips(6, { 38, -6 }, { -22, 8 }), { RF = RH(-6, 2.0, 1.6, 40), RB = BD(-4, -16, 0), LF = { -1.5, 1.1, -0.2, 30 }, Waist = { -14, 10, 0 }, Neck = { 0, -8, 0 }, LeftKnee = { -44, 0, 0 }, RootPos = { 0, -0.3, -0.25 } }) },
      { 0.18, "out", with(hips(26, { 36, -6 }, { -22, 8 }), { RF = RH(52, 1.7, 0.9, 50), RB = BD(68, -44, 0), Waist = { -12, 24, 0 }, Neck = { 0, -20, 0 } }) },
      { 0.3, "smooth", "GUARD" } } }
  -- R2 REMONTÉE : de la gauche basse vers la droite haute, revers.
  C.R2 = { length = 0.3, guard = "epee", hands = { 1 },
    markers = { { 0.07, "TrailOn" }, { 0.12, "Hit" }, { 0.18, "TrailOff" }, { 0.17, "ComboWindow" } },
    move = { { 0.03, 0.12, 1.2 } },
    keys = { { 0, "hold", {} },
      { 0.06, "smooth", with(hips(30, { 30, -6 }, { -16, 8 }), { RF = RH(58, 1.8, 0.55, 50), RB = BD(70, -50, 180), LF = { -0.8, 1.2, 0.2, 30 }, Waist = { -10, 22, 0 }, Neck = { 0, -26, 0 }, LeftKnee = { -50, 0, 0 }, RootPos = { 0, -0.25, 0.1 } }) },
      { 0.12, "snap", with(hips(-10, { 38, -6 }, { -22, 8 }), { RF = RH(4, 2.0, 1.4, 40), RB = BD(4, 14, 180), LF = { -1.5, 1.2, -0.2, 30 }, Waist = { -8, -10, 0 }, Neck = { 0, 10, 0 }, RootPos = { 0, -0.2, -0.25 } }) },
      { 0.18, "out", with(hips(-30, { 36, -6 }, { -22, 8 }), { RF = RH(-48, 1.6, 2.5, 60), RB = BD(-62, 58, 180), Waist = { -4, -26, 0 }, Neck = { 0, 28, 0 } }) },
      { 0.3, "smooth", "GUARD" } } }
  -- R3 FENDOIR (finisseur) : accroupi, puis bond et coupe verticale, lame jusqu'au sol.
  C.R3 = { length = 0.8, guard = "epee", hands = { 1 },
    markers = { { 0.23, "TrailOn" }, { 0.31, "Hit" }, { 0.31, "Slam" }, { 0.38, "TrailOff" }, { 0.46, "ComboWindow" } },
    move = { { 0.12, 0.31, 2.0 } },
    keys = { { 0, "hold", {} },
      { 0.14, "smooth", with(hips(-26, { 36, -6 }, { -14, 8 }), { RF = { 1.2, 0.9, 0.2, 20 }, RB = BD(-20, -20, 0), LF = { -1.6, 1.2, -0.1, 30 }, Waist = { -22, -16, 0 }, Neck = { 6, 22, 0 },
        LeftKnee = { -78, 0, 0 }, RightKnee = { -76, 0, 0 }, LeftAnkle = { 30, 0, 0 }, RightAnkle = { 40, 0, 0 }, RootPos = { 0, -0.7, 0.1 } }) },
      { 0.24, "flat", with(hips(0, { 20, -6 }, { 0, 8 }), { RF = { 0.5, 3.4, 0.2, 160 }, RB = BD(0, 74, 0), LF = { -1.2, 2.6, 0.2, 120 }, Waist = { 8, 0, 0 }, Neck = { -8, 0, 0 },
        LeftKnee = { -22, 0, 0 }, RightKnee = { -10, 0, 0 }, Lift = 1.0, RootPos = { 0, 0.2, -0.4 } }) },
      { 0.31, "snap", with(hips(0, { 58, -6 }, { -28, 8 }), { RF = { 0.25, 2.3, -1.5, 10 }, RB = BD(0, -42, 0), LF = { -0.7, 1.7, -0.9, 30 }, Waist = { -22, 0, 0 }, Neck = { 12, 0, 0 },
        LeftKnee = { -76, 0, 0 }, RightKnee = { -14, 0, 0 }, LeftAnkle = { 24, 0, 0 }, RightAnkle = { 54, 0, 0 }, Lift = 0, RootPos = { 0, -0.65, -0.5 } }) },
      { 0.48, "out", { RF = { 0.25, 1.3, -1.7, 10 }, RB = BD(0, -18, 0) } },
      { 0.8, "smooth", "GUARD" } } }

  -- E · ÉVENTAIL (clip EV) : trois coupes en un souffle sans bouger de place (droite->gauche, revers, grande diagonale).
  C.EV = { length = 0.85, guard = "epee", hands = { 1 },
    markers = { { 0.07, "TrailOn" }, { 0.11, "Hit" }, { 0.18, "TrailOff" }, { 0.2, "TrailOn" }, { 0.22, "Hit2" }, { 0.29, "TrailOff" }, { 0.34, "TrailOn" }, { 0.4, "Hit3" }, { 0.5, "TrailOff" }, { 0.56, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.06, "smooth", A1w }, { 0.11, "snap", A1h }, { 0.17, "out", A1e },
      { 0.22, "snap", A2h }, { 0.28, "out", A2e },
      { 0.33, "smooth", with(hips(-30, { 28, -6 }, { -16, 8 }), { RF = RH(-50, 1.7, 2.5, 60), RB = BD(-70, 50, 0), LF = { -1.6, 1.5, 0.2, 30 }, Waist = { -2, -22, 0 }, Neck = { 0, 28, 0 } }) },
      { 0.4, "snap", with(hips(6, { 44, -6 }, { -22, 8 }), { RF = RH(-4, 2.0, 1.6, 40), RB = BD(-3, -24, 0), LF = { -1.5, 1.1, -0.2, 30 }, Waist = { -16, 10, 0 }, Neck = { 0, -8, 0 }, LeftKnee = { -56, 0, 0 }, RootPos = { 0, -0.4, -0.25 } }) },
      { 0.47, "out", with(hips(28, { 36, -6 }, { -22, 8 }), { RF = RH(55, 1.6, 0.9, 50), RB = BD(70, -45, 0), Waist = { -12, 24, 0 } }) },
      { 0.85, "smooth", "GUARD" } } }

  -- F · FENTE VOLANTE (clip EF) : l'estoc de loin, tout le corps lancé dans la lame (la poussée est allongée jusqu'à 8 studs).
  C.EF = { length = 0.52, guard = "epee", hands = { 1 },
    markers = { { 0.1, "TrailOn" }, { 0.18, "Hit" }, { 0.24, "TrailOff" }, { 0.28, "ComboWindow" } },
    move = { { 0.05, 0.2, 3.5 } },
    keys = { { 0, "hold", {} },
      { 0.1, "smooth", with(hips(-34, { 24, -6 }, { -10, 8 }), { RF = { 1.0, 1.05, 0.3, 30 }, RB = BD(-4, 6, 0), LF = { -1.7, 1.5, -0.3, 20 }, Waist = { -10, -24, 0 }, Neck = { 0, 30, 0 },
        LeftKnee = { -56, 0, 0 }, RightKnee = { -50, 0, 0 }, RootPos = { 0, -0.35, 0.3 } }) },
      { 0.18, "snap", with(hips(-6, { 70, -8 }, { -36, 8 }), { RF = { 0.4, 1.35, -1.5, 0 }, RB = BD(-1, 1, 0), LF = { -1.4, 1.8, 0.6, 40 }, Waist = { -26, 10, 0 }, Neck = { 6, -14, 0 },
        LeftKnee = { -86, 0, 0 }, LeftAnkle = { 26, 0, 0 }, RightKnee = { -8, 0, 0 }, RightAnkle = { 58, 0, 0 }, Lift = 0.25, RootPos = { 0, -0.7, -0.5 } }) },
      { 0.27, "out", { RF = { 0.45, 1.35, -1.3, 0 }, Lift = 0 } },
      { 0.52, "smooth", "GUARD" } } }

  -- ESPACE · PAS DE CÔTÉ : accroupi, la lame basse en arrière ; la poussée est faite par le code. Puis RIPOSTE : revers montant.
  C.EDG = { length = 0.42, guard = "epee", hands = { 1 },
    markers = { { 0.3, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.08, "snap", with(hips(-10, { 40, -8 }, { -30, 8 }), { RF = RH(-30, 1.5, 0.9, 20), RB = BD(-40, -12, 0), LF = { -1.3, 1.5, -0.3, 30 }, Waist = { -30, -4, 0 }, Neck = { 22, 10, 0 },
        LeftKnee = { -70, 0, 0 }, RightKnee = { -50, 0, 0 }, LeftAnkle = { 26, 0, 0 }, RightAnkle = { 40, 0, 0 }, RootPos = { 0, -0.6, 0 } }) },
      { 0.24, "flat", { Waist = { -24, -4, 0 } } },
      { 0.42, "smooth", "GUARD" } } }
  C.EC = { length = 0.4, guard = "epee", hands = { 1 },
    markers = { { 0.06, "TrailOn" }, { 0.12, "Hit" }, { 0.19, "TrailOff" }, { 0.2, "ComboWindow" } },
    move = { { 0.02, 0.12, 2.0 } },
    keys = { { 0, "hold", {} },
      { 0.05, "smooth", with(hips(34, { 34, -6 }, { -18, 8 }), { RF = RH(62, 1.8, 0.55, 50), RB = BD(72, -50, 180), LF = { -0.8, 1.2, 0.2, 30 }, Waist = { -14, 24, 0 }, Neck = { 0, -26, 0 }, LeftKnee = { -60, 0, 0 }, RootPos = { 0, -0.4, 0.1 } }) },
      { 0.12, "snap", with(hips(-12, { 44, -6 }, { -24, 8 }), { RF = RH(4, 2.0, 1.4, 40), RB = BD(4, 16, 180), LF = { -1.5, 1.2, -0.2, 30 }, Waist = { -10, -12, 0 }, Neck = { 0, 12, 0 }, RootPos = { 0, -0.3, -0.4 } }) },
      { 0.19, "out", with(hips(-34, { 38, -6 }, { -22, 8 }), { RF = RH(-48, 1.6, 2.5, 60), RB = BD(-62, 58, 180), Waist = { -4, -26, 0 }, Neck = { 0, 30, 0 } }) },
      { 0.4, "smooth", "GUARD" } } }

  ------------------------------------------------------------------ SUITES APRÈS LE FINISSEUR (E : coups lourds, F : contournement)
  -- E · LOURDS : trois coups plus lents et plus appuyés, qui ne laissent pas partir la cible. Coup de garde, grande taille, lame montante.
  C.H1 = { length = 0.36, guard = "epee", hands = { 1 },
    markers = { { 0.06, "TrailOn" }, { 0.11, "Hit" }, { 0.16, "TrailOff" }, { 0.2, "ComboWindow" } },
    move = { { 0.02, 0.1, 0.8 } },
    keys = { { 0, "hold", {} },
      { 0.06, "smooth", with(hips(-20, { 30, -6 }, { -14, 8 }), { RF = { 1.1, 1.3, -0.1, 40 }, RB = BD(-10, 70, 0), LF = { -1.5, 1.4, 0.2, 30 }, Waist = { -6, -14, 0 }, RootPos = { 0, -0.15, 0.05 } }) },
      { 0.11, "snap", with(hips(10, { 44, -6 }, { -24, 8 }), { RF = { 0.5, 1.5, -1.7, 30 }, RB = BD(-4, 62, 0), Waist = { -16, 10, 0 }, LeftKnee = { -50, 0, 0 }, RootPos = { 0, -0.3, -0.35 } }) },
      { 0.17, "out", { RF = { 0.5, 1.5, -1.5, 30 } } },
      { 0.36, "smooth", "GUARD" } } }
  C.H2 = { length = 0.55, guard = "epee", hands = { 1 },
    markers = { { 0.12, "TrailOn" }, { 0.2, "Hit" }, { 0.28, "TrailOff" }, { 0.3, "ComboWindow" } },
    move = { { 0.08, 0.2, 1.6 } },
    keys = { { 0, "hold", {} },
      { 0.12, "smooth", with(hips(-48, { 34, -6 }, { -16, 8 }), { RF = RH(-110, 1.9, 1.9, 60), RB = BD(-120, 25, 0), LF = { -1.3, 1.5, 0.5, 30 }, Waist = { -6, -34, 0 }, Neck = { 0, 40, 0 },
        LeftKnee = { -56, 0, 0 }, RightKnee = { -52, 0, 0 }, RootPos = { 0, -0.35, 0.2 } }) },
      { 0.2, "snap", with(hips(14, { 50, -6 }, { -28, 8 }), { RF = RH(-8, 2.0, 1.4, 40), RB = BD(-5, -6, 0), LF = { -1.6, 1.1, -0.2, 30 }, Waist = { -12, 16, 0 }, Neck = { 0, -14, 0 },
        LeftKnee = { -70, 0, 0 }, RootPos = { 0, -0.5, -0.4 } }) },
      { 0.29, "out", with(hips(50, { 46, -6 }, { -26, 8 }), { RF = RH(88, 1.6, 1.1, 50), RB = BD(100, -10, 0), Waist = { -8, 38, 0 } }) },
      { 0.55, "smooth", "GUARD" } } }
  C.H3 = { length = 0.8, guard = "epee", hands = { 1 },
    markers = { { 0.2, "TrailOn" }, { 0.3, "Hit" }, { 0.4, "TrailOff" }, { 0.46, "ComboWindow" } },
    move = { { 0.1, 0.3, 1.8 } },
    keys = { { 0, "hold", {} },
      { 0.16, "smooth", with(hips(30, { 40, -6 }, { -14, 8 }), { RF = RH(70, 1.8, 0.3, 50), RB = BD(80, -60, 0), LF = { -0.8, 1.2, 0.2, 30 }, Waist = { -24, 22, 0 }, Neck = { 4, -24, 0 },
        LeftKnee = { -80, 0, 0 }, RightKnee = { -76, 0, 0 }, RootPos = { 0, -0.7, 0.2 } }) },
      { 0.3, "snap", with(hips(-8, { 52, -6 }, { -24, 8 }), { RF = RH(4, 2.0, 1.4, 40), RB = BD(3, 22, 0), LF = { -1.4, 1.3, -0.2, 30 }, Waist = { -10, -8, 0 }, Neck = { 0, 6, 0 },
        LeftKnee = { -60, 0, 0 }, RightKnee = { -20, 0, 0 }, Lift = 0.3, RootPos = { 0, -0.35, -0.4 } }) },
      { 0.42, "out", with(hips(-30, { 20, -6 }, { 0, 8 }), { RF = RH(-30, 1.4, 3.0, 150), RB = BD(-40, 72, 0), LF = { -1.2, 2.6, 0, 120 }, Waist = { 6, -24, 0 }, LeftKnee = { -20, 0, 0 }, RightKnee = { -20, 0, 0 }, Lift = 1.0 }) },
      { 0.8, "smooth", "GUARD" } } }
  -- F · CONTOURNEMENT : trois coups qui tournent autour de la cible (le héros glisse sur le côté pendant l'armement).
  C.M1 = { length = 0.3, guard = "epee", hands = { 1 },
    markers = { { 0.05, "TrailOn" }, { 0.1, "Hit" }, { 0.15, "TrailOff" }, { 0.16, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.05, "smooth", with(hips(-30, { 36, -6 }, { -14, 8 }), { RF = RH(-72, 1.9, 1.0, 50), RB = BD(-80, -6, 0), LF = { -1.5, 1.0, 0.4, 30 }, Waist = { -24, -24, 0 }, Neck = { 6, 30, 0 },
        LeftKnee = { -60, 0, 0 }, RightKnee = { -56, 0, 0 }, RootPos = { 0, -0.5, 0.1 } }) },
      { 0.1, "snap", with(hips(8, { 46, -6 }, { -24, 8 }), { RF = RH(-5, 2.0, 1.1, 40), RB = BD(-3, 0, 0), Waist = { -26, 10, 0 }, Neck = { 0, -10, 0 }, RootPos = { 0, -0.55, -0.2 } }) },
      { 0.16, "out", with(hips(32, { 40, -6 }, { -22, 8 }), { RF = RH(60, 1.7, 1.0, 50), RB = BD(76, -10, 0), Waist = { -20, 28, 0 } }) },
      { 0.3, "smooth", "GUARD" } } }
  C.M2 = { length = 0.3, guard = "epee", hands = { 1 },
    markers = { { 0.05, "TrailOn" }, { 0.1, "Hit" }, { 0.16, "TrailOff" }, { 0.16, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.05, "smooth", with(hips(30, { 34, -6 }, { -16, 8 }), { RF = RH(72, 1.7, 2.3, 50), RB = BD(82, 15, 180), LF = { -0.8, 1.4, 0.2, 30 }, Waist = { -6, 24, 0 }, Neck = { 0, -28, 0 }, RootPos = { 0, -0.15, 0.1 } }) },
      { 0.1, "snap", with(hips(-12, { 44, -6 }, { -22, 8 }), { RF = RH(5, 2.0, 2.0, 40), RB = BD(4, 6, 180), Waist = { -10, -12, 0 }, Neck = { 0, 12, 0 }, RootPos = { 0, -0.2, -0.2 } }) },
      { 0.16, "out", with(hips(-36, { 38, -6 }, { -22, 8 }), { RF = RH(-66, 1.7, 2.2, 50), RB = BD(-80, 12, 180), Waist = { -6, -30, 0 } }) },
      { 0.3, "smooth", "GUARD" } } }
  C.M3 = { length = 0.75, guard = "epee", hands = { 1 },
    markers = { { 0.22, "TrailOn" }, { 0.3, "Hit" }, { 0.35, "TrailOff" }, { 0.42, "ComboWindow" } },
    move = { { 0.16, 0.3, 2.2 } },
    keys = { { 0, "hold", {} },
      { 0.16, "smooth", with(hips(-52, { 30, -6 }, { -10, 8 }), { RF = { 1.0, 1.05, 0.3, 30 }, RB = BD(-4, 6, 0), LF = { -1.7, 1.5, -0.3, 20 }, Waist = { -8, -30, 0 }, Neck = { 0, 36, 0 },
        LeftKnee = { -56, 0, 0 }, RightKnee = { -50, 0, 0 }, RootPos = { 0, -0.4, 0.35 } }) },
      { 0.3, "snap", with(hips(24, { 70, -8 }, { -36, 8 }), { RF = { 0.3, 1.4, -1.5, 0 }, RB = BD(2, 2, 0), LF = { -1.4, 1.8, 0.6, 40 }, Waist = { -24, 20, 0 }, Neck = { 6, -26, 0 },
        LeftKnee = { -86, 0, 0 }, LeftAnkle = { 26, 0, 0 }, RightKnee = { -8, 0, 0 }, RightAnkle = { 58, 0, 0 }, RootPos = { 0, -0.7, -0.55 } }) },
      { 0.42, "out", { RF = { 0.35, 1.4, -1.3, 0 } } },
      { 0.75, "smooth", "GUARD" } } }

  ------------------------------------------------------------------ PHRASÉ
  -- Base « ta-ta… TAA… BOUM » : taille et revers serrés (sans respirer), l'estoc se retire à vue avant de partir,
  -- le tourbillon s'enroule (tenue) puis reste sur son geste après la touche.
  local pause, tempo = D.pause, D.tempo
  tempo(C.A1, 1.1)
  tempo(C.A2, 1.1)
  pause(C.A3, 0.09, 0.07)
  pause(C.A4, 0.16, 0.12)
  pause(C.A4, 0.355, 0.08)
  -- Volée « ta-ta-tac… FENDS » : deux coupes encore plus serrées, puis le Fendoir s'arme à bout de bras avant de tomber.
  tempo(C.R1, 1.15)
  tempo(C.R2, 1.15)
  pause(C.R3, 0.24, 0.12)
  pause(C.R3, 0.31, 0.1)
  -- Éventail : la grande diagonale finale s'arme une demi-seconde plus haut ; la fente se retire avant de partir.
  pause(C.EV, 0.33, 0.06)
  pause(C.EF, 0.1, 0.08)
  -- Lourds « toc … TAAC … FENDS » : la garde frappe sec, la taille s'arme loin, la lame montante part de très bas.
  pause(C.H2, 0.12, 0.08)
  pause(C.H3, 0.16, 0.1)
  pause(C.H3, 0.42, 0.08)
  -- Contournement « ssst-ssst … PIQUE » : deux coupes glissées sans respirer, l'estoc de flanc se retire à vue.
  pause(C.M3, 0.16, 0.08)
  pause(C.M3, 0.3, 0.06)
end
