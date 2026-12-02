# Problèmes connus et évolutions

Cette liste sépare les constats du dépôt des pistes futures. Elle ne modifie ni ne corrige le code.

## Constats

| Priorité | Constat | Preuve / conséquence |
|---|---|---|
| Haute si publication publique | API Node sans authentification ni rate limit | `server.js`; acceptable pour validation locale, posture à revoir avant exposition |
| Haute | Upload Cloudinary repose sur un preset navigateur dont les restrictions ne sont pas dans le dépôt | `core/config.js`, `wardrobe.js`; vérifier quotas et contraintes côté console |
| Moyenne | Aucun déploiement Node ni pipeline CI/CD n'est identifié | `firebase.json` ne configure que Hosting statique/Firestore |
| Moyenne | Aucun mécanisme de sauvegarde/restauration Firestore documenté ou automatisé | pas de script identifié |
| Moyenne | Tests E2E et intégrations réelles Firebase/Cloudinary absents | suite `node:test` teste surtout fonctions et contrats |
| Moyenne | Suppression d'un vêtement n'établit pas de suppression de l'asset Cloudinary | risque de fichiers distants orphelins |
| À confirmer | Données et paramétrage réels de rétention, consentement et localisation chez les prestataires | configuration hors dépôt |

## Évolutions proposées

| Priorité | Proposition |
|---|---|
| Critique avant production publique | Définir l'architecture d'hébergement, protéger/limiter l'API et vérifier les règles et presets fournisseur en environnement dédié |
| Haute | Ajouter tests d'intégration Firebase Emulator et parcours E2E connectés |
| Haute | Formaliser sauvegardes, restauration, observabilité et gestion des erreurs de production |
| Moyenne | Ajouter nettoyage/expiration des images Cloudinary supprimées/remplacées |
| Moyenne | Instrumenter performance et accessibilité dans une CI reproductible |
| Faible | Enrichir le catalogue exemple et les contenus du lookbook |

Ces propositions sont des pistes, pas des fonctionnalités actuelles. La liste n'est pas une analyse dynamique ou un test d'intrusion.
