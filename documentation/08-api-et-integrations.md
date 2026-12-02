# API et intégrations

## API HTTP interne

Préfixe: serveur courant (`127.0.0.1:5000` par défaut). Les erreurs de validation utilisent `400` et `{error:"invalid_request", message}`. JSON manquant/mal formé, mauvais content type et corps trop gros donnent respectivement 400, 415 ou 413. Route `/api/` inconnue: 404 JSON.

| Méthode et route | Entrée | Réponse nominale | Auth |
|---|---|---|---|
| `GET /api/health` | aucune | statut, service, version, horodatage | aucune |
| `POST /api/clothes/validate` | `{cloth: {...}}` ou vêtement | `{valid:true, cloth: normalisé}` | aucune |
| `POST /api/outfits/validate` | `{pieces, style, weather?}` | `{isValid, errors, missingSlots}` | aucune |
| `POST /api/outfits/check-wardrobe` | `{wardrobe, style?}` | résultat de complétude | aucune |
| `POST /api/outfits/chic` | `{wardrobe, style?, weather?, avoidIds?}` | composition formelle résultante | aucune |
| `POST /api/outfits/validate-response` | `{response, wardrobe, style?, weather?}` | validation/réparation du matcher | aucune |

Les bornes de chaque champ et la logique détaillée sont dans `server.js`. Cette API ne lit ni n'écrit Firestore. `/api/outfits/validate-response` porte un nom historique : le dépôt n'effectue pas d'appel à un modèle externe pour obtenir `response`.

### Contrats de validation exacts

| Route | Contrôle d'entrée notable | Réponse / comportement métier |
|---|---|---|
| `POST /api/clothes/validate` | objet `cloth` (ou corps direct), nom 1–80, catégorie autorisée, couleurs 1–200, motif `uni`/`motif` (par défaut `uni`), description ≤500, URL image HTTPS ≤1000 | 200 `{valid:true, cloth}`. Le vêtement retourné contient nom, catégorie normalisée, type et slot dérivés, motif, couleur, `colorSource:"user"`, confiance, description et URL null/string. |
| `POST /api/outfits/validate` | `pieces` de 1–20; chaque pièce doit être un objet avec `name` non vide ≤80; `category`, `colors`, `type`, `slot`, `description` s'ils existent sont strings; description ≤500; catégorie si fournie doit appartenir au domaine; style obligatoire et reconnu; météo facultative | 200 même si composition invalide : `{isValid, errors, missingSlots}`. La distinction erreur HTTP / invalidité métier est donc importante. |
| `POST /api/outfits/check-wardrobe` | `wardrobe` de 0–200 objets de pièce; style facultatif, défaut `casual` | 200 résultat de `checkWardrobeCompleteness`; sert à expliquer le contenu manquant avant composition. |
| `POST /api/outfits/chic` | `wardrobe` 0–200; style par défaut `chic` mais le validateur formel choisit Chic ou Minimaliste; `avoidIds` ≤500; météo facultative | 200 résultat de `resolveFormalOutfit` : succès, pièces, style, justification ou message et slot manquant. `avoidIds` est une préférence de diversité et non une exclusion absolue. |
| `POST /api/outfits/validate-response` | `response` obligatoire; wardrobe 0–200; style facultatif; météo facultative | 200 objet issu de `validateMatcherResponse`, qui peut accepter, réparer ou rejeter la réponse structurée. |

Les styles acceptés après normalisation accent/casse sont `casual`, `chic`, `minimaliste`, `rock`, `streetwear`. Les champs météo numériques acceptés incluent min/max/temp, variantes `temperature_*`, pluie/probabilité; température est bornée à -50…60 °C et pluie à 0…100. `type` et `label` météo sont limités à 40 caractères.

### Codes HTTP et erreurs

| Situation | Code | Corps utile |
|---|---:|---|
| Validation de schéma/entrée métier impossible | 400 | `{error:"invalid_request", message:"…"}` |
| Corps dépassant 1 000 000 octets | 413 | erreur structurée si la requête peut encore être répondue |
| `Content-Type` autre que JSON | 415 | `{error:"invalid_request", message:"Content-Type application/json requis."}` |
| JSON mal formé / corps illisible | 400 | message de lecture ou JSON invalide |
| Méthode autre que GET/HEAD pour fichier statique | 405 | `{error:"method_not_allowed"}` |
| Chemin statique sortant de `public/` | 403 | texte `Accès interdit.` |
| Route `/api/` inconnue | 404 | `{error:"not_found", message:"Route API inconnue."}` |
| Fichier statique absent | 404 | page `public/404.html` |
| Exception non prévue | 500 | `{error:"server_error", message:"Erreur interne du serveur."}` |

`GET /api/health` retourne `status`, `service`, version `1.0.0` et `timestamp` ISO. Les réponses JSON définissent `Cache-Control: no-store` et `X-Content-Type-Options: nosniff`.

### Exemples

```http
GET /api/health
```

```json
{"status":"ok","service":"styleai-api","version":"1.0.0","timestamp":"2026-12-02T10:00:00.000Z"}
```

```json
{"cloth":{"name":"Pull beige","category":"haut","colors":"beige","pattern":"uni"}}
```

Réponse valide: `valid: true` et un vêtement normalisé (type/slot calculés, description vide si absente, image éventuellement nulle). Les champs de réponse complets sont déterminés par le code.

## Services externes

| Service | Utilisation | Identifiants / limites |
|---|---|---|
| Firebase Authentication / Firestore | Comptes et données directement depuis le navigateur | SDK 10.14.1 ; configuration client dans `core/config.js` |
| Cloudinary | Téléversement direct d'images | Cloud name et upload preset publics dans la config ; preset doit être limité côté fournisseur |
| Open-Meteo | Géocodage et prévisions | Endpoints publics, aucun secret déclaré |
| jsDelivr | Code Transformers.js et modèle CLIP | Téléchargement requis pour la classification |
| Google Fonts | Polices chargées par les pages | dépendance réseau, repli CSS |

### Échanges externes

**Upload d'image.** Le navigateur optimise l'image, construit un `FormData` et l'envoie directement à `https://api.cloudinary.com/v1_1/{cloud}/image/upload`. La réponse fournit l'URL Cloudinary; elle est validée puis enregistrée dans le vêtement Firestore. Le serveur Node ne reçoit pas les octets de l'image.

**Météo.** Le géocodage appelle `https://geocoding-api.open-meteo.com/v1/search` avec un résultat (`count=1`) et langue française. Les prévisions appellent `/v1/forecast` avec coordonnées, timezone `auto`, séries quotidiennes température min/max, pluie, vent, code WMO. La semaine demande sept jours; le mode voyage demande seize jours, filtre ensuite sur les dates du séjour. Les limites réseau utilisent des `AbortController` (environ 6,5 à 8 secondes selon l'appel).

**Classification.** Le module charge d'abord le paquet depuis jsDelivr, lequel peut ensuite charger les poids du modèle. La classification s'exécute dans le navigateur, tandis que le fichier est envoyé séparément à Cloudinary pour persistance.

Ces échanges directs depuis le navigateur impliquent les politiques CORS et la disponibilité des domaines CDN/fournisseurs. Aucun proxy ou cache HTTP serveur de ces services n'est implémenté.

Le navigateur communique directement avec les fournisseurs ; seules les routes précédées d'une API locale passent par `server.js`.
