-- Kits : les deux armes de base (données pures). Une ligne = un coup ; chaque coup a sa portée, sa réaction, son arrêt sur image.
-- Arrêt sur image (hs) en PALIERS, comme à l'étape 4 : jab 0,02-0,03 -> 0,05 -> 0,07 -> 0,16-0,24 pour les finisseurs (fin = true).
-- Un coup peut contenir plusieurs touches (hits[1] pour « Hit », hits[2] pour « Hit2 »...) : chacune hérite du coup et peut surcharger.
-- sw : sens de balayage de la lame (+1 vers la gauche, -1 vers la droite) = sens dans lequel la cible tourne.
local C = Color3.fromRGB
local Kits = {}

local function finish(kit)
  for _, st in pairs(kit.STEP) do
    if st.hits then
      for i, h in pairs(st.hits) do setmetatable(h, { __index = st }) end
    end
    if st.eyes then for _, h in pairs(st.eyes) do setmetatable(h, { __index = st }) end end
    if st.recall then setmetatable(st.recall, { __index = st }) end
  end
  return kit
end

------------------------------------------------------------------ DUELLISTE (épée)
Kits.epee = finish({
  id = "epee", rig = "epee", title = "LE DUELLISTE",
  speed = 24, body = 4.0, dodgeDist = 9, counter = 8, dodgeClip = "EDG",
  col = { main = C(70, 206, 204), light = C(190, 250, 250), white = C(246, 252, 252) },
  cd = { q = 4, e = 5, f = 6, dodge = 0.9 },
  skills = { q = { step = 9 }, e = { step = 10 }, f = { step = 11 } },
  routes = { e = 12, f = 15 }, routeNames = { e = "Coups lourds !", f = "Contournement !" },
  hint = "Q : passe   ·   E : coups lourds   ·   F : contournement   ·   Espace : pas de côté",
  ui = {
    title = "ÉTAPE 5 · LE DUELLISTE — l'épée de base",
    help = "WASD / ZQSD / flèches : bouger · Clic droit + souris : caméra · Molette : zoom · 1 / 2 : changer d'arme\nClic : épée ×4 (taille · revers · estoc · tourbillon) · Q : passe (puis clics : volée) · E : éventail · F : fente volante · Espace : pas de côté (puis clic : riposte)\nJuste après le tourbillon : Q, E, F ou Espace ouvrent chacun une suite différente (E : coups lourds · F : contournement)",
    actions = { { "attack", "CLIC", "Épée", "✕" }, { "q", "Q", "Passe", "»" }, { "e", "E", "Éventail", "✦" }, { "f", "F", "Fente", "→" }, { "dodge", "ESP", "Pas de côté", "«" } },
  },
  STEP = {
    { clip = "A1", reach = 5.0, dmg = 48, force = 8, launch = 0, hs = 0.03, kind = "side", sw = 1, star = 1.4, lines = 2, shake = 0.12, name = "Taille", nxt = 2, width = 1.0 },
    { clip = "A2", reach = 5.0, dmg = 56, force = 9, launch = 0, hs = 0.035, kind = "side", sw = -1, star = 1.6, lines = 2, shake = 0.15, name = "Revers", nxt = 3, width = 1.0 },
    { clip = "A3", reach = 5.5, dmg = 80, force = 12, launch = 0, hs = 0.06, kind = "gut", sw = 1, star = 2.0, lines = 4, shake = 0.25, name = "Estoc", nxt = 4, width = 0.7 },
    { clip = "A4", reach = 5.0, dmg = 150, force = 14, launch = 0, hs = 0.2, kind = "side", sw = 1, star = 3.0, lines = 3, shake = 0.5, crit = true, fin = true, name = "Tourbillon", tol = 2.6, width = 0.9 },
    -- Volée (après Q)
    { clip = "R1", reach = 4.6, dmg = 60, force = 2, launch = 0, hs = 0.035, kind = "head", sw = 1, star = 1.6, lines = 2, shake = 0.14, name = "Croix", nxt = 6, width = 0.9 },
    { clip = "R2", reach = 4.6, dmg = 60, force = 2, launch = 0, hs = 0.035, kind = "head", sw = -1, star = 1.6, lines = 2, shake = 0.14, name = "Remontée", nxt = 7, width = 0.9 },
    { clip = "R3", reach = 4.8, dmg = 260, force = 3, launch = 0, hs = 0.24, kind = "gut", sw = 1, star = 3.4, lines = 4, shake = 0.55, crit = true, floor = true, fin = true, crack = true, name = "Fendoir", width = 1.0 },
    -- Riposte (après le pas de côté)
    { clip = "EC", range = 18, maxGap = 8, reach = 4.6, dmg = 95, force = 4, launch = 7, hs = 0.05, kind = "lift", sw = -1, star = 2.2, lines = 3, shake = 0.2, name = "Riposte", nxt = 2, width = 1.0 },
    -- Q Passe : traverse tout ce qui est sur le trajet, réapparaît derrière la cible, se retourne d'une coupe
    { clip = "QP", reach = 3.4, special = "passe", cd = "q", name = "Passe", nxt = 5, behind = 3.4, range = 18, width = 1.0, dmg = 90, force = 4, launch = 0, hs = 0.06, kind = "side", sw = 1, star = 2.2, lines = 2, shake = 0.2,
      hits = { { pass = true, dmg = 60, force = 2, hs = 0.04, star = 1.8, shake = 0.15 }, { dmg = 90, force = 4, hs = 0.06 } } },
    -- E Éventail : trois coupes sans bouger
    { clip = "EV", reach = 4.8, cd = "e", name = "Éventail", dmg = 50, force = 4, launch = 0, hs = 0.03, kind = "side", sw = 1, star = 1.4, lines = 2, shake = 0.12, width = 1.0,
      hits = { { sw = 1, force = 2 }, { sw = -1, dmg = 54, force = 2 }, { sw = 1, dmg = 130, force = 8, hs = 0.1, star = 2.6, shake = 0.35, crit = true, kind = "head" } } },
    -- F Fente volante : l'estoc lancé de loin ; le clic suivant repart sur le revers
    { clip = "EF", reach = 5.6, cd = "f", name = "Fente volante", dmg = 140, force = 6, launch = 0, hs = 0.08, kind = "gut", sw = 1, star = 2.4, lines = 5, shake = 0.3, nxt = 2, maxGap = 8, width = 0.8 },
    -- Suite de E après le finisseur : coups lourds
    { clip = "H1", reach = 3.2, dmg = 70, force = 3, launch = 0, hs = 0.06, kind = "gut", sw = 1, star = 2.0, lines = 0, shake = 0.25, name = "Coup de garde", nxt = 13, width = 0.8, tol = 2.4 },
    { clip = "H2", reach = 4.6, dmg = 110, force = 5, launch = 0, hs = 0.07, kind = "side", sw = 1, star = 2.6, lines = 2, shake = 0.3, name = "Taille lourde", nxt = 14, width = 1.1 },
    { clip = "H3", reach = 4.4, dmg = 240, force = 5, launch = 18, hs = 0.24, kind = "lift", sw = -1, star = 3.4, lines = 4, shake = 0.55, crit = true, fin = true, name = "Lame montante", width = 1.2 },
    -- Suite de F après le finisseur : contournement (orbit = degrés autour de la cible pendant l'armement)
    { clip = "M1", reach = 4.6, dmg = 60, force = 2, launch = 0, hs = 0.035, kind = "side", sw = 1, star = 1.6, lines = 2, shake = 0.14, name = "Glissade", nxt = 16, orbit = 55, width = 0.9 },
    { clip = "M2", reach = 4.6, dmg = 60, force = 2, launch = 0, hs = 0.035, kind = "head", sw = -1, star = 1.6, lines = 2, shake = 0.14, name = "Contre-pas", nxt = 17, orbit = -100, width = 0.9 },
    { clip = "M3", reach = 5.5, dmg = 220, force = 14, launch = 0, hs = 0.22, kind = "gut", sw = 1, star = 3.2, lines = 5, shake = 0.55, crit = true, fin = true, name = "Estoc de flanc", orbit = 70, width = 0.8 },
  },
})

------------------------------------------------------------------ LAME COURTE (dagues)
Kits.dague = finish({
  id = "dague", rig = "dague", title = "LA LAME COURTE",
  speed = 28, body = 3.0, dodgeDist = 10.5, counter = 8, dodgeClip = "DDG",
  col = { main = C(214, 40, 62), light = C(255, 150, 160), white = C(255, 244, 240) },
  cd = { q = 3.5, e = 3, f = 7, dodge = 0.8, r = 14 },
  skills = { q = { step = 9 }, e = { step = 10 }, f = { step = 11 }, r = { step = 18 } },
  routes = { e = 12, f = 15 }, routeNames = { e = "Coups appuyés !", f = "Contournement !" },
  hint = "Q : pas de l'ombre   ·   E : coups appuyés   ·   F : contournement   ·   R : éclipse   ·   Espace : roulade",
  ui = {
    title = "ÉTAPE 5 · LA LAME COURTE — les dagues de base",
    help = "WASD / ZQSD / flèches : bouger · Clic droit + souris : caméra · Molette : zoom · 1 / 2 : changer d'arme\nClic : dagues ×4 (entaille · contre-entaille · croix · pirouette) · E : lancer une dague · Q : pas de l'ombre (vers la dague, ou derrière la cible ; puis clics : rafale) · F : lotus · Espace : roulade (puis clic : contre), ou pas de l'ombre vers la dague plantée · R : éclipse (toupie en l'air, deux dagues dans les yeux, rappel)\nJuste après la pirouette : Q, E, F ou Espace ouvrent chacun une suite différente (E : coups appuyés · F : contournement)",
    actions = { { "attack", "CLIC", "Dagues", "✕" }, { "q", "Q", "Pas de l'ombre", "»" }, { "e", "E", "Lancer", "✦" }, { "f", "F", "Lotus", "◎" }, { "r", "R", "Éclipse", "✺" }, { "dodge", "ESP", "Roulade", "«" } },
  },
  STEP = {
    { clip = "D1", reach = 3.6, dmg = 36, force = 5, launch = 0, hs = 0.02, kind = "head", sw = 1, star = 1.2, lines = 2, shake = 0.1, name = "Entaille", nxt = 2, width = 0.6, tol = 2.4 },
    { clip = "D2", reach = 3.6, dmg = 36, force = 5, launch = 0, hs = 0.02, kind = "head", sw = -1, star = 1.2, lines = 2, shake = 0.1, name = "Contre-entaille", nxt = 3, width = 0.6, tol = 2.4 },
    { clip = "D3", reach = 3.5, dmg = 58, force = 7, launch = 0, hs = 0.045, kind = "gut", sw = 1, star = 1.9, lines = 3, shake = 0.2, name = "Croix", nxt = 4, width = 0.6, tol = 2.4 },
    { clip = "D4", reach = 3.4, name = "Pirouette", width = 0.7, tol = 2.6, dmg = 60, force = 3, launch = 0, hs = 0.03, kind = "side", sw = -1, star = 1.6, lines = 2, shake = 0.15,
      hits = { { }, { dmg = 150, force = 12, hs = 0.16, kind = "side", sw = 1, star = 2.8, lines = 4, shake = 0.5, crit = true, fin = true } } },
    -- Rafale (après Q)
    { clip = "G1", reach = 3.6, dmg = 40, force = 2, launch = 0, hs = 0.02, kind = "head", sw = 1, star = 1.2, lines = 2, shake = 0.1, name = "Estoc droit", nxt = 6, width = 0.5, tol = 2.4 },
    { clip = "G2", reach = 3.6, dmg = 40, force = 2, launch = 0, hs = 0.02, kind = "head", sw = -1, star = 1.2, lines = 2, shake = 0.1, name = "Estoc gauche", nxt = 7, width = 0.5, tol = 2.4 },
    { clip = "G3", reach = 3.8, dmg = 220, force = 3, launch = 0, hs = 0.2, kind = "gut", sw = 1, star = 3.2, lines = 4, shake = 0.55, crit = true, floor = true, fin = true, crack = true, name = "Bond", width = 0.8, tol = 2.6 },
    -- Contre (après la roulade) : deux estocs montants
    { clip = "DC", range = 18, maxGap = 8, reach = 3.8, name = "Contre", dmg = 55, force = 3, launch = 0, hs = 0.03, kind = "head", sw = 1, star = 1.5, lines = 2, shake = 0.14, nxt = 2, width = 0.6, tol = 2.4,
      hits = { { }, { dmg = 70, hs = 0.045, kind = "lift", launch = 6, sw = -1 } } },
    -- Q Pas de l'ombre : vers la dague plantée si elle existe, sinon derrière la cible
    { clip = "QS", reach = 3.4, special = "shunpo", cd = "q", name = "Pas de l'ombre", nxt = 5, behind = 3.2, range = 18, width = 0.7, tol = 2.6, dmg = 90, force = 4, launch = 0, hs = 0.05, kind = "side", sw = 1, star = 2.0, lines = 2, shake = 0.2,
      hits = { { pass = true, dmg = 50, force = 2, hs = 0.03, star = 1.6, shake = 0.12 }, { dmg = 90, hs = 0.05 } } },
    -- E Lancer : la dague part, touche, se plante au sol à côté de la cible
    { clip = "T1", reach = 3.4, special = "throw", cd = "e", name = "Lancer", range = 22, dmg = 70, force = 3, launch = 0, hs = 0.04, kind = "head", sw = 1, star = 1.8, lines = 2, shake = 0.15 },
    -- F Lotus : deux tours, une touche tous les 90 degrés sur tout ce qui est autour
    { clip = "DF", reach = 4.2, cd = "f", name = "Lotus", radial = 6.4, width = 0.55, dmg = 30, force = 1.5, launch = 0, hs = 0.015, kind = "head", sw = 1, star = 1.2, lines = 0, shake = 0.08,
      hits = { { sw = 1 }, { sw = -1 }, { sw = 1 }, { sw = -1 }, { sw = 1 }, { dmg = 130, force = 10, launch = 12, hs = 0.12, kind = "lift", star = 2.6, lines = 4, shake = 0.4, crit = true, fin = true } } },
    -- Suite de E après le finisseur : coups appuyés
    { clip = "N1", reach = 3.5, dmg = 55, force = 3, launch = 0, hs = 0.04, kind = "head", sw = 1, star = 1.6, lines = 2, shake = 0.16, name = "Planté", nxt = 13, width = 0.5, tol = 2.4 },
    { clip = "N2", reach = 3.5, dmg = 55, force = 3, launch = 0, hs = 0.04, kind = "head", sw = -1, star = 1.6, lines = 2, shake = 0.16, name = "Planté gauche", nxt = 14, width = 0.5, tol = 2.4 },
    { clip = "N3", reach = 3.6, dmg = 200, force = 4, launch = 16, hs = 0.2, kind = "lift", sw = 1, star = 3.2, lines = 4, shake = 0.5, crit = true, fin = true, name = "Croix montante", width = 0.7, tol = 2.6 },
    -- Suite de F après le finisseur : contournement
    { clip = "O1", reach = 3.5, dmg = 40, force = 2, launch = 0, hs = 0.02, kind = "side", sw = 1, star = 1.3, lines = 2, shake = 0.1, name = "Glissade", nxt = 16, orbit = 60, width = 0.5, tol = 2.4 },
    { clip = "O2", reach = 3.5, dmg = 40, force = 2, launch = 0, hs = 0.02, kind = "side", sw = -1, star = 1.3, lines = 2, shake = 0.1, name = "Contre-glissade", nxt = 17, orbit = -110, width = 0.5, tol = 2.4 },
    { clip = "O3", reach = 3.7, dmg = 210, force = 14, launch = 0, hs = 0.2, kind = "gut", sw = 1, star = 3.0, lines = 5, shake = 0.5, crit = true, fin = true, name = "Double estoc", orbit = 80, width = 0.6, tol = 2.6 },
    -- R Éclipse : toupie en montant, deux dagues dans les yeux, rappel depuis la cible couchée
    { clip = "UL", reach = 3.6, special = "ultime", cd = "r", range = 14, name = "Éclipse", radial = 6.4, width = 0.55, dmg = 30, force = 0.5, launch = 0, hs = 0.015, kind = "head", sw = 1, star = 1.2, lines = 0, shake = 0.08,
      eyes = { { eye = true, dmg = 70, force = 2, hs = 0.04, kind = "head", star = 1.8, lines = 2, shake = 0.15 },
        { eye = true, dmg = 110, force = 6, hs = 0.09, kind = "gut", floor = true, star = 2.4, lines = 3, shake = 0.3, crit = true } },
      recall = { dmg = 300, force = 1, hs = 0.24, kind = "gut", star = 3.4, lines = 4, shake = 0.6, crit = true, fin = true, crack = true } },
  },
})

return Kits
