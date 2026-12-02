# TESTS.md — Cas de vérification et résultats

Dix cas principaux, plus douze cas bonus. Les cas automatisés sont exécutés
par `npm test`. Les cas navigateur sont marqués honnêtement « non exécuté »
lorsqu'ils n'ont pas été joués dans cet environnement.

Dernière exécution de la suite complète : 2 décembre 2026, 140 tests réussis,
0 échec. Les résultats manuels ci-dessous restent distincts de cette suite.

## Synthèse

| # | Cas | Type | Résultat |
| --- | --- | --- | --- |
| 1 | Démarrage sur machine vierge | Automatisé + manuel | Pass (serveur) |
| 2 | Pages et assets servis | Automatisé | Pass |
| 3 | Authentification et redirection | Manuel navigateur | Non exécuté |
| 4 | Création d'un vêtement valide | Manuel Firestore | Non exécuté |
| 5 | Rejet d'un vêtement sans nom/couleur | Manuel + règles | Non exécuté |
| 6 | Lecture et filtrage de la garde-robe | Manuel navigateur | Non exécuté |
| 7 | Modification d'un vêtement | Manuel navigateur | Non exécuté |
| 8 | Suppression d'un vêtement | Manuel navigateur | Non exécuté |
| 9 | Couche chaude obligatoire | Automatisé | Pass |
| 10 | Hoodie interdit avec polo/chemise | Automatisé | Pass |
| 11 | Chic et Minimaliste sans t-shirt | Automatisé | Pass |
| 12 | API : payload invalide rejeté | Automatisé | Pass |
| 13 | Blouson/veste ajouté par temps froid | Automatisé | Pass |
| 14 | Streetwear sans polo ni chemise | Automatisé | Pass |
| 15 | Chic avec cravate ou nœud papillon | Automatisé | Pass |
| 16 | Choix caméra ou documents | Automatisé | Pass |
| 17 | Valise minimale et réutilisation | Automatisé | Pass |
| 18 | Valise : erreurs, limites et Streetwear | Automatisé | Pass |
| 19 | Formulaire valise accessible | Automatisé | Pass |
| 20 | Géocodage destination | Automatisé | Pass |
| 21 | Météo filtrée sur la période | Automatisé | Pass |
| 22 | Sauvegarde manuelle de la semaine | Automatisé | Pass |

## Cas détaillés

### Cas 1 — Démarrage sur machine vierge

- **Précondition** : Node.js 20+, dépôt cloné, aucune dépendance installée.
- **Action** : `npm install` puis `npm start`.
- **Attendu** : le serveur écoute sur `http://127.0.0.1:5000`, `/api/health`
  répond `200` avec `status: "ok"`.
- **Résultat** : Pass pour le serveur et l'API. Le parcours navigateur complet
  (connexion Firebase) n'a pas été exécuté dans cet environnement.
- **Référence** : `tests/server-api.test.mjs`, cas « GET /api/health ».

### Cas 2 — Pages et assets servis

- **Action** : `GET /`, `GET /outfits.html`, `GET /js/shared/outfit-matcher.js`.
- **Attendu** : `200`, types MIME corrects, HTML contenant `StyleAI`.
- **Résultat** : Pass.
- **Référence** : test « le serveur sert l'application statique ».

### Cas 3 — Authentification et redirection

- **Action** : ouvrir `outfits.html` sans session.
- **Attendu** : redirection vers `login.html`, pas d'accès aux données.
- **Résultat** : non exécuté — information manquante (pas de navigateur piloté
  dans cet environnement). Le code `auth.js` implémente `initAuth` et les pages
  appellent la redirection.

### Cas 4 — Création d'un vêtement valide

- **Action** : ouvrir la modale, saisir un nom, une catégorie, une couleur,
  valider.
- **Attendu** : document créé sous `users/{uid}/clothes`, toast de succès,
  carte visible.
- **Résultat** : non exécuté — dépend de Firebase Auth/Firestore réels.
  La validation Firestore est prête dans `firestore.rules`.

### Cas 5 — Rejet d'un vêtement sans nom/couleur

- **Action** : soumettre le formulaire avec un nom vide ou sans couleur.
- **Attendu** : message explicite, aucune écriture.
- **Résultat** : non exécuté côté navigateur. La validation client existe
  (`wardrobe.js`) et les règles Firestore refusent un document sans `name` ou
  `colors`.

### Cas 6 — Lecture et filtrage

- **Action** : ajouter plusieurs vêtements, filtrer par catégorie.
- **Attendu** : seuls les vêtements de la catégorie sont affichés, compteur à jour.
- **Résultat** : non exécuté — navigateur/Firebase requis.

### Cas 7 — Modification

- **Action** : cliquer sur « Modifier », changer le nom, enregistrer.
- **Attendu** : le document est mis à jour, `updatedAt` est renseigné, la carte
  reflète le nouveau nom.
