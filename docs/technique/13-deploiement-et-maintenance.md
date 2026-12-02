# Déploiement et maintenance

## État identifié

`firebase.json` déclare Firebase Hosting avec `public/` et les règles/index Firestore associés. Le dépôt ne contient pas de configuration de déploiement du serveur Node, de workflow CI/CD GitHub Actions, ni de preuve de publication effective. Le compte-rendu indique un usage local et un déploiement non réalisé ; cela reste cohérent avec l'absence de configuration d'hébergement Node observable.

La configuration Hosting règle explicitement les headers cache : HTML, JS et CSS sans cache; images et ressources visuelles avec une semaine. Elle n'ajoute pas d'en-têtes de sécurité globaux, de CSP ou de réécriture API. `firebase.json` fournit donc une configuration partielle d'hébergement statique, pas une procédure complète de production.

Le backend est requis pour l'API `/api/*`. Hosting statique seul ne sert pas `server.js` et ne fournit pas ces routes, même si `api-client.js` prévoit un repli vers une validation locale.

## Procédure locale

1. Installer les dépendances avec `npm install`.
2. Vérifier la configuration Firebase et les restrictions fournisseur.
3. Démarrer `npm start` et contrôler `/api/health`.
4. Exécuter `npm test`.
5. Pour Firebase Hosting, utiliser `firebase deploy --only hosting` depuis un environnement Firebase CLI configuré. Cette commande suppose une authentification et un projet autorisé ; aucun projet d'environnement n'est épinglé par le script npm.
6. Déployer séparément l'API Node sur un hôte compatible, puis faire pointer les appels `/api/*` vers ce service si l'application est servie par Hosting. Ce raccordement est à concevoir et n'est pas fourni par `firebase.json`.

La commande `firebase deploy --only hosting` est une procédure générique possible avec Firebase CLI installé, mais le dépôt n'épingle ni CLI ni identifiant de projet par script. Les règles Firestore sont déployées séparément (par exemple `firebase deploy --only firestore:rules`); le déploiement Hosting seul ne met pas à jour ces règles.

## Maintenance et dépannage

| Symptôme | Vérifications |
|---|---|
| Page blanche ou imports en échec | servir par HTTP plutôt que `file://`, vérifier l'accès aux CDN et la console navigateur |
| Connexion ou lecture Firestore refusée | projet Firebase, domaine autorisé, état Auth, UID et règles déployées |
| Image absente | statut upload Cloudinary, preset, taille/type et URL HTTPS retournée |
| Classification indisponible | réseau jsDelivr, téléchargement du modèle, mémoire et format de l'image ; corriger manuellement le type |
| Météo absente | API Open-Meteo, ville géocodée, dates hors période disponible |
| Tenue impossible | complétude du dressing selon le style, notamment base autorisée et couche chaude |
| API de validation inaccessible | serveur Node actif ; le client peut utiliser la validation locale |

## Sauvegardes

Aucune procédure d'export ou de sauvegarde planifiée des collections Firestore n'est livrée. Prévoir un mécanisme administré côté projet Firebase et tester la restauration avant un usage de production.

## Signaux opérationnels disponibles

Le seul endpoint de santé est `/api/health`; il confirme que le processus Node répond et donne son heure serveur. Il ne vérifie pas Firebase, Cloudinary, Open-Meteo ni la disponibilité du modèle. Le serveur écrit les exceptions inattendues dans `console.error`; les pages utilisent aussi `console.warn`/`console.error`. Aucun service centralisé de collecte, métrique applicative, suivi d'erreur ou endpoint readiness séparé n'est déclaré.
