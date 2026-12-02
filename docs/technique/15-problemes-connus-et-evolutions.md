# Problèmes connus et évolutions

Cette liste sépare les constats du dépôt des pistes futures. Elle ne modifie ni ne corrige le code.

## Constats

| Priorité | Constat | Preuve / conséquence |
|---|---|---|
| Haute si exposée publiquement | API Node sans authentification ni rate limit | `server.js`; les routes de validation sont publiques et l'état de déploiement Render doit être vérifié |
| Haute | Upload Cloudinary repose sur un preset navigateur dont les restrictions ne sont pas dans le dépôt | `core/config.js`, `wardrobe.js`; vérifier quotas et contraintes côté console |
| Moyenne | L'état du déploiement automatique Render n'est pas confirmé et aucun workflow CI n'est identifié | `render.yaml` active `autoDeploy`, mais le dernier état consigné dans `DEPLOIEMENT.md` indique que l'intégration GitHub n'était pas connectée ; le Blueprint seul ne prouve pas l'état du service |
| Moyenne | Aucun mécanisme de sauvegarde/restauration Firestore documenté ou automatisé | pas de script identifié |
| Moyenne | Tests E2E et intégrations réelles Firebase/Cloudinary absents | suite `node:test` teste surtout fonctions et contrats |
| Moyenne | Suppression d'un vêtement n'établit pas de suppression de l'asset Cloudinary | risque de fichiers distants orphelins |
| À confirmer | Données et paramétrage réels de rétention, consentement et localisation chez les prestataires | configuration hors dépôt |

## Évolutions proposées

| Priorité | Proposition |
|---|---|
| Critique avant exposition publique | Protéger/limiter l'API et vérifier les règles Firestore et presets fournisseur en environnement dédié |
| Haute | Confirmer la liaison GitHub et le mode de déploiement effectif dans Render ; ajouter un workflow CI pour les contrôles automatisés |
| Haute | Ajouter tests d'intégration Firebase Emulator et parcours E2E connectés |
| Haute | Formaliser sauvegardes, restauration, observabilité et gestion des erreurs de production |
| Moyenne | Ajouter nettoyage/expiration des images Cloudinary supprimées/remplacées |
| Moyenne | Instrumenter performance et accessibilité dans une CI reproductible |
| Faible | Enrichir le catalogue exemple et les contenus du lookbook |

Ces propositions sont des pistes, pas des fonctionnalités actuelles. La liste n'est pas une analyse dynamique ou un test d'intrusion.
