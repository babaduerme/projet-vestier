# Présentation générale

## Identité et objectif

StyleAI est une application web de garde-robe personnelle. Elle aide à inventorier des vêtements, préparer un planning de tenues et assembler une valise à partir des vêtements enregistrés, de styles et de données météorologiques. Le problème visé est le temps consacré chaque jour aux choix vestimentaires et à la préparation d'un séjour.

Le public visé est toute personne qui souhaite organiser une garde-robe personnelle. La portée réellement disponible est celle des pages du dépôt : accueil éditorial, connexion, dressing, planning hebdomadaire et mode valise.

## Fonctionnalités constatées

- Présentation et lookbook statiques sur `public/index.html`.
- Authentification par Firebase Authentication : connexion, inscription, réinitialisation et paramètres de compte.
- CRUD des vêtements Firestore, filtres, pagination, ajout d'image, classification assistée et données de démonstration.
- Composition déterministe de tenues et planning de sept jours, modification, sauvegarde et réouverture.
- Prévisions météo et géocodage par Open-Meteo.
- Planification et sauvegarde de voyages avec snapshots de tenue.
- Cache statique via service worker.

Les interactions réelles avec Firebase, Cloudinary et les API météo exigent un navigateur connecté et une configuration active ; elles ne sont pas prouvées par les tests unitaires seuls.

## Technologies

| Couche | Technologie | Rôle constaté |
|---|---|---|
| Interface | HTML, CSS, JavaScript ES modules | Pages, événements et rendu |
| Serveur | Node.js natif (`node:http`) | Ressources statiques et validation métier |
| Comptes | Firebase Authentication SDK 10.14.1 | Session et compte utilisateur |
| Données | Cloud Firestore SDK 10.14.1 | Vêtements, semaines, styles, voyages |
| Images | Cloudinary Upload API | Téléversement des images utilisateur |
| Classification | Transformers.js 2.17.2 et CLIP | Suggestion locale de type d'article |
| Météo | Open-Meteo | Géocodage et prévisions |
| Tests | `node:test` intégré | Tests unitaires et d'intégration HTTP |

## Parcours utilisateur

Le visiteur découvre l'accueil et le lookbook. Les pages métier protègent leurs actions par l'état d'authentification ; l'utilisateur se connecte ou crée un compte, ajoute des vêtements, puis demande une tenue hebdomadaire ou crée un voyage. Les données persistées sont lues depuis le sous-arbre Firestore de l'utilisateur. La génération de tenues s'exécute dans le navigateur ; l'API Node fournit des validations supplémentaires lorsque le serveur applicatif est disponible.

## Limites de portée

Le dépôt n'identifie pas de compte de démonstration préconfiguré, de service de génération de texte/image IA ni de fonctionnalité de partage entre utilisateurs. [`DEPLOIEMENT.md`](../../DEPLOIEMENT.md) consigne une URL Render et un contrôle de santé réussi lors d'une vérification antérieure ; cet audit ne vérifie pas indépendamment l'état actuel du service. Voir [problèmes et évolutions](15-problemes-connus-et-evolutions.md).
