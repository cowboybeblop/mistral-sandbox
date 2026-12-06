# Étape 4 : le Cogneur, coups de poing de base

Livrable : `dist/etape4_cogneur.rbxlx`. Ouvre-le dans Studio, puis lance **Play**.
- Sources : `etape4/src/*.luau`.
- Aperçus : `etape4/apercus/`. Ce sont des rendus approximatifs, faits hors de Roblox par mon moteur de test, avec
  une caméra de profil. Il n'y a ni bloom ni ombres.

## 1. Ce que j'ai retenu des 35 captures de Sett
- **Alternance gauche-droite** des attaques de base, avec un vrai transfert de poids : le bassin tourne, le talon
  arrière se lève et l'épaule avance avec le poing.
- **Knuckle Down** (Q) : fente très basse, presque à genoux. Le poing part en crochet et laisse un **croissant d'or
  fin**, avec une **étoile d'impact** courte sur la cible.
- **Dans la jungle** : trois **lignes de vitesse** parallèles dans l'axe du coup, et un éclat doré bref au contact.
- **Facebreaker** (E) : les bras s'ouvrent en grand, attirent ce qui est à gauche et à droite, puis tout se rejoint
  au centre.
- **Haymaker** (W) : un coup armé loin derrière, qui part en cône vers l'avant.
- **Silhouette** :
  - crinière magenta avec une longue queue ;
  - buste nu ;
  - manteau bordeaux ouvert, liseré or ;
  - pantalon crème bouffant ;
  - **poings d'or**, seul élément brillant du personnage.

J'ai repris ces principes, pas le personnage. Le Cogneur n'a ni oreilles de vastaya ni l'ultime.
Le kit est limité à ce qu'on a au **niveau 1 d'un MMO** : 4 coups de base, 1 coup chargé, 1 coup de zone et une
esquive.

## 2. Contenu
| Touche | Coup | Durée | Ce qui le rend lisible |
|---|---|---|---|
| Clic 1 | Jab gauche | 0,40 s | court et sec ; l'épaule avant avance, le menton reste caché ; la tête du mannequin part en arrière |
| Clic 2 | Direct droit | 0,50 s | la hanche tourne et le talon se lève ; poing en ligne droite ; 4 lignes de vitesse |
| Clic 3 | Crochet plongeant | 0,62 s | fente basse (inspiré de Knuckle Down) ; arc horizontal ; le mannequin se tord dans le sens du poing |
| Clic 4 | Uppercut | 0,85 s | plongée puis extension complète ; petit décollage ; envol du mannequin ; anneau de poussière au sol |
| E maintenu | Coup chargé | 0,3 s + charge + 0,8 s | armé loin derrière ; barre d'incantation ; jointures qui chauffent ; cône de lignes ; fissures à pleine charge |
| F | Fracas | 0,85 s | bras grands ouverts ; attire gauche et droite ; poings qui se rejoignent ; étoile au centre |
| Espace | Esquive | 0,42 s | pas glissé bas de 9 studs ; deux silhouettes rémanentes ; poussière |

## 3. Choix de méthode (nouveautés par rapport à l'étape 3)
1. **Les poings sont posés par IK, pas par angles.**
   - Une pose dit où va le poing, dans le repère de la racine (`RF = {x, y, z, coude}`). L'IK à deux segments place
     le bras.
   - Ce repère ne tourne pas avec le buste : un direct reste droit même quand les hanches pivotent de 50°.
   - Si l'épaule est trop loin, le bras se tend et s'arrête. Il ne s'allonge jamais.
   - C'est la suite logique de « bras par directions » de l'étape 3. Pour des coups de poing, c'est encore plus
     direct.
2. **Les hanches contre-tournent la racine** (`hips(rootY, …)`), ce qui supprime le patinage des pieds quand le
   bassin pivote. C'est une réponse au manque de fluidité relevé à l'étape 3.
