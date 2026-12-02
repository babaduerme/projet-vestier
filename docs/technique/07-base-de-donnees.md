# Base de données

Firestore est la seule base identifiée. Aucun SQL, schéma relationnel, migration ou sauvegarde automatisée n'est présent dans le dépôt.

## Collections

| Chemin | Entité | Champs représentatifs / contraintes |
|---|---|---|
| `users/{uid}` | Racine utilisateur | Accès propriétaire uniquement ; aucune autre donnée racine imposée |
| `users/{uid}/clothes/{clothId}` | Vêtement | `name`, `category`, `type`, `slot`, `pattern`, `colors`, description, image HTTPS, métadonnées couleur, dates |
| `users/{uid}/outfits/{weekId}` | Semaine enregistrée | `outfits` (0–7 entrées snapshot), `updatedAt` |
| `users/{uid}/settings/weeklyStyles` | Styles planifiés | Une valeur autorisée pour chacun des sept jours |
| `users/{uid}/trips/{tripId}` | Voyage | destination, dates, styles, ids sélectionnés/cochés, snapshot météo, plan snapshot, timestamps |

Les types et contraintes sont définis exactement dans [firestore.rules](../../firestore.rules). `docs/DATA_MODEL.md` conserve un point d’accès stable vers ce chapitre ; les contraintes réellement exécutées restent celles de `firestore.rules`.

## Schémas appliqués par les règles

Les règles Firestore sont le validateur persistant réellement exécuté. Il faut distinguer les contraintes requises, les champs facultatifs et les conventions que le code client respecte sans que les règles les imposent.

### Vêtements — `users/{uid}/clothes/{clothId}`

| Champ | Type Firestore attendu | Présence / domaine vérifié par `isValidCloth` |
|---|---|---|
| `name` | string | Obligatoire, 1–80 caractères |
| `category` | string | Obligatoire ; `haut`, `bas`, `robe`, `manteau`, `chaussures`, `accessoires`, `ensemble` |
| `type` | string | Obligatoire, 1–30 caractères |
| `slot` | string ou null | Obligatoire par lecture de `data.slot`; null ou `BASE`, `COUCHE`, `VESTE`, `BAS`, `ROBE`, `CHAUSSURES`, `ACCESSOIRE` |
| `colors` | string | Obligatoire, 1–200 caractères |
| `pattern` | string | Facultatif ; si présent, longueur ≤30 (les règles ne limitent pas les valeurs à `uni`/`motif`) |
| `description` | string | Facultatif ; longueur ≤500 |
| `imageUrl` | string ou null | Facultatif ; ≤1000, vide, null ou préfixe `https://` |
| `colorSource` | string | Facultatif ; aucune liste de valeurs imposée |
| `colorConfidence` | string | Facultatif ; aucune liste de valeurs imposée |
| `createdAt`, `updatedAt` | timestamp côté client | Ajoutés par l'interface, mais type/présence non vérifiés par `isValidCloth` |
| `id`, `isContradictory` | propriété client | `id` est généralement injecté depuis l'identifiant du document à la lecture ; la règle ne l'exige pas. `isContradictory` peut être écrit lors d'une normalisation, mais son type n'est pas contrôlé ici. |

Point de vigilance vérifié : contrairement aux règles des semaines et voyages, `isValidCloth` n'utilise pas `keys().hasOnly(...)`. Les propriétés non listées ne sont donc pas exclues par le schéma actuel. La validation applicative peut être plus stricte que la règle dans certains chemins.

### Semaines — `users/{uid}/outfits/{weekId}`

Le document racine accepte exactement `outfits` et `updatedAt`. `outfits` doit être une liste de 0 à 7 objets. `updatedAt` peut être une chaîne ISO (forme utilisée par la sauvegarde hebdomadaire) ou un timestamp.

Chaque entrée n'autorise que `id`, `dayKey`, `name`, `style`, `styleBadge`, `pieces`, `missingSlots`, `description`, `manque`, `weather`, `weatherSummary`, `isError` et `isSkipped`. Parmi ces champs, `pieces` est le seul explicitement obligatoire dans `isValidOutfitEntry`; il doit être une liste de 0 à 20 éléments. Les autres bornes sont : id ≤100, jour dans les sept clés anglaises, nom ≤80, badge ≤40, style parmi chaîne vide et les cinq styles, 10 slots manquants maximum, description ≤500, `manque` nul ou ≤200, météo map ou null, résumé ≤200, booléens pour les indicateurs.

