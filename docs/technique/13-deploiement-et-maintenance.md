# Déploiement et maintenance

## Configuration et état du déploiement

Le dépôt contient `render.yaml` pour publier le site statique et l'API Node dans un même service Render. La configuration choisit l'offre Free en région de Francfort, utilise `npm ci --omit=dev` et `npm start`, fixe Node 24.22.1 et déclare `/api/health` comme contrôle de santé. Le serveur écoute sur `0.0.0.0` et le port `PORT` fourni par Render. Lighthouse CI est une dépendance de développement et n'est donc pas installé dans l'instance publiée. Le Blueprint active `autoDeploy`, mais cela ne confirme pas à lui seul que le dépôt est relié au service Render.

Voir [`DEPLOIEMENT.md`](../../DEPLOIEMENT.md) pour la mise en service, les limites, la maintenance et les sauvegardes.

## État identifié

Firebase Hosting ne sert que les fichiers statiques déclarés dans `public/`; il ne lance pas `server.js`. Render est retenu pour conserver l'API et le frontend sur une même origine et éviter une configuration de proxy.

## Procédure locale

1. Installer les dépendances avec `npm ci` (ou `npm install` si le fichier de verrouillage doit être régénéré).
2. Démarrer `npm start` et contrôler `/api/health`.
3. Exécuter `npm test`.
4. Relier le dépôt GitHub à Render et appliquer ou synchroniser le Blueprint `render.yaml`.
5. Ajouter le domaine Render aux domaines autorisés de Firebase Authentication.
6. Contrôler les règles Firestore, les restrictions de clé Firebase et les règles du preset Cloudinary.

La configuration de Render ne déploie pas les règles Firestore. Utiliser `firebase deploy --only firestore:rules` séparément si elles ont été modifiées et après authentification Firebase CLI.

Le guide racine [`DEPLOIEMENT.md`](../../DEPLOIEMENT.md) consigne une URL Render et un contrôle de santé réussi lors d'une vérification antérieure, ainsi qu'une intégration GitHub alors déconnectée. Cet état peut avoir changé ; vérifier le tableau de bord Render avant de s'appuyer sur le déploiement automatique ou de publier.

## Maintenance et dépannage

| Symptôme | Vérifications |
|---|---|
| Échec de démarrage | Journaux Render, commande `npm start`, port `PORT` et hôte `0.0.0.0` |
| Page accessible mais API en erreur | `/api/health`, puis journaux Render |
| Connexion ou lecture Firestore refusée | Domaine autorisé Firebase Auth, état Auth, UID et règles déployées |
| Image absente | État du téléversement Cloudinary, preset et URL HTTPS retournée |
| Classification indisponible | Réseau jsDelivr, modèle, mémoire et format de l'image |
| Météo absente | API Open-Meteo, ville géocodée et dates demandées |
| Premier accès lent | Réveil du service Render gratuit après inactivité |

## Sauvegardes et santé

Les données sont stockées dans Firestore et les images dans Cloudinary ; le disque Render est éphémère. Le dépôt ne fournit pas de sauvegarde ou de restauration automatisée Firestore. Mettre en place des exports depuis Google Cloud et vérifier une restauration avant de compter sur cette procédure.

`/api/health` confirme que le processus Node répond. Il ne vérifie pas Firebase, Cloudinary, Open-Meteo ni le modèle de classification. Les journaux du serveur sont disponibles dans Render ; aucune métrique ou collecte d'erreurs centralisée n'est configurée.