- **Résultat** : non exécuté — navigateur/Firebase requis. Le bouton et
  `updateDoc` sont implémentés.

### Cas 8 — Suppression

- **Action** : cliquer sur la corbeille ; vérifier que la modale intégrée nomme
  le vêtement et sa catégorie, puis confirmer ou annuler.
- **Attendu** : document supprimé, carte retirée, toast.
- **Résultat** : message contextualisé automatisé ; suppression Firestore et
  interaction de la modale non exécutées dans un navigateur connecté.

### Cas 9 — Couche chaude obligatoire

- **Action** : valider une tenue sans pull ni hoodie.
- **Attendu** : refus avec message « chaque tenue doit contenir une couche
  chaude : un pull ou un hoodie ».
- **Résultat** : Pass (tests `outfit-rules-chic.test.mjs`, `outfit-matcher.test.mjs`).

### Cas 10 — Hoodie interdit avec polo/chemise

- **Action** : valider polo + hoodie, puis chemise + hoodie.
- **Attendu** : refus dans les deux cas ; hoodie accepté uniquement avec t-shirt.
- **Résultat** : Pass.

### Cas 11 — Chic et Minimaliste sans t-shirt

- **Action** : valider t-shirt + pull en Chic, puis en Minimaliste ; tester
  chemise + pull.
- **Attendu** : t-shirt refusé, chemise/polo + pull accepté, hoodie refusé,
  Minimaliste identique à Chic sur ces règles.
- **Résultat** : Pass.

### Cas 12 — API : payload invalide rejeté

- **Action** : `POST /api/outfits/validate` avec `{ pieces: [{category:"haut"}],
  style:"casual" }`.
- **Attendu** : `400`, `error: "invalid_request"`, message sur `name`.
- **Résultat** : Pass.

### Cas 13 — Blouson/veste par temps froid

- **Action** : composer une tenue Chic avec un blouson en garde-robe, à 3–8 °C.
- **Attendu** : la tenue contient une pièce de slot `VESTE` (blouson ou manteau).
- **Résultat** : Pass.
- **Référence** : test « resolveChicOutfit ajoute un blouson quand il fait froid ».

### Cas 14 — Streetwear sans polo ni chemise

- **Action** : valider polo + pull + jean + baskets en Streetwear, puis
  t-shirt + pull.
- **Attendu** : polo et chemise refusés ; t-shirt accepté ; une réponse IA avec
  polo est corrigée en t-shirt si possible, sinon message précis.
- **Résultat** : Pass.
- **Référence** : tests « Streetwear refuse les polos et les chemises »,
  « Streetwear corrige un polo en t-shirt » et « Streetwear exclut polo et
  chemise » du moteur de style.

### Cas 15 — Chic avec cravate ou nœud papillon

- **Action** : composer une tenue Chic avec une chemise, un pull, un pantalon,
  des chaussures habillées et une cravate ou un nœud papillon.
- **Attendu** : la tenue contient la cravate ou le nœud papillon ; avec un polo,
  aucun n'est ajouté ; Minimaliste n'en ajoute jamais.
- **Résultat** : Pass.
- **Référence** : tests « Chic ajoute une cravate ou un nœud papillon » et
  « Chic n'ajoute pas de cravate avec un polo ».

### Cas 16 — Choix caméra ou documents

- **Action** : ouvrir la modale d'ajout de vêtement, puis cliquer sur
  « Prendre une photo » ou « Choisir une image ».
- **Attendu** : « Prendre une photo » ouvre une modale avec le flux caméra
  (`getUserMedia`), un bouton « Capturer » et un bouton « Annuler » ;
  « Choisir une image » ouvre le sélecteur de documents. En cas de caméra
  indisponible ou refusée, un message explicite et un repli vers les documents
  sont proposés. Les deux alimentent le même aperçu et la même analyse.
- **Résultat** : Pass (structure HTML et branchement JS vérifiés).
- **Référence** : `tests/wardrobe-upload.test.mjs`.

### Cas 17 — Valise minimale et réutilisation

- **Action** : planifier 5 jours Casual avec une garde-robe complète.
- **Attendu** : chaque jour a une tenue valide, toutes les pièces de chaque tenue
  sont dans la valise, au moins une pièce sert plusieurs jours.
- **Résultat** : Pass.
- **Référence** : `tests/trip-planner.test.mjs`.

### Cas 18 — Valise : erreurs, réutilisation et Streetwear

- **Action** : tester l'absence de pull/chemise, un séjour de 15 jours avec
  lessive possible, puis un séjour Streetwear avec un polo en garde-robe.
- **Attendu** : messages précis, au plus deux bas et deux robes et un manteau
  réutilisé quand la météo le permet, aucun polo ni chemise en Streetwear.
- **Résultat** : Pass.

### Cas 19 — Formulaire valise accessible

