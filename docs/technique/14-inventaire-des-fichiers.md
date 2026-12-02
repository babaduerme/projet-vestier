# Inventaire des fichiers importants

| Fichier | Responsabilité | Dépendances / utilisateurs |
|---|---|---|
| `server.js` | Serveur HTTP, routes API, validation des entrées, fichiers statiques | Node natif, matcher partagé ; testé par `server-api.test.mjs` |
| `public/js/shared/outfit-matcher.js` | Types, slots, validation, réparation, résolveur Chic, validation de réponse | Modules outfits, trip, serveur, tests |
| `public/js/shared/outfit-generator.js` | Génération et alternatives déterministes | Page outfits, matcher |
| `public/js/trip/trip-planner.js` | Sélection des vêtements et tenues du séjour | Page trip, matcher, générateur |
| `public/js/shared/styles/styles-config.js` | Catalogue de cinq styles | Moteur style, utilitaires |
| `public/js/shared/styles/style-engine.js` | Filtrage, scoring et composition par style | Style config, matcher |
| `public/js/shared/styles/style-rules.js` | Expressions de règles et palettes | moteur/utilitaires styles |
| `public/js/shared/weather/weather.js` | Géocodage, prévisions, formatage météo | pages outfits et trip, Open-Meteo |
| `public/js/core/config.js` | Initialisation Firebase Auth/Firestore, config Cloudinary | modules de page |
| `public/js/core/api-client.js` | Appels HTTP de validation avec timeout/repli | page outfits et garde-robe |
| `public/js/auth/auth.js` | Session, navigation et redirection | pages métier |
| `public/js/auth/account-settings.js` | Paramètres et actions de compte | page wardrobe/navigation, Firebase Auth |
| `public/js/wardrobe/wardrobe.js` | CRUD, upload, affichage et événements de dressing | config, Firestore, Cloudinary, classifier, analyse couleur |
| `public/js/wardrobe/garment-classifier.js` | Classification CLIP dans le navigateur | Transformers.js et CDN |
| `public/js/wardrobe/color-analysis.js` | Extraction/catégorisation de couleurs depuis pixels | traitement image et tests |
| `public/js/wardrobe/wardrobe-query.js` | Requêtes de dressing et pagination | garde-robe, Firestore |
| `public/js/outfits/index.js` | Orchestration du planning, génération, sauvegardes | Firestore, matcher/générateur, météo, API client |
| `public/js/trip/trip.js` | Formulaire et persistance de voyages | Firestore, météo, trip planner |
| `public/js/home/week-lookbook.js` | Données et rendu du lookbook de démonstration | index.html |
| `public/js/shared/demo-wardrobe.js` | Catalogue de vêtements d'exemple | page garde-robe |
| `public/js/core/ui-utils.js` | Échappement, confirmations, toast, URL d'image sûre | modules UI |
| `public/js/core/theme.js`, `visual-effects.js` | Thème et animations/transitions communes | pages HTML |
| `firestore.rules` | Autorisations et validation de schéma | Firestore |
| `firebase.json`, `firestore.indexes.json` | Hosting, association règles et index | Firebase CLI |
| `public/sw.js` | Cache des ressources statiques | navigateur |
| `tests/*.mjs` | Tests métier, API et contrats interface | `node:test`, `tests/run-all.mjs` |