Les règles contrôlent jusqu'à sept entrées explicitement par index. Elles ne valident pas la structure interne de chaque pièce dans `pieces` ni la validité métier de la tenue. `sanitizeOutfitForStorage` limite et nettoie les valeurs avant écriture ; `validateOutfit` reste le contrôle métier dédié.

### Styles — `users/{uid}/settings/weeklyStyles`

Le document n'accepte que sept clés obligatoires : `monday`, `tuesday`, `wednesday`, `thursday`, `friday`, `saturday`, `sunday`. Chaque valeur doit être `""`, `casual`, `chic`, `minimaliste`, `rock` ou `streetwear`. La clé du document doit être exactement `weeklyStyles`; les autres documents `settings` sont refusés à l'écriture. Le client lit Firestore après le cache local puis met à jour les sept jours avec `setDoc(..., {merge:true})`.

### Voyages — `users/{uid}/trips/{tripId}`

Clés autorisées à la racine : `destination`, `startDate`, `endDate`, `styles`, `laundryAvailable`, `pieceIds`, `checkedPieceIds`, `weatherSnapshot`, `plan`, `createdAt`, `updatedAt`, `maxPieces`, `cabin`. Destination : 1–200 caractères. Dates : chaînes au format `YYYY-MM-DD` comparées lexicalement avec début ≤ fin. Styles : liste de 1 à 5 valeurs parmi les cinq styles. Les ids choisis/cochés : listes de 100 maximum. `weatherSnapshot` : liste de 1 à 21 éléments.

`plan` n'accepte que `pieces`, `days`, `totalPieces`, `combinations`, `pieceIds`, `maxPieces`, `cabin`. Les listes `pieces` et `pieceIds` font 100 éléments maximum ; `days` contient 1 à 21 éléments ; compteurs numériques de 0 à 100. `laundryAvailable` doit être booléen si présent. `maxPieces` est facultatif, null ou nombre de 1 à 30 ; `cabin` est booléen si présent.

La règle ne valide pas en profondeur les objets de `weatherSnapshot`, `plan.pieces` ou `plan.days`; elle vérifie surtout les conteneurs et tailles. Le client inclut des timestamps serveur à la création et à la modification, mais leur présence/type n'est pas imposé par `isValidTrip`.

## Relations et snapshots

Les collections sont isolées sous l'UID. Les tenues et plans de voyage embarquent des snapshots de vêtements pour rester affichables indépendamment d'une modification ultérieure du dressing. Les ids de pièces servent aussi à lier les sélections courantes, mais aucune contrainte de clé étrangère Firestore n'existe.

```mermaid
erDiagram
  USER ||--o{ CLOTH : owns
  USER ||--o{ WEEK : saves
  USER ||--|| WEEKLY_STYLES : configures
  USER ||--o{ TRIP : plans
  WEEK ||--o{ OUTFIT_SNAPSHOT : contains
  OUTFIT_SNAPSHOT ||--o{ CLOTH_SNAPSHOT : embeds
  TRIP ||--o{ DAY_PLAN : embeds
  DAY_PLAN ||--o{ CLOTH_SNAPSHOT : embeds
```

Le diagramme montre une relation logique ; Firestore ne crée pas de relations relationnelles ni de clés étrangères.

## Validation et index

`firestore.rules` vérifie le propriétaire, les types, les champs autorisés pour les semaines/voyages, les longueurs et tailles de listes. La validation complète de composition des tenues n'est pas rejouée dans les règles. `firestore.indexes.json` déclare `indexes: []` et `fieldOverrides: []`. Les requêtes actuelles reposent sur les index automatiques simples : écoute de collection, égalité sur `category`, pagination `limit`/curseur et ordre décroissant par `createdAt` pour les voyages. Une nouvelle combinaison filtre/tri peut demander un index composite créé par Firebase.

## Opérations

Les modules `wardrobe.js`, `outfits/index.js` et `trip.js` lisent/créent/modifient/suppriment les documents de leurs sous-collections avec le SDK navigateur. Vêtements, tenues et voyages utilisent des `onSnapshot` dans les parcours visibles ; les modifications reçues peuvent donc actualiser l'écran sans rechargement. La pagination du dressing « Tous » utilise `limit(pageSize)` et `startAfter(lastSnapshot)`; le filtre catégorie interroge directement toute la catégorie, sans pagination. Aucun mécanisme d'export global ni suppression en cascade n'a été identifié. Les snapshots augmentent la taille des documents ; les limites Firestore et la taille maximale des documents restent à considérer pour les voyages longs et alternatives embarquées.
