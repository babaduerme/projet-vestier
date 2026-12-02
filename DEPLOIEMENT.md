# Déploiement de StyleAI sur Render

## Architecture

Render héberge l'application statique et son API Node.js dans un seul service web. Les routes `/api/*` et les pages utilisent ainsi la même origine. Firebase Authentication et Firestore restent les services d'identité et de données ; Cloudinary conserve les images. Aucune donnée utilisateur ne doit être écrite sur le disque du serveur Render.

Le fichier `render.yaml` crée le service gratuit dans la région de Francfort, installe uniquement les dépendances d'exécution avec `npm ci --omit=dev`, démarre `npm start` et vérifie `/api/health`. Render injecte le port ; le serveur écoute sur `0.0.0.0`. Lighthouse CI reste un outil de développement et n'est pas installé dans l'instance publiée.

## Coût et limites

- Render Web Service Free : 0 € par mois dans les quotas gratuits.
- Le service s'endort après 15 minutes sans trafic ; son réveil peut prendre environ une minute.
- Son disque est éphémère. Firestore et Cloudinary assurent la persistance des données et des images.
- Le quota gratuit Render comprend 750 heures d'instance par espace et par mois ; le dépassement de certains quotas peut suspendre le service ou les nouveaux déploiements.
- Firebase et Cloudinary ont leurs propres quotas et conditions, à contrôler dans leurs consoles. Aucun abonnement payant n'est requis par cette configuration.

## Première publication

1. Vérifier que la branche à publier est poussée vers le dépôt GitHub `babaduerme/projet-vestier`.
2. Se connecter à Render et choisir **New → Blueprint**.
3. Sélectionner le dépôt public `babaduerme/projet-vestier`, la branche `codex/render-deployment` et examiner `render.yaml`.
4. Appliquer le Blueprint. Render construit le projet et affiche son URL publique `onrender.com`.
5. Ouvrir `/api/health`, puis la page d'accueil. Un déploiement n'est considéré réussi qu'après ces vérifications.
6. Dans Firebase Authentication, ajouter le domaine Render affiché à la liste des domaines autorisés.
7. Vérifier dans Firebase que les règles Firestore sont publiées et limitent les données à leur propriétaire. Vérifier également les restrictions de la clé Web Firebase et les règles du preset Cloudinary.

Le dernier état consigné indique que le service a été créé depuis la branche publique `codex/render-deployment` et qu'il était en ligne à l'adresse [https://styleai-nnw1.onrender.com](https://styleai-nnw1.onrender.com), avec une réponse `status: ok` sur `/api/health`. L'intégration GitHub n'était pas connectée lors de cette vérification ; les nouveaux commits nécessitaient donc un déploiement manuel. Revalider ces informations dans Render avant une publication.

## Mises à jour

Pour publier un nouveau commit, pousser les changements sur `codex/render-deployment`, puis ouvrir le service Render et choisir **Manual Deploy → Deploy latest commit**. Vérifier ensuite les journaux du déploiement et `/api/health`. Si la configuration `render.yaml` change, ouvrir le Blueprint et lancer **Manual sync** avant le déploiement.

Pour déployer manuellement depuis le tableau de bord Render, utiliser **Manual Deploy → Deploy latest commit**.

## Variables d'environnement

Render fournit `PORT`. `HOST` est défini à `0.0.0.0` et `NODE_VERSION` à `24.22.1` dans `render.yaml`. `NODE_ENV` est fourni comme `production` par Render. Aucun secret serveur n'est requis par le code actuel.

La configuration Firebase du navigateur et le nom/preset Cloudinary sont des valeurs accessibles publiquement par conception ; elles ne doivent pas être traitées comme des secrets. Restreindre la clé Firebase aux domaines utilisés et configurer le preset Cloudinary pour limiter les formats, tailles et transformations autorisés.

## Contrôle et dépannage

- **Le service ne démarre pas** : vérifier les journaux de construction et d'exécution ; le port doit provenir de `process.env.PORT`.
- **Le déploiement échoue sur `npm ci`** : vérifier que `package-lock.json` est à jour par rapport à `package.json`.
- **La page répond, mais l'API échoue** : ouvrir `/api/health` et consulter les journaux Render.
- **Firebase refuse l'authentification** : ajouter le domaine `onrender.com` aux domaines autorisés Firebase Auth.
- **Firestore refuse une écriture** : vérifier l'UID connecté et les règles déployées.
- **Le premier accès est lent** : le service gratuit peut être en réveil après sa période d'inactivité.
- **Les photos ne chargent pas** : contrôler le preset et les journaux de téléversement Cloudinary.

## Données, sauvegarde et restauration

Les données de garde-robe, tenues et voyages sont dans Firestore ; les photos sont dans Cloudinary. Le redéploiement de Render ne doit donc pas supprimer ces données. Le dépôt ne fournit pas de sauvegarde automatisée Firestore ni de procédure automatisée de restauration. Configurer les exports Firestore depuis Google Cloud si des données de production doivent être conservées, et tester toute restauration avant de la considérer opérationnelle.

## Statut de publication

Une URL et un contrôle de santé réussis sont consignés ci-dessus. La configuration versionnée active `autoDeploy`, mais le dernier état consigné indique que l'intégration GitHub n'était pas connectée. Le comportement effectif de déploiement dépend donc de l'état courant du service et du Blueprint dans Render ; le vérifier dans le tableau de bord.
