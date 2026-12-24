"""Fruits réels mesurés, tirés de la base USDA SR28.

Ce module ne contient AUCUNE règle du monde : il se contente de lire les
mesures réelles et de les exposer. Les règles sensorielles sont dans
`capteurs.py`, pour que la frontière entre « mesuré » et « inventé par nous »
reste visible.

Source : US Department of Agriculture, Agricultural Research Service,
USDA National Nutrient Database for Standard Reference, Release 28 (2015),
fichier ABBREV.txt (domaine public). Copie locale : donnees/fruits_sr28.txt (groupes 09, 11 et 12 seulement)

Ce qui est MESURÉ (par l'USDA, pour 100 g de partie comestible) :
    eau, kcal, protéines, lipides, glucides, fibres, sucres totaux,
    minéraux, vitamine C, et les pigments (alpha/bêta-carotène,
    bêta-cryptoxanthine, lycopène, lutéine+zéaxanthine).

Ce qui est AJOUTÉ PAR NOUS (connaissances générales, non mesurées ici) :
    - `defense` : la toxicité, absente de la base USDA.
    - `acidite_ph` : le pH, absent de ABBREV.txt.
    - les stades de maturité : SR28 ne donne qu'un seul état par fruit.
Ces trois points sont marqués `source="nous"` dans la fiche de données.
"""

from __future__ import annotations

import json
import os
from dataclasses import dataclass, asdict, field

DOSSIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FICHIER = os.path.join(DOSSIER, "donnees", "fruits_sr28.txt")

# Colonnes de ABBREV.txt (SR28), numérotées à partir de 1.
COLONNES = {
    "eau": 3, "kcal": 4, "proteine": 5, "lipide": 6, "cendre": 7,
    "glucide": 8, "fibre": 9, "sucre": 10,
    "calcium": 11, "fer": 12, "magnesium": 13, "phosphore": 14,
    "potassium": 15, "sodium": 16, "zinc": 17, "cuivre": 18,
    "manganese": 19, "selenium": 20, "vitamine_c": 21,
    "alpha_carotene": 36, "beta_carotene": 37, "beta_cryptoxanthine": 38,
    "lycopene": 39, "luteine_zeaxanthine": 40, "vitamine_e": 41,
    "vitamine_k": 44, "masse_portion_g": 49,
}

# Groupes USDA retenus. 09 = fruits ; 11 = légumes (on ne prend que les
# légumes-fruits) ; 12 = fruits à coque et graines (objets durs).
GROUPES = ("09", "11", "12")

LEGUMES_FRUITS = (
    "TOMATOES", "CUCUMBER", "PEPPERS", "SQUASH", "EGGPLANT", "OKRA",
    "PUMPKIN", "GOURD",
)

EXCLUS = (
    "JUC", "JUICE", "DRIED", "CANNED", "CND", "FRZ", "FROZEN", "SWTND",
    "SYRUP", "CKD", "COOKED", "DEHYD", "PASTE", "PUREE", "BLD", "BABY",
    "INFANT", "JUNIOR", "PEEL", "FLOUR", "OIL", "BUTTER", "MILK", "SALTED",
    "ROASTED", "BLANCHED", "DRY ROASTED", "PICKLED", "SAUCE", "JAM",
    "JELLY", "PRESERVES", "CANDIED", "MICROWAVE", "BOILED", "STEAMED",
    "WINE", "VINEGAR", "DRAINED", "SOLIDS", "SMOKED", "FERMENTED",
)

