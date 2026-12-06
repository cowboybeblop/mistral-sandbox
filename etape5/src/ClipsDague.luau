-- ClipsDague : la Lame courte (deux dagues). Style : nerveux, bas, très rapide. Coups courts qui se suivent presque sans pause,
-- trajets en arcs serrés, le corps ne s'arrête jamais complètement. Les temps forts viennent du tour sur soi.
-- Clic : Entaille (D), Contre-entaille (G), Croix (les deux), Pirouette (finisseur à deux touches).
-- Q Pas de l'ombre (se téléporte derrière la cible, ou vers la dague plantée) puis Rafale : Estoc D, Estoc G, Bond. E Lancer (dague plantée).
-- F Lotus (tourbillon de dagues, plusieurs touches). Espace Roulade, puis Contre.
return function(D)
  local H = D.helpers
  local with, hips, RH, BD = H.with, H.hips, H.RH, H.BD
  local C = D.clips
  local G = D.GUARDS.dague

  -- 1. ENTAILLE : la dague droite fouette de la droite vers la gauche, en passant devant le menton ; on avance dans le coup.
  C.D1 = { length = 0.28, guard = "dague", hands = { 1 },
    markers = { { 0.06, "TrailOn" }, { 0.1, "Hit" }, { 0.15, "TrailOff" }, { 0.15, "ComboWindow" } },
    move = { { 0.03, 0.1, 1.5 } },
    keys = { { 0, "hold", {} },
      { 0.06, "smooth", with(hips(-26, { 36, -6 }, { -14, 8 }), { RF = RH(-72, 1.5, 1.35, 40), RB = BD(-76, 4, 0), Waist = { -16, -22, 0 }, Neck = { 6, 30, 0 }, RootPos = { 0, -0.35, 0.05 } }) },
      { 0.1, "snap", with(hips(14, { 44, -6 }, { -24, 8 }), { RF = RH(-6, 1.9, 1.4, 30), RB = BD(-5, 2, 0), Waist = { -20, 10, 0 }, Neck = { 6, -10, 0 }, LeftKnee = { -56, 0, 0 }, RootPos = { 0, -0.5, -0.2 } }) },
      { 0.15, "out", with(hips(34, { 40, -6 }, { -22, 8 }), { RF = RH(52, 1.5, 1.3, 40), RB = BD(62, 0, 0), Waist = { -14, 26, 0 }, Neck = { 6, -22, 0 } }) },
      { 0.28, "smooth", "GUARD" } } }

  -- 2. CONTRE-ENTAILLE : la dague gauche répond, de la gauche vers la droite ; le corps se rouvre dans l'autre sens.
  C.D2 = { length = 0.28, guard = "dague", hands = { -1 },
    markers = { { 0.06, "TrailOn" }, { 0.1, "Hit" }, { 0.15, "TrailOff" }, { 0.15, "ComboWindow" } },
    move = { { 0.03, 0.1, 1.5 } },
    keys = { { 0, "hold", {} },
      { 0.06, "smooth", with(hips(26, { 36, -6 }, { -14, 8 }), { LF = RH(72, 1.5, 1.35, 40), LB = BD(76, 4, 0), Waist = { -16, 22, 0 }, Neck = { 6, -30, 0 }, RootPos = { 0, -0.35, 0.05 } }) },
      { 0.1, "snap", with(hips(-14, { 44, -6 }, { -24, 8 }), { LF = RH(6, 1.9, 1.4, 30), LB = BD(5, 2, 0), Waist = { -20, -10, 0 }, Neck = { 6, 10, 0 }, LeftKnee = { -56, 0, 0 }, RootPos = { 0, -0.5, -0.2 } }) },
      { 0.15, "out", with(hips(-34, { 40, -6 }, { -22, 8 }), { LF = RH(-52, 1.5, 1.3, 40), LB = BD(-62, 0, 0), Waist = { -14, -26, 0 }, Neck = { 6, 22, 0 } }) },
      { 0.28, "smooth", "GUARD" } } }

  -- 3. CROIX : les deux dagues partent hautes et écartées, se croisent devant la poitrine (deux rubans qui se coupent).
  C.D3 = { length = 0.34, guard = "dague", hands = { 1, -1 },
    markers = { { 0.07, "TrailOn" }, { 0.12, "Hit" }, { 0.18, "TrailOff" }, { 0.18, "ComboWindow" } },
    move = { { 0.04, 0.12, 1.5 } },
    keys = { { 0, "hold", {} },
      { 0.07, "smooth", with(hips(0, { 36, -6 }, { -16, 8 }), { RF = { 2.1, 2.6, -0.4, 60 }, RB = BD(-60, 45, 0), LF = { -2.1, 2.6, -0.4, 60 }, LB = BD(60, 45, 0), Waist = { -6, 0, 0 }, Neck = { 0, 0, 0 },
        LeftKnee = { -56, 0, 0 }, RightKnee = { -50, 0, 0 }, RootPos = { 0, -0.4, 0.1 } }) },
      { 0.12, "snap", { RF = { -0.5, 1.5, -1.7, 20 }, RB = BD(18, -18, 0), LF = { 0.5, 1.5, -1.7, 20 }, LB = BD(-18, -18, 0), Waist = { -24, 0, 0 }, Neck = { 8, 0, 0 },
        LeftKnee = { -64, 0, 0 }, RightKnee = { -30, 0, 0 }, RootPos = { 0, -0.55, -0.3 } } },
      { 0.18, "out", { RF = { -1.3, 1.0, -1.6, 30 }, RB = BD(36, -30, 0), LF = { 1.3, 1.0, -1.6, 30 }, LB = BD(-36, -30, 0) } },
      { 0.34, "smooth", "GUARD" } } }

  -- 4. PIROUETTE (finisseur) : accroupi, les lames croisées devant ; un tour complet les bras en croix : la dague droite touche à la première
  -- passe, la gauche à la seconde (la plus forte). Racine cumulée : la dernière clé garde 350 (= -10).
  local function whirl(psi, extra)
    return with(hips(psi, { 36, -6 }, { -20, 8 }), with({ RF = RH(psi - 80, 2.2, 1.45, 40), RB = BD(psi - 80, 0, 0), LF = RH(psi + 80, 2.2, 1.45, 40), LB = BD(psi + 80, 0, 0),
      Waist = { -10, 0, 0 }, Neck = { 0, 0, 0 }, Lift = 0.35 }, extra or {}))
  end
  C.D4 = { length = 0.66, guard = "dague", hands = { 1, -1 }, sdt = 1 / 45,
    markers = { { 0.18, "TrailOn" }, { 0.245, "Hit" }, { 0.395, "Hit2" }, { 0.48, "TrailOff" }, { 0.5, "ComboWindow" } },
    move = { { 0.12, 0.3, 1.8 } },
    keys = { { 0, "hold", {} },
      { 0.14, "smooth", with(hips(-20, { 40, -6 }, { -18, 8 }), { RF = { 0.4, 1.3, -1.2, 40 }, RB = BD(30, 10, 0), LF = { -0.4, 1.3, -1.2, 40 }, LB = BD(-30, 10, 0), Waist = { -24, -10, 0 }, Neck = { 8, 10, 0 },
        LeftKnee = { -70, 0, 0 }, RightKnee = { -66, 0, 0 }, RootPos = { 0, -0.6, 0.1 } }) },
      { 0.18, "flat", whirl(20) }, { 0.22, "flat", whirl(60) }, { 0.245, "flat", whirl(80) }, { 0.28, "flat", whirl(130) }, { 0.32, "flat", whirl(180) },
      { 0.36, "flat", whirl(230) }, { 0.395, "snap", whirl(280, { LeftKnee = { -50, 0, 0 } }) }, { 0.44, "flat", whirl(330, { Lift = 0.15 }) },
      { 0.48, "out", with(hips(350, { 38, -6 }, { -22, 8 }), { RF = G.RF, RB = G.RB, LF = G.LF, LB = G.LB, Waist = { -18, -4, 0 }, Neck = { 8, 14, 0 }, Lift = 0, RootPos = { 0, -0.5, -0.1 } }) },
      { 0.66, "smooth", with(G, { Root = { 0, 350, 0 }, LeftHip = { 34, -350, -8 }, RightHip = { -20, -350, 10 } }) } } }

  -- Q · PAS DE L'OMBRE : on se ramasse, on disparaît ; réapparition derrière la cible, dos tourné, puis un tour sur soi, dagues en croix.
  C.QS = { length = 0.7, guard = "dague", hands = { 1, -1 },
    markers = { { 0.09, "Blink" }, { 0.1, "Hit" }, { 0.26, "Appear" }, { 0.3, "TrailOn" }, { 0.4, "Hit2" }, { 0.48, "TrailOff" }, { 0.46, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.07, "smooth", with(hips(-24, { 40, -6 }, { -18, 8 }), { RF = { 1.0, 0.8, 0.3, 20 }, RB = BD(-3, 0, 0), LF = { -1.0, 0.8, 0.3, 20 }, LB = BD(3, 0, 0), Waist = { -30, -16, 0 }, Neck = { 8, 20, 0 },
        LeftKnee = { -76, 0, 0 }, RightKnee = { -70, 0, 0 }, RootPos = { 0, -0.6, 0.2 } }) },
      { 0.1, "snap", with(hips(0, { 50, -6 }, { -30, 8 }), { Waist = { -50, 0, 0 }, Neck = { 20, 0, 0 }, RootPos = { 0, -0.5, -0.6 } }) },
      { 0.26, "hold", with(hips(-180, { 40, -6 }, { -20, 8 }), { RF = RH(-120, 2.1, 1.3, 40), RB = BD(-120, 0, 0), LF = RH(-60, 2.1, 1.3, 40), LB = BD(-60, 0, 0), Waist = { -22, 0, 0 }, Neck = { 0, 0, 0 },
        LeftKnee = { -64, 0, 0 }, RightKnee = { -56, 0, 0 }, RootPos = { 0, -0.5, 0 } }) },
      { 0.34, "flat", with(hips(-100, { 40, -6 }, { -22, 8 }), { RF = RH(-70, 2.2, 1.4, 40), RB = BD(-70, 0, 0), LF = RH(80, 2.2, 1.4, 40), LB = BD(80, 0, 0), Waist = { -12, 0, 0 } }) },
      { 0.4, "snap", with(hips(-30, { 44, -6 }, { -24, 8 }), { RF = { -0.4, 1.5, -1.8, 20 }, RB = BD(14, -10, 0), LF = { 0.4, 1.5, -1.8, 20 }, LB = BD(-14, -10, 0), Waist = { -18, 0, 0 }, Neck = { 6, 0, 0 },
        LeftKnee = { -60, 0, 0 }, RootPos = { 0, -0.4, -0.3 } }) },
      { 0.48, "out", with(hips(0, { 36, -6 }, { -22, 8 }), { RF = { -1.1, 1.1, -1.7, 30 }, RB = BD(30, -20, 0), LF = { 1.1, 1.1, -1.7, 30 }, LB = BD(-30, -20, 0) }) },
      { 0.7, "smooth", "GUARD" } } }

  -- RAFALE (après Q) : deux estocs en un battement, puis un bond par-dessus la cible, les deux lames plantées vers le bas.
  -- G1 ESTOC DROIT
  C.G1 = { length = 0.24, guard = "dague", hands = { 1 },
    markers = { { 0.05, "TrailOn" }, { 0.08, "Hit" }, { 0.12, "TrailOff" }, { 0.12, "ComboWindow" } },
    move = { { 0.02, 0.08, 1.4 } },
    keys = { { 0, "hold", {} },
      { 0.05, "smooth", with(hips(-24, { 36, -6 }, { -14, 8 }), { RF = { 1.2, 1.15, -0.2, 30 }, RB = BD(-6, 6, 0), Waist = { -18, -18, 0 }, Neck = { 6, 26, 0 }, RootPos = { 0, -0.4, 0.1 } }) },
      { 0.08, "snap", with(hips(10, { 46, -6 }, { -24, 8 }), { RF = { 0.5, 1.5, -1.95, 10 }, RB = BD(-2, 2, 0), Waist = { -22, 12, 0 }, Neck = { 6, -12, 0 }, LeftKnee = { -58, 0, 0 }, RootPos = { 0, -0.5, -0.3 } }) },
      { 0.13, "out", { RF = { 0.55, 1.5, -1.8, 10 } } },
      { 0.24, "smooth", "GUARD" } } }
  -- G2 ESTOC GAUCHE
  C.G2 = { length = 0.24, guard = "dague", hands = { -1 },
    markers = { { 0.05, "TrailOn" }, { 0.08, "Hit" }, { 0.12, "TrailOff" }, { 0.12, "ComboWindow" } },
    move = { { 0.02, 0.08, 1.4 } },
    keys = { { 0, "hold", {} },
      { 0.05, "smooth", with(hips(24, { 36, -6 }, { -14, 8 }), { LF = { -1.2, 1.15, -0.2, 30 }, LB = BD(6, 6, 0), Waist = { -18, 18, 0 }, Neck = { 6, -26, 0 }, RootPos = { 0, -0.4, 0.1 } }) },
      { 0.08, "snap", with(hips(-10, { 46, -6 }, { -24, 8 }), { LF = { -0.5, 1.5, -1.95, 10 }, LB = BD(2, 2, 0), Waist = { -22, -12, 0 }, Neck = { 6, 12, 0 }, LeftKnee = { -58, 0, 0 }, RootPos = { 0, -0.5, -0.3 } }) },
      { 0.13, "out", { LF = { -0.55, 1.5, -1.8, 10 } } },
      { 0.24, "smooth", "GUARD" } } }
  -- G3 BOND (finisseur) : accroupi, saut par-dessus la cible, les deux lames plantées vers le bas à l'arrivée.
  C.G3 = { length = 0.78, guard = "dague", hands = { 1, -1 },
    markers = { { 0.2, "TrailOn" }, { 0.3, "Hit" }, { 0.3, "Slam" }, { 0.38, "TrailOff" }, { 0.46, "ComboWindow" } },
    move = { { 0.1, 0.3, 2.6 } },
    keys = { { 0, "hold", {} },
      { 0.12, "smooth", with(hips(-14, { 40, -6 }, { -16, 8 }), { RF = { 1.0, 0.8, 0.4, 20 }, RB = BD(-4, 0, 0), LF = { -1.0, 0.8, 0.4, 20 }, LB = BD(4, 0, 0), Waist = { -26, -10, 0 }, Neck = { 8, 14, 0 },
        LeftKnee = { -80, 0, 0 }, RightKnee = { -76, 0, 0 }, RootPos = { 0, -0.7, 0.1 } }) },
      { 0.22, "flat", with(hips(0, { 20, -6 }, { 0, 8 }), { RF = { 0.6, 3.1, -0.2, 150 }, RB = BD(0, 72, 0), LF = { -0.6, 3.1, -0.2, 150 }, LB = BD(0, 72, 0), Waist = { 6, 0, 0 }, Neck = { -6, 0, 0 },
        LeftKnee = { -24, 0, 0 }, RightKnee = { -12, 0, 0 }, Lift = 1.1, RootPos = { 0, 0.2, -0.4 } }) },
      { 0.3, "snap", with(hips(0, { 56, -6 }, { -26, 8 }), { RF = { 0.4, 2.0, -1.8, 10 }, RB = BD(4, -52, 0), LF = { -0.4, 2.0, -1.8, 10 }, LB = BD(-4, -52, 0), Waist = { -24, 0, 0 }, Neck = { 12, 0, 0 },
        LeftKnee = { -76, 0, 0 }, RightKnee = { -16, 0, 0 }, Lift = 0, RootPos = { 0, -0.65, -0.5 } }) },
      { 0.48, "out", { RF = { 0.4, 1.2, -1.8, 10 }, RB = BD(4, -30, 0), LF = { -0.4, 1.2, -1.8, 10 }, LB = BD(-4, -30, 0) } },
      { 0.78, "smooth", "GUARD" } } }

  -- E · LANCER : la dague droite part d'un fouetté du bras, vers la cible ; elle se plante au sol et y reste.
  C.T1 = { length = 0.5, guard = "dague", hands = { 1 },
    markers = { { 0.14, "Throw" }, { 0.3, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.08, "smooth", with(hips(-40, { 34, -6 }, { -14, 8 }), { RF = RH(-110, 1.8, 2.0, 60), RB = BD(-120, 50, 0), Waist = { -8, -30, 0 }, Neck = { 4, 36, 0 }, RootPos = { 0, -0.3, 0.1 } }) },
      { 0.14, "snap", with(hips(12, { 44, -6 }, { -22, 8 }), { RF = RH(0, 2.3, 1.6, 10), RB = BD(0, 4, 0), Waist = { -18, 14, 0 }, Neck = { 6, -14, 0 }, LeftKnee = { -56, 0, 0 }, RootPos = { 0, -0.45, -0.2 } }) },
      { 0.22, "out", { RF = RH(14, 2.0, 1.5, 20) } },
      { 0.5, "smooth", "GUARD" } } }

  -- F · LOTUS : deux tours complets, bras en croix, le sol se creuse de lignes ; une touche tous les 90°.
  local lot = { { 0, "hold", {} },
    { 0.14, "smooth", with(hips(-20, { 40, -6 }, { -18, 8 }), { RF = RH(-100, 2.0, 1.45, 40), RB = BD(-100, 0, 0), LF = RH(100, 2.0, 1.45, 40), LB = BD(100, 0, 0), Waist = { -22, -10, 0 }, Neck = { 8, 10, 0 },
      LeftKnee = { -66, 0, 0 }, RightKnee = { -62, 0, 0 }, RootPos = { 0, -0.5, 0.1 } }) } }
  local markers = { { 0.2, "TrailOn" } }
  for i = 0, 8 do
    local t = 0.2 + 0.085 * i
    lot[#lot + 1] = { t, "flat", whirl(-20 + 90 * i, { Lift = 0.55, RF = RH(-20 + 90 * i - 80, 2.4, 1.5, 40), LF = RH(-20 + 90 * i + 80, 2.4, 1.5, 40), RB = BD(-20 + 90 * i - 80, 0, 0), LB = BD(-20 + 90 * i + 80, 0, 0) }) }
    if i >= 1 and i <= 6 then markers[#markers + 1] = { t, i == 1 and "Hit" or ("Hit" .. i) } end
  end
  lot[#lot + 1] = { 1.0, "out", with(hips(700, { 38, -6 }, { -22, 8 }), { RF = G.RF, RB = G.RB, LF = G.LF, LB = G.LB, Waist = { -18, -4, 0 }, Neck = { 8, 14, 0 }, Lift = 0, RootPos = { 0, -0.5, -0.1 } }) }
  lot[#lot + 1] = { 1.25, "smooth", with(G, { Root = { 0, 710, 0 }, LeftHip = { 34, -710, -8 }, RightHip = { -20, -710, 10 } }) }
  markers[#markers + 1] = { 0.98, "TrailOff" }
  markers[#markers + 1] = { 1.05, "ComboWindow" }
  C.DF = { length = 1.25, guard = "dague", hands = { 1, -1 }, sdt = 1 / 30, markers = markers, keys = lot }

  -- ESPACE · ROULADE : tout bas, les dagues ramenées ; la poussée est faite par le code. Puis CONTRE : deux estocs montants, droite puis gauche.
  C.DDG = { length = 0.4, guard = "dague", hands = { 1 },
    markers = { { 0.28, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.08, "snap", with(hips(-14, { 46, -8 }, { -30, 8 }), { RF = { 0.6, 0.9, -0.8, 20 }, RB = BD(-10, -10, 0), LF = { -0.6, 0.9, -0.8, 20 }, LB = BD(10, -10, 0), Waist = { -40, -4, 0 }, Neck = { 28, 10, 0 },
        LeftKnee = { -84, 0, 0 }, RightKnee = { -64, 0, 0 }, LeftAnkle = { 28, 0, 0 }, RightAnkle = { 40, 0, 0 }, RootPos = { 0, -0.9, 0 } }) },
      { 0.22, "flat", { Waist = { -34, -4, 0 } } },
      { 0.4, "smooth", "GUARD" } } }
  C.DC = { length = 0.42, guard = "dague", hands = { 1, -1 },
    markers = { { 0.04, "TrailOn" }, { 0.09, "Hit" }, { 0.16, "Hit2" }, { 0.22, "TrailOff" }, { 0.22, "ComboWindow" } },
    move = { { 0.0, 0.08, 2.4 } },
    keys = { { 0, "hold", {} },
      { 0.04, "smooth", with(hips(-24, { 40, -6 }, { -16, 8 }), { RF = { 1.2, 0.8, 0.0, 30 }, RB = BD(-10, -10, 0), Waist = { -26, -16, 0 }, Neck = { 8, 20, 0 }, LeftKnee = { -66, 0, 0 }, RootPos = { 0, -0.6, 0.1 } }) },
      { 0.09, "snap", with(hips(8, { 48, -6 }, { -26, 8 }), { RF = { 0.4, 1.9, -1.9, 10 }, RB = BD(0, 24, 0), LF = { -1.2, 0.9, -0.4, 30 }, Waist = { -20, 10, 0 }, Neck = { 6, -10, 0 }, RootPos = { 0, -0.5, -0.3 } }) },
      { 0.16, "snap", with(hips(-8, { 48, -6 }, { -26, 8 }), { LF = { -0.4, 1.9, -1.9, 10 }, LB = BD(0, 24, 0), RF = { 1.2, 0.9, -0.4, 30 }, Waist = { -20, -10, 0 }, Neck = { 6, 10, 0 } }) },
      { 0.24, "out", { LF = { -0.5, 1.8, -1.7, 10 } } },
      { 0.42, "smooth", "GUARD" } } }

  -- R · ÉCLIPSE (comme le R de Katarina, mais en l'air) : on s'accroupit, puis tour sur soi en montant (deux tours, dagues en croix) pendant
  -- que le code recule le héros à 6,5-9 studs de la cible (pour qu'on voie le lancer) ; tout en haut, une longue suspension, puis les deux dagues
  -- partent dans les yeux de la cible (elle tombe au sol) ; descente lente, puis les dagues sont rappelées depuis la cible couchée.
  -- Racine cumulée : la dernière clé garde 710 (= -10 + 720). Durée 3,05 s : tout est plus lent et plus long en l'air (4 studs de haut, ~1,5 s).
  local function ulSpin(i)
    local psi = -20 + 90 * i
    return whirl(psi, { Lift = 0.6 + 3.6 * (i / 8), RF = RH(psi - 80, 2.4, 1.5, 40), LF = RH(psi + 80, 2.4, 1.5, 40), RB = BD(psi - 80, 0, 0), LB = BD(psi + 80, 0, 0),
      LeftKnee = { -60, 0, 0 }, RightKnee = { -70, 0, 0 } })
  end
  local ulKeys = { { 0, "hold", {} },
    { 0.18, "smooth", with(hips(-20, { 40, -6 }, { -18, 8 }), { RF = { 0.4, 1.3, -1.2, 40 }, RB = BD(30, 10, 0), LF = { -0.4, 1.3, -1.2, 40 }, LB = BD(-30, 10, 0), Waist = { -24, -10, 0 }, Neck = { 8, 10, 0 },
      LeftKnee = { -78, 0, 0 }, RightKnee = { -74, 0, 0 }, RootPos = { 0, -0.7, 0.1 } }) } }
  for i = 0, 8 do ulKeys[#ulKeys + 1] = { 0.26 + 0.11 * i, "flat", ulSpin(i) } end
  -- suspension : bras écartés, on arme (0,16 s), puis le lancer
  ulKeys[#ulKeys + 1] = { 1.3, "smooth", with(hips(710, { 40, -6 }, { -20, 8 }), { RF = { 1.5, 2.0, 0.3, 60 }, RB = BD(-60, 20, 0), LF = { -1.5, 2.0, 0.3, 60 }, LB = BD(60, 20, 0), Waist = { -6, 0, 0 }, Neck = { 0, 0, 0 },
    LeftKnee = { -90, 0, 0 }, RightKnee = { -84, 0, 0 }, Lift = 4.4, RootPos = { 0, 0, 0 } }) }
  ulKeys[#ulKeys + 1] = { 1.42, "snap", { RF = { 0.7, 1.7, -1.8, 10 }, RB = BD(0, -2, 0), LF = { -0.7, 1.7, -1.8, 10 }, LB = BD(0, -2, 0), Waist = { -14, 0, 0 } } }
  ulKeys[#ulKeys + 1] = { 1.7, "out", { RF = { 0.9, 1.6, -1.5, 10 }, LF = { -0.9, 1.6, -1.5, 10 }, Lift = 4.2 } }
  -- descente lente (elle accélère), accroupie à l'arrivée, puis les bras s'ouvrent pour le rappel
  ulKeys[#ulKeys + 1] = { 2.05, "launch", { RF = { 1.0, 0.9, -0.8, 20 }, RB = BD(0, -30, 0), LF = { -1.0, 0.9, -0.8, 20 }, LB = BD(0, -30, 0), Waist = { -30, 0, 0 }, Neck = { 10, 0, 0 },
    LeftKnee = { -80, 0, 0 }, RightKnee = { -76, 0, 0 }, Lift = 0, RootPos = { 0, -0.7, -0.2 } } }
  ulKeys[#ulKeys + 1] = { 2.45, "smooth", { RF = { 1.8, 1.0, -2.4, 40 }, RB = BD(0, -30, 0), LF = { -1.8, 1.0, -2.4, 40 }, LB = BD(0, -30, 0), Waist = { -22, 0, 0 }, LeftKnee = { -70, 0, 0 }, RightKnee = { -66, 0, 0 } } }
  ulKeys[#ulKeys + 1] = { 2.7, "snap", { RF = { 0.5, 1.5, -1.0, 40 }, RB = BD(0, 10, 0), LF = { -0.5, 1.5, -1.0, 40 }, LB = BD(0, 10, 0), Waist = { -14, 0, 0 } } }
  ulKeys[#ulKeys + 1] = { 3.05, "smooth", with(G, { Root = { 0, 710, 0 }, LeftHip = { 34, -710, -8 }, RightHip = { -20, -710, 10 } }) }
  C.UL = { length = 3.05, guard = "dague", hands = { 1, -1 }, sdt = 1 / 30,
    markers = { { 0.26, "TrailOn" }, { 0.48, "Hit" }, { 0.7, "Hit2" }, { 0.92, "Hit3" }, { 1.14, "TrailOff" }, { 1.42, "Throw" }, { 2.05, "Land" }, { 2.45, "Recall" }, { 2.9, "ComboWindow" } },
    keys = ulKeys }

  ------------------------------------------------------------------ SUITES APRÈS LE FINISSEUR (E : coups appuyés, F : contournement)
  -- E · APPUYÉS : on plante de haut en bas, une dague puis l'autre, puis une croix qui remonte et soulève la cible.
  C.N1 = { length = 0.3, guard = "dague", hands = { 1 },
    markers = { { 0.06, "TrailOn" }, { 0.11, "Hit" }, { 0.16, "TrailOff" }, { 0.17, "ComboWindow" } },
    move = { { 0.03, 0.11, 1.2 } },
    keys = { { 0, "hold", {} },
      { 0.06, "smooth", with(hips(-18, { 36, -6 }, { -14, 8 }), { RF = { 0.8, 2.9, -0.4, 150 }, RB = BD(0, 62, 0), Waist = { -6, -12, 0 }, Neck = { 0, 20, 0 }, RootPos = { 0, -0.2, 0.05 } }) },
      { 0.11, "snap", with(hips(8, { 46, -6 }, { -24, 8 }), { RF = { 0.4, 1.8, -1.7, 10 }, RB = BD(0, -50, 0), Waist = { -26, 10, 0 }, Neck = { 8, -10, 0 }, LeftKnee = { -58, 0, 0 }, RootPos = { 0, -0.5, -0.3 } }) },
      { 0.17, "out", { RF = { 0.4, 1.5, -1.6, 10 }, RB = BD(0, -62, 0) } },
      { 0.3, "smooth", "GUARD" } } }
  C.N2 = { length = 0.3, guard = "dague", hands = { -1 },
    markers = { { 0.06, "TrailOn" }, { 0.11, "Hit" }, { 0.16, "TrailOff" }, { 0.17, "ComboWindow" } },
    move = { { 0.03, 0.11, 1.2 } },
    keys = { { 0, "hold", {} },
      { 0.06, "smooth", with(hips(18, { 36, -6 }, { -14, 8 }), { LF = { -0.8, 2.9, -0.4, 150 }, LB = BD(0, 62, 0), Waist = { -6, 12, 0 }, Neck = { 0, -20, 0 }, RootPos = { 0, -0.2, 0.05 } }) },
      { 0.11, "snap", with(hips(-8, { 46, -6 }, { -24, 8 }), { LF = { -0.4, 1.8, -1.7, 10 }, LB = BD(0, -50, 0), Waist = { -26, -10, 0 }, Neck = { 8, 10, 0 }, LeftKnee = { -58, 0, 0 }, RootPos = { 0, -0.5, -0.3 } }) },
      { 0.17, "out", { LF = { -0.4, 1.5, -1.6, 10 }, LB = BD(0, -62, 0) } },
      { 0.3, "smooth", "GUARD" } } }
  C.N3 = { length = 0.8, guard = "dague", hands = { 1, -1 },
    markers = { { 0.2, "TrailOn" }, { 0.3, "Hit" }, { 0.4, "TrailOff" }, { 0.46, "ComboWindow" } },
    move = { { 0.1, 0.3, 1.6 } },
    keys = { { 0, "hold", {} },
      { 0.16, "smooth", with(hips(0, { 40, -6 }, { -16, 8 }), { RF = { 1.9, 0.6, -0.6, 40 }, RB = BD(-50, -30, 0), LF = { -1.9, 0.6, -0.6, 40 }, LB = BD(50, -30, 0), Waist = { -24, 0, 0 }, Neck = { 8, 0, 0 },
        LeftKnee = { -78, 0, 0 }, RightKnee = { -74, 0, 0 }, RootPos = { 0, -0.65, 0.1 } }) },
      { 0.3, "snap", with(hips(0, { 54, -6 }, { -24, 8 }), { RF = { -0.4, 1.7, -1.7, 20 }, RB = BD(20, 25, 0), LF = { 0.4, 1.7, -1.7, 20 }, LB = BD(-20, 25, 0), Waist = { -12, 0, 0 },
        LeftKnee = { -56, 0, 0 }, RightKnee = { -24, 0, 0 }, Lift = 0.3, RootPos = { 0, -0.4, -0.4 } }) },
      { 0.42, "out", { RF = { -1.3, 2.8, -1.2, 40 }, RB = BD(30, 65, 0), LF = { 1.3, 2.8, -1.2, 40 }, LB = BD(-30, 65, 0), Lift = 0.9, Waist = { 8, 0, 0 } } },
      { 0.8, "smooth", "GUARD" } } }
  -- F · CONTOURNEMENT : on tourne autour de la cible (glissade pendant l'armement), deux entailles basses puis un double estoc.
  C.O1 = { length = 0.26, guard = "dague", hands = { 1 },
    markers = { { 0.05, "TrailOn" }, { 0.09, "Hit" }, { 0.15, "TrailOff" }, { 0.15, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.05, "smooth", with(hips(-26, { 36, -6 }, { -14, 8 }), { RF = RH(-72, 1.5, 0.9, 40), RB = BD(-76, -8, 0), Waist = { -26, -22, 0 }, Neck = { 6, 30, 0 }, RootPos = { 0, -0.55, 0.05 } }) },
      { 0.09, "snap", with(hips(14, { 46, -6 }, { -24, 8 }), { RF = RH(-6, 1.9, 1.0, 30), RB = BD(-5, 0, 0), Waist = { -28, 10, 0 }, LeftKnee = { -58, 0, 0 }, RootPos = { 0, -0.6, -0.2 } }) },
      { 0.15, "out", with(hips(36, { 40, -6 }, { -22, 8 }), { RF = RH(52, 1.5, 1.0, 40), RB = BD(62, -6, 0), Waist = { -22, 26, 0 } }) },
      { 0.26, "smooth", "GUARD" } } }
  C.O2 = { length = 0.26, guard = "dague", hands = { -1 },
    markers = { { 0.05, "TrailOn" }, { 0.09, "Hit" }, { 0.15, "TrailOff" }, { 0.15, "ComboWindow" } },
    keys = { { 0, "hold", {} },
      { 0.05, "smooth", with(hips(26, { 36, -6 }, { -14, 8 }), { LF = RH(72, 1.5, 0.9, 40), LB = BD(76, -8, 0), Waist = { -26, 22, 0 }, Neck = { 6, -30, 0 }, RootPos = { 0, -0.55, 0.05 } }) },
      { 0.09, "snap", with(hips(-14, { 46, -6 }, { -24, 8 }), { LF = RH(6, 1.9, 1.0, 30), LB = BD(5, 0, 0), Waist = { -28, -10, 0 }, LeftKnee = { -58, 0, 0 }, RootPos = { 0, -0.6, -0.2 } }) },
      { 0.15, "out", with(hips(-36, { 40, -6 }, { -22, 8 }), { LF = RH(-52, 1.5, 1.0, 40), LB = BD(-62, -6, 0), Waist = { -22, -26, 0 } }) },
      { 0.26, "smooth", "GUARD" } } }
  C.O3 = { length = 0.7, guard = "dague", hands = { 1, -1 },
    markers = { { 0.2, "TrailOn" }, { 0.26, "Hit" }, { 0.32, "TrailOff" }, { 0.4, "ComboWindow" } },
    move = { { 0.18, 0.26, 1.8 } },
    keys = { { 0, "hold", {} },
      { 0.16, "smooth", with(hips(-20, { 40, -6 }, { -18, 8 }), { RF = { 1.0, 1.1, -0.4, 30 }, RB = BD(0, 4, 0), LF = { -1.0, 1.1, -0.4, 30 }, LB = BD(0, 4, 0), Waist = { -26, 0, 0 }, Neck = { 8, 0, 0 },
        LeftKnee = { -76, 0, 0 }, RightKnee = { -72, 0, 0 }, RootPos = { 0, -0.6, 0.2 } }) },
      { 0.26, "snap", with(hips(0, { 58, -6 }, { -28, 8 }), { RF = { 0.6, 1.5, -1.9, 10 }, RB = BD(0, 2, 0), LF = { -0.6, 1.5, -1.9, 10 }, LB = BD(0, 2, 0), Waist = { -28, 0, 0 }, Neck = { 10, 0, 0 },
        LeftKnee = { -80, 0, 0 }, RightKnee = { -12, 0, 0 }, RootPos = { 0, -0.7, -0.5 } }) },
      { 0.38, "out", { RF = { 0.6, 1.5, -1.7, 10 }, LF = { -0.6, 1.5, -1.7, 10 } } },
      { 0.7, "smooth", "GUARD" } } }

  ------------------------------------------------------------------ PHRASÉ
  -- Base « tac-tac-tac… BAM » : tout est serré, nerveux ; seule la pirouette s'accroupit à vue avant de tourner
  -- et reste sur sa seconde touche. La rafale est encore plus courte, le bond s'arme en l'air avant de planter les lames.
  local pause, tempo = D.pause, D.tempo
  tempo(C.D1, 1.12)
  tempo(C.D2, 1.12)
  pause(C.D3, 0.07, 0.05)
  pause(C.D4, 0.14, 0.1)
  pause(C.D4, 0.395, 0.08)
  tempo(C.G1, 1.2)
  tempo(C.G2, 1.2)
  pause(C.G3, 0.22, 0.12)
  pause(C.G3, 0.3, 0.1)
  pause(C.T1, 0.08, 0.04)
  -- Appuyés « toc … toc … BAM » ; Contournement « ssst-ssst … PIC » : seule la croix montante et le double estoc se préparent à vue.
  pause(C.N3, 0.16, 0.1)
  pause(C.N3, 0.3, 0.08)
  pause(C.O3, 0.16, 0.08)
  pause(C.O3, 0.26, 0.06)
end
