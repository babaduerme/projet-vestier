# Architecture technique

## Vue d'ensemble

Le navigateur charge des documents HTML statiques et des modules ES. Les pages importent des modules métier partagés, puis communiquent directement avec Firebase, Cloudinary et Open-Meteo. Le serveur `server.js` sert `public/` et expose des validations HTTP qui réutilisent `public/js/shared/outfit-matcher.js`.

```mermaid
flowchart LR
  U[Utilisateur] --> B[Navigateur]
  B -->|HTML CSS JS| N[Serveur Node server.js]
  N -->|fichiers statiques| B
  B -->|Auth et Firestore SDK| F[Firebase Auth / Firestore]
  B -->|POST image| C[Cloudinary]
  B -->|géocodage et prévisions| O[Open-Meteo]
  B -->|classification à la demande| X[CDN jsDelivr / Transformers.js]
  B -->|validation HTTP facultative| N
  N --> M[outfit-matcher.js]
  B --> G[outfit-generator.js / trip-planner.js]
  G --> M
```

## Frontière des responsabilités

| Partie | Responsabilité | Dépendances principales |
|---|---|---|
| Pages `public/*.html` | Structure et points d'entrée UI | CSS, modules page |
| `public/js/auth` | Session, navigation et compte | Firebase Auth, DOM |
| `public/js/wardrobe` | Formulaire, classification, CRUD | Firestore, Cloudinary, matcher |
| `public/js/outfits` | Planning et sauvegarde | générateur, matcher, météo, Firestore, API facultative |
| `public/js/trip` | Formulaire de voyage et persistance | planificateur, météo, Firestore |
| `public/js/shared` | Règles et calculs purs | données passées en arguments |
| `server.js` | Serveur statique et validations | Node natif, matcher partagé |
| `firestore.rules` | Autorisation et contraintes de documents | identité Firebase |

## Flux d'une tenue

```mermaid
sequenceDiagram
  actor U as Utilisateur
  participant UI as Page outfits
  participant DB as Firestore
  participant W as Open-Meteo
  participant G as outfit-generator
  participant V as outfit-matcher
  participant API as API Node (facultative)
  U->>UI: choisit les styles des jours
  UI->>DB: lit garde-robe et styles
  UI->>W: demande les prévisions
  UI->>G: vêtements + style + météo
  G->>V: valide chaque composition
  V-->>G: valide ou erreurs / slots manquants
  G-->>UI: tenue sûre ou échec explicite
  UI->>API: validation serveur si disponible
  API-->>UI: résultat ou indisponibilité
  UI->>DB: sauvegarde snapshot après assainissement
```

## Flux d'image

L'utilisateur choisit un fichier ou capture une image. Le module de garde-robe lance le classifieur CLIP chargé depuis jsDelivr, analyse les pixels pour suggérer une couleur, laisse l'utilisateur vérifier/corriger les propositions, téléverse le fichier via l'API Cloudinary, valide les champs et enregistre le vêtement dans Firestore. Les échecs de chargement du modèle ou du téléversement sont traités côté interface ; le détail est dans [la garde-robe](04-fonctionnalites/garde-robe.md).

## Principes transversaux

- Le moteur de composition est déterministe et local, sans appel de modèle génératif.
- La validation locale protège le parcours ; `server.js` ajoute une validation HTTP, et Firestore valide les écritures persistées.
- La météo peut être absente : les écrans et le planificateur exposent cette absence plutôt que d'inventer une prévision.
- La persistance navigateur peut accélérer l'affichage, mais Firestore reste la source distante.

Les diagrammes source sont dans [schemas](schemas/architecture-globale.mmd).