# --- Ajouts par nous (connaissances générales, pas des mesures) ------------
#
# `defense` : indice de défense chimique, de 0 (inoffensif) à 1 (dangereux),
# pour la chair MÛRE de l'espèce. Les valeurs viennent de connaissances
# générales de botanique, pas d'une mesure, et sont volontairement grossières.
# Les espèces absentes de ce tableau sont supposées à 0 (chair mûre comestible),
# ce qui est le cas des fruits alimentaires de la base.
DEFENSE_MURE = {
    "ELDERBERRIES": 0.55,        # glycosides cyanogènes, crues
    "CHERRIES, SOUR": 0.10,      # chair saine, noyau cyanogène
    "CRABAPPLES": 0.20,          # très astringent, pépins cyanogènes
    "JAVA-PLUM": 0.15,
    "CARISSA": 0.25,             # latex dans les parties non mûres
    "AKEE": 0.80,                # hypoglycine, dangereux hors stade précis
    "BREADFRUIT": 0.10,
    "PERSIMMONS": 0.20,          # tanins, bézoards si immature
    "QUINCE": 0.25,              # pépins cyanogènes, chair très astringente
    "PAWPAW": 0.30,              # annonacines
    "CHERIMOYA": 0.25,           # graines toxiques
    "CUSTARD-APPLE": 0.25,
    "SOURSOP": 0.30,             # annonacines
    "ROSELLE": 0.10,
    "TAMARINDS": 0.05,
    "PEPPERS, HOT": 0.35,        # capsaïcine : punition sans danger réel
    "TOMATOES, GREEN": 0.45,     # tomatine
    "EGGPLANT": 0.20,            # solanine en faible quantité
}

# Multiplicateur de défense par stade de maturité. La DIRECTION est
# documentée (les fruits verts sont plus défendus : tanins, alcaloïdes,
# glycosides), mais les valeurs sont les nôtres.
DEFENSE_PAR_STADE = {"vert": 3.2, "presque": 1.8, "mur": 1.0, "blet": 1.4}

# pH typique, de mémoire (non mesuré ici). Sert à l'acidité perçue.
PH_CONNU = {
    "LEMONS": 2.3, "LIMES": 2.3, "CRANBERRIES": 2.5, "CURRANTS": 3.0,
    "GOOSEBERRIES": 3.0, "GRAPEFRUIT": 3.2, "ORANGES": 3.7, "PLUMS": 3.2,
    "APRICOTS": 3.6, "PINEAPPLE": 3.4, "APPLES": 3.5, "PEACHES": 3.7,
    "STRAWBERRIES": 3.5, "RASPBERRIES": 3.3, "BLACKBERRIES": 3.4,
    "CHERRIES": 3.9, "GRAPES": 3.5, "PEARS": 3.9, "MANGOS": 4.2,
    "KIWIFRUIT": 3.3, "BANANAS": 5.1, "MELONS": 6.2, "PAPAYAS": 5.5,
    "AVOCADOS": 6.5, "FIGS": 5.0, "DATES": 6.4, "TOMATOES": 4.4,
    "BLUEBERRIES": 3.3, "PASSION-FRUIT": 3.0, "TANGERINES": 4.0,
    "GUAVAS": 4.2, "POMEGRANATES": 3.0, "PERSIMMONS": 5.8,
}
PH_DEFAUT = 4.2


@dataclass
class Fruit:
    """Une espèce réelle, avec ses mesures et nos ajouts."""

    code: str
    nom: str
    groupe: str
    mesures: dict = field(default_factory=dict)
    defense_mure: float = 0.0   # ajouté par nous
    ph: float = PH_DEFAUT       # ajouté par nous
    ph_connu: bool = False

    @property
    def dur(self) -> bool:
        """Fruit à coque : dans la base, groupe 12."""
        return self.groupe == "12"


def _nombre(txt: str) -> float | None:
    txt = txt.strip().strip("~").strip()
    if not txt:
        return None
    try:
        return float(txt)
    except ValueError:
        return None


def _garder(code: str, nom: str) -> bool:
    if not code.startswith(GROUPES):
        return False
    haut = nom.upper()
    if "RAW" not in haut:
        return False
    if any(mot in haut for mot in EXCLUS):
        return False
    if haut.startswith(("RHUBARB", "TOMATOES,GREEN")):   # une tige ; et la tomate verte cachait la rouge
        return False
    if code.startswith("11") and not any(lg in haut for lg in LEGUMES_FRUITS):
        return False
    return True