- **Action** : inspecter `trip.html` et `trip.js`.
- **Attendu** : labels, fieldsets, styles, possibilité de lessive, `aria-live`, liste des
  valises, boutons Sauvegarder/Rouvrir/Supprimer et appels météo/planificateur.
- **Résultat** : Pass.
- **Référence** : `tests/trip-ui.test.mjs`.

### Cas 20 — Géocodage destination

- **Action** : géocoder « Lisbonne » avec une réponse Open-Meteo simulée.
- **Attendu** : nom complet, pays et coordonnées.
- **Résultat** : Pass.
- **Référence** : `tests/trip-weather.test.mjs`.

### Cas 21 — Météo filtrée sur la période

- **Action** : demander les prévisions du 11 au 12 novembre sur une réponse
  contenant quatre jours.
- **Attendu** : seuls les deux jours du séjour sont retournés, avec températures
  et pluie.
- **Résultat** : Pass.

### Cas 22 — Historique des semaines sauvegardées

- **Action** : générer deux semaines en les sauvegardant explicitement, rouvrir
  la première, la modifier, sauvegarder les changements, puis supprimer une
  sauvegarde.
- **Attendu** : la génération seule ne fait aucune écriture ; le bouton
  « Sauvegarder ma semaine » crée un document distinct dans
  `users/{uid}/outfits/{weekId}`. Les actions « Rouvrir » et « Supprimer » sont
  disponibles. Une semaine rouverte puis modifiée met à jour son document après
  une nouvelle action de sauvegarde.
- **Résultat** : Pass (branchement Firestore vérifié par test automatisé ; le
  compte Firebase réel reste à valider manuellement).

### Cas 23 — Réessai automatique d'une journée en échec

- **Action** : lancer la génération complète avec une journée échouée au premier
  passage.
- **Attendu** : l'application relance automatiquement cette journée une fois,
  sans attendre un clic sur « Réessayer cette journée ». Les règles de style et
  les contraintes de garde-robe restent appliquées.
- **Résultat** : Pass (branchement vérifié par test automatisé ; la composition
  réelle dépend des pièces disponibles et du service de validation).

### Cas 24 — Style alternatif si des vêtements manquent

- **Action** : afficher une journée impossible à composer et choisir une
  proposition de style alternatif.
- **Attendu** : le bandeau propose Casual, Rock ou Streetwear, jamais Chic ni
  Minimaliste ; le choix met à jour le style de la journée et relance sa tenue.
- **Résultat** : Pass (présence du bandeau, liste autorisée et branchement de
  génération couverts par test automatisé).

### Cas 25 — Première et seconde couches lisibles dans les tenues

- **Action** : afficher une tenue avec t-shirt et pull.
- **Attendu** : le t-shirt est étiqueté « Première couche » et le pull
  « Seconde couche », même si la catégorie source est « haut » pour les deux.
- **Résultat** : Pass (mapping de slot et rendu vérifiés par test automatisé).

### Cas 26 — Choix de pièces Streetwear reconnaissables

- **Action** : composer une tenue Streetwear avec des basiques et des pièces
  marquées disponibles dans la garde-robe.
- **Attendu** : préférence au t-shirt graphique, au hoodie oversize et au
  pantalon cargo sans enfreindre les règles de base et de couche chaude.
- **Résultat** : Pass (test déterministe du générateur).

### Cas 27 — Filtre de catégorie sur toute la garde-robe

- **Action** : sélectionner une catégorie dont les vêtements ne figurent pas
  dans les six premières pièces de la vue « Tous ».
- **Attendu** : la catégorie interroge toutes ses pièces directement, sans
  exiger de charger les pages globales précédentes ; « Tous » conserve sa
  pagination.
- **Résultat** : Pass (tests de construction de requête dans
  `tests/wardrobe-query.test.mjs`). Le comportement avec le projet Firestore réel
  reste à vérifier en navigateur.

### Cas 28 — Confirmation de suppression contextualisée

- **Action** : préparer une confirmation pour un vêtement, une semaine, une
  valise et un compte.
- **Attendu** : chaque message nomme le bon type d'élément et, si disponible,
  son nom ; vêtements, semaines et valises utilisent une modale du site plutôt
  qu'une boîte native du navigateur.
- **Résultat** : Pass pour les messages (`tests/deletion-messages.test.mjs`).
  Interaction clavier et rendu de la modale à confirmer manuellement.

## Commandes et résultats

```text
npm test
ℹ tests 111
ℹ pass 111
ℹ fail 0
```

Résultat relancé le 17 novembre 2026 après les ajustements de conformité.

## Ce qui n'est pas couvert

- Parcours navigateur complet avec Firebase réel (connexion, upload Cloudinary,
  analyse d'image) : information manquante dans cet environnement.
- Rendu visuel et responsive : non exécuté.
- Déploiement Firebase/Cloud Functions : non exécuté.