3. **La traînée suit les jointures** : c'est la même méthode que le pinceau qui suivait la lame. Le clip est
   échantillonné à 60 Hz avec la même FK et la même IK que le corps. La détection de touche utilise les mêmes
   segments. Les rubans sont fins, de 0,75 à 1,5 stud.
4. **Le poids vient du temps, pas des effets** :
   - **Arrêt sur image** au contact (0,045 s pour le jab, 0,1 s pour l'uppercut, jusqu'à 0,15 s pour le chargé) ;
   - **réaction propre à chaque coup** : tête, torsion, plié en deux, envol ;
   - **ressort amorti** : le mannequin dépasse puis revient ;
   - **glissade** avec poussière, petite secousse de caméra, chiffre de dégâts qui jaillit.
5. **Effets sobres mais pas en aplats**. Tout est fin et dure moins de 0,2 s :
   - étoile de rayons inégaux ;
   - onde en anneau brisé, d'épaisseur irrégulière ;
   - lignes de vitesse ;
   - étincelles ;
   - poussière texturée ;
   - fissures en zigzag (seulement à pleine charge).

   Il y a une seule couleur d'accent : l'or des poings.
6. **Confort de MMO** :
   - ciblage doux (on se tourne vers la cible proche, sans verrou) ;
   - rapprochement automatique de 4 studs au plus, avec une portée propre à chaque coup (le poing touche la surface,
     il ne traverse pas) ;
   - tampon d'entrée et fenêtre d'enchaînement ;
   - recharges visibles sur la barre ;
   - collision avec les mannequins ;
   - barres de vie qui se régénèrent.

## 4. Constats pour la mise à jour du skill
1. **IK vers un point** pour les membres qui frappent : la pose se lit comme « où est le poing ». Il faut l'écrire
   dans le repère de la racine, pas du torse, sinon la rotation du buste déporte le coup.
2. **Contre-rotation des hanches** dans tout clip qui pivote : `Hip.ry = -Root.ry`.
3. **Crochet** : au contact, le buste doit être presque de face. Si on le tourne trop tôt, l'épaule recule et le
   poing n'arrive plus à la cible. C'est l'erreur que la planche de poses m'a montrée au premier essai.
4. **Portée par coup** (`reach`) : une seule distance de contact fait traverser la cible aux coups longs et rater
   les coups courts.
5. **Le profil, pas le dos** : pour juger un coup hors Studio, la caméra de contrôle doit être perpendiculaire à
   l'axe du coup. De dos, le personnage cache l'impact.
6. **Simulateur** : un journal de chaque touche (coup, cible, distance) a vérifié que les 20 coups du scénario
   touchent.
   - L'envol de l'uppercut était trop long (30) : le jab suivant frappait dans le vide. Je l'ai ramené à 22.
   - Le Fracas visait la cible la plus proche et ne prenait qu'un côté. Il garde maintenant l'orientation du joueur.

## 5. Ce qui n'a PAS pu être vérifié
- Rien n'a tourné dans Studio. Le ressenti réel du poids reste à juger (arrêt sur image, secousse, rythme du combo),
  ainsi que les images par seconde.
- Il n'y a **pas de son**. C'est la moitié de l'impact d'un coup de poing : c'est le premier ajout à faire avec de
  vrais assets.
- Les symboles de la barre de raccourcis (✊ ◉ ✕ ») dépendent de la police Roblox.

## 6. À vérifier au premier lancement
- [ ] Play sans erreur rouge dans Output.
- [ ] Clic ×4 rapide : l'enchaînement est fluide, sans à-coup entre deux coups.
- [ ] Le poing touche la surface du mannequin, sans le traverser ni s'arrêter devant.
- [ ] L'arrêt sur image est perceptible sans être collant.
- [ ] La queue de crinière et les pans du manteau suivent sans rester raides.
- [ ] Le Fracas entre les deux mannequins : les deux sont attirés puis frappés.