def _espece(nom: str) -> str:
    """Clé d'espèce, pour ne pas garder sept pamplemousses."""
    return nom.split(",")[0].strip().upper()


def _ajout_defense(nom: str) -> float:
    haut = nom.upper()
    for cle, valeur in DEFENSE_MURE.items():
        if cle in haut:
            return valeur
    return 0.0


def _ajout_ph(nom: str) -> tuple[float, bool]:
    haut = nom.upper()
    for cle, valeur in PH_CONNU.items():
        if cle in haut:
            return valeur, True
    return PH_DEFAUT, False


def charger(fichier: str = FICHIER) -> list[Fruit]:
    """Lit ABBREV.txt et renvoie une espèce par fruit, mesures comprises."""
    par_espece: dict[str, Fruit] = {}
    with open(fichier, encoding="latin-1") as f:
        for ligne in f:
            champs = ligne.rstrip("\n").split("^")
            if len(champs) < 50:
                continue
            code = champs[0].strip("~")
            nom = champs[1].strip("~")
            if not _garder(code, nom):
                continue
            mesures = {}
            for nom_champ, col in COLONNES.items():
                valeur = _nombre(champs[col - 1])
                if valeur is not None:
                    mesures[nom_champ] = valeur
            # Sans sucre ni fibre mesurés, la fiche ne sert à rien.
            if "sucre" not in mesures or "fibre" not in mesures:
                continue
            ph, connu = _ajout_ph(nom)
            fruit = Fruit(
                code=code, nom=nom, groupe=code[:2], mesures=mesures,
                defense_mure=_ajout_defense(nom), ph=ph, ph_connu=connu,
            )
            cle = _espece(nom)
            # On garde la fiche la plus complète par espèce.
            ancien = par_espece.get(cle)
            if ancien is None or len(fruit.mesures) > len(ancien.mesures):
                par_espece[cle] = fruit
    return sorted(par_espece.values(), key=lambda f: f.code)


def fiche_donnees(fruits: list[Fruit]) -> dict:
    """Ce qui est mesuré, ce qui vient de nous, et ce qui manque."""
    champs = sorted({c for f in fruits for c in f.mesures})
    couverture = {
        c: round(sum(1 for f in fruits if c in f.mesures) / len(fruits), 3)
        for c in champs
    }
    return {
        "source_mesures": "USDA SR28 (ABBREV.txt), domaine public",
        "especes": len(fruits),
        "fruits_09": sum(1 for f in fruits if f.groupe == "09"),
        "legumes_fruits_11": sum(1 for f in fruits if f.groupe == "11"),
        "coques_12": sum(1 for f in fruits if f.groupe == "12"),
        "couverture_mesures": couverture,
        "ajoute_par_nous": {
            "defense": "toxicité absente de SR28 ; valeurs grossières",
            "ph": f"{sum(1 for f in fruits if f.ph_connu)} espèces de mémoire,"
                  f" le reste à {PH_DEFAUT} par défaut",
            "maturite": "SR28 ne donne qu'un état ; stades modélisés",
        },
        "defense_non_nulle": sum(1 for f in fruits if f.defense_mure > 0),
    }


if __name__ == "__main__":
    fruits = charger()
    fiche = fiche_donnees(fruits)
    print(json.dumps(fiche, indent=2, ensure_ascii=False))
    print(f"\n{len(fruits)} espèces. Exemples :")
    for f in fruits[:5] + fruits[-3:]:
        m = f.mesures
        print(f"  {f.code} {f.nom[:42]:42} sucre={m.get('sucre'):5}g "
              f"fibre={m.get('fibre'):5}g kcal={m.get('kcal'):5} "
              f"def={f.defense_mure}")
