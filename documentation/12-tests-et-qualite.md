# Tests et qualité

## Résultat exécuté pendant l'audit

Commande `npm test`, exécutée le 2 décembre 2026 : **140 tests réussis, 0 échec, 0 ignoré**, durée rapportée par Node d'environ 1,9 seconde. Le compte-rendu PDF joint annonce 124 tests ; ce chiffre est dépassé par le résultat actuel.

Le runner `tests/run-all.mjs` lance la suite `node:test` dans un seul processus. Dix-sept fichiers de test sont présents.

## Couverture par domaine

| Fichiers | Domaine observé |
|---|---|
| `outfit-matcher.test.mjs`, `outfit-rules-chic.test.mjs` | types, slots, règles, compatibilité, validation/réparation |
| `outfit-generator.test.mjs`, `style-engine.test.mjs`, `style-rules.test.mjs` | génération, diversité, filtres et styles |
| `trip-planner.test.mjs`, `trip-ui.test.mjs`, `trip-weather.test.mjs` | optimisation du plan, contrat UI, météo voyage |
| `wardrobe-query.test.mjs`, `wardrobe-upload.test.mjs`, `color-analysis.test.mjs` | requêtes, contrat d'upload, extraction de couleurs |
| `server-api.test.mjs` | API HTTP et ressources statiques |
| `weekly-save.test.mjs`, `finish-criteria.test.mjs`, `deletion-messages.test.mjs` | sauvegardes, sécurité de rendu et messages |
| `weather-styles.test.mjs`, `redesign-contracts.test.mjs` | normalisation météo/styles, contrats HTML/CSS |

## Inventaire des 17 fichiers de test

`tests/run-all.mjs` découvre et importe séquentiellement : `color-analysis.test.mjs`, `deletion-messages.test.mjs`, `finish-criteria.test.mjs`, `outfit-generator.test.mjs`, `outfit-matcher.test.mjs`, `outfit-rules-chic.test.mjs`, `redesign-contracts.test.mjs`, `server-api.test.mjs`, `style-engine.test.mjs`, `style-rules.test.mjs`, `trip-planner.test.mjs`, `trip-ui.test.mjs`, `trip-weather.test.mjs`, `wardrobe-query.test.mjs`, `wardrobe-upload.test.mjs`, `weather-styles.test.mjs` et `weekly-save.test.mjs`.

Ils utilisent l'API intégrée `node:test`; les modules de logique pure sont importés directement. Certaines vérifications DOM/Firebase utilisent des contrats ou doubles/fakes, pas un vrai navigateur connecté à un projet Firebase.

## Limites de couverture

Les tests ne prouvent pas les opérations réelles contre un projet Firebase, l'envoi Cloudinary, la caméra sur appareil, les CDN/modèle en production, ni l'ensemble des parcours navigateur authentifiés. Aucune suite E2E Playwright/Cypress ou test d'émulateur Firebase n'est déclarée. Les tests de règles Firestore portent sur les contrats/structure, sauf exécution dédiée d'émulateur non constatée lors de cet audit.

## Recommandations

- Ajouter une suite E2E authentifiée avec Firebase Emulator et mocks contrôlés des services externes.
- Tester les règles Firestore dans l'émulateur, notamment accès croisés et suppression.
- Ajouter des cas d'échec réseau Cloudinary et téléchargement/initialisation du modèle CLIP.
- Établir des mesures d'accessibilité et performance reproductibles en CI.

Les recommandations ne sont pas implémentées dans le cadre de cet audit documentaire.

## Reproductibilité et lecture du résultat

La dernière sortie de `npm test` observée pendant l'audit annonce 140 tests passés. Le nombre varie avec le dépôt; `TESTS.md` conserve aussi une sortie historique à 111 tests. Pour communiquer un résultat, utiliser le résumé Node le plus récent et sa date. Les scripts ciblés exécutent seulement certains fichiers isolés et ne remplacent pas le runner complet.
