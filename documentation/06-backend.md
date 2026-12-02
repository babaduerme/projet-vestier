# Backend et serveur

## Serveur HTTP

`server.js` utilise `node:http`, `node:fs/promises` et `node:path`, sans framework. `createStyleAiServer()` permet de créer un serveur testable sans l'écouter. Au démarrage, `PORT` et `HOST` peuvent remplacer respectivement `5000` et `127.0.0.1`.

Le serveur résout les chemins sous `public/`, rejette les tentatives de sortie de ce répertoire, sert les méthodes GET/HEAD et applique les types MIME, politiques de cache et quelques en-têtes de sécurité. Il retourne la page 404 du projet pour les fichiers absents.

## API métier

Les routes sont décrites dans [API et intégrations](08-api-et-integrations.md). Le parseur JSON exige `Content-Type: application/json`, limite le corps à 1 000 000 octets, rejette les JSON invalides et renvoie des erreurs structurées. Les validations des vêtements/tenues réutilisent les fonctions pures du matcher. Les styles sont normalisés et limités au catalogue autorisé.

## Déploiement et limites

Le serveur n'implémente pas de couche d'accès Firestore serveur, de session Node, de stockage d'image, de rate limiting, de journalisation structurée ni de proxy météo. L'authentification et les données sont gérées directement par les SDK navigateur et les règles Firestore. L'API HTTP locale n'est pas elle-même protégée par une authentification, ce qui doit être pris en compte si elle est exposée publiquement.


## Détails d’exécution et de réponse

`DEFAULT_PORT` lit `Number(process.env.PORT) || 5000`, `DEFAULT_HOST` lit `process.env.HOST || "127.0.0.1"`. Le module n'écoute que lorsqu'il est invoqué comme point d'entrée ; les imports de test peuvent appeler `createStyleAiServer()` sans lancer une instance sur un port fixe. Les handlers `handleApi` retournent `true` quand une route API a répondu, `false` sinon, ce qui laisse `createStyleAiServer` déléguer au serveur statique.

Le parseur accumule les blocs `data`, comptabilise leur taille, concatène en UTF-8 et fait `JSON.parse`. Les routes consomment un objet JSON; un tableau à la racine ne satisfait pas les validateurs d'objet. `sendJson` sérialise la réponse et n'ajoute pas `Content-Length` explicitement. Les erreurs attendues passent par `HttpError`; les erreurs inattendues sont journalisées côté processus avec un message serveur générique côté client.

Pour les fichiers, `decodeURIComponent` est protégé par try/catch, le chemin décodé est résolu sous `PUBLIC_DIR`, et les séparateurs sont contrôlés après résolution. Les répertoires servent `index.html`; les fichiers applicatifs HTML/JS/MJS/CSS/JSON sont `no-cache`, les ressources restantes ont un cache d'une heure. Les réponses statiques comportent `X-Content-Type-Options: nosniff` et `Referrer-Policy: strict-origin-when-cross-origin`.

La validation métier réutilise le module `outfit-matcher.js` directement côté serveur (pas de copie de règles). Toute évolution de ses imports doit rester compatible avec Node et le navigateur.
