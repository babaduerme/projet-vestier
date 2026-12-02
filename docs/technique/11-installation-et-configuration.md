# Installation et configuration

## Prérequis identifiés

- Node.js avec prise en charge des modules ES et `node:test`.
- npm.
- Pour les fonctions distantes : accès réseau, projet Firebase configuré, règles déployées, et preset Cloudinary configuré.

La version minimale Node n'est pas fixée dans `package.json` : **à confirmer** selon le runtime visé.

`TESTS.md` décrit Node.js 20+ comme précondition pour son scénario « machine vierge », mais `package.json` ne contient ni champ `engines` ni test de version au démarrage. Node 20+ est donc l'environnement documenté pour reproduire ce scénario; le dépôt ne bloque pas les versions inférieures.

## Installation locale

```sh
npm install
npm start
```

Le serveur écoute par défaut sur `http://127.0.0.1:5000`. `npm run dev` active le mode watch Node. Variables facultatives du serveur : `PORT` et `HOST`. Il n'existe pas de `.env.example` identifié.

Les paramètres Firebase et Cloudinary sont déclarés dans `public/js/core/config.js`. Il faut employer les valeurs du projet choisi et configurer les restrictions fournisseur. Aucune clé secrète n'est nécessaire dans un fichier `.env` pour le code actuellement présent.

Les modules Firebase du navigateur sont des imports CDN épinglés en version 10.14.1; Transformers.js est épinglé à 2.17.2 dans l'URL jsDelivr. Le lancement local ne charge pas de `.env`: `HOST` et `PORT` sont lus directement depuis `process.env`. Il faut aussi autoriser le domaine local dans Firebase Auth et disposer des règles Firestore et du preset Cloudinary adéquats.

## Tests et commandes

```sh
npm test
npm run test:matcher
npm run test:rules
npm run test:style-rules
npm run lighthouse:mobile
```

Le script `dev` existe également. Aucun script `build`, `lint` ou `test:watch` n'est déclaré. La configuration Lighthouse peut nécessiter un serveur local actif et Chromium/Lighthouse disponibles.

## Firebase Hosting statique

`firebase.json` associe `public/` à Hosting et référence `firestore.rules` ainsi que `firestore.indexes.json`. Le dépôt ne fournit pas de script npm pour les émulateurs ni de configuration `rewrites` vers Node. Hosting statique ne peut donc pas, par cette configuration seule, fournir `/api/*`; le client de validation traite l'API absente comme indisponible et conserve sa validation locale.
