# Sécurité

## Contrôles présents

- Firebase Auth fournit l'identité ; les pages observent la session.
- `firestore.rules` exige `request.auth.uid == userId`, contrôle les schémas des documents et refuse les autres chemins.
- Les formulaires valident les valeurs côté navigateur ; l'API Node vérifie types, domaines, longueurs, URLs HTTPS, styles et météo.
- Le serveur statique empêche les chemins de sortir de `public/`, limite les corps JSON, interdit le sniffing MIME et configure des en-têtes de cache/referrer.
- `isSafeImageUrl` restreint les images aux URLs HTTPS et ressources locales ; `escapeHtml` existe pour les contextes HTML concernés.
- Les opérations sensibles de compte demandent une revalidation Firebase dans le flux correspondant.

## Éléments à surveiller

| Priorité | Constat vérifié | Fichier / action recommandée |
|---|---|---|
| Haute | Les routes API n'ont ni authentification ni limitation de débit ; les routes de validation sont publiques et l'API `/chic` consomme les corps fournis | `server.js` : limiter l'exposition ou ajouter contrôles adaptés avant publication publique |
| Haute | Le téléversement Cloudinary utilise un preset non signé côté navigateur ; la sécurité dépend de ses restrictions configurées hors dépôt | vérifier formats, taille, dossier, quotas et transformations du preset dans Cloudinary |
| Moyenne | La configuration Firebase client et l'identifiant de mesure sont dans le code | ce sont des identifiants publics, mais appliquer restrictions de domaine/API et vérifier les quotas ; ne pas les présenter comme secrets |
| Moyenne | Le service worker met en cache des ressources ; risque de servir des assets obsolètes selon les stratégies | revoir versionnement/invalidation à chaque livraison |
| Moyenne | Les données utilisateur et les images sont envoyées à des services externes | documenter consentement, rétention, localisation et suppression selon les paramètres réellement configurés |
| À confirmer | Présence d'une politique CSP et configuration des protections Firebase/Cloudinary en production | `firebase.json` ne déclare pas de CSP ; les réglages fournisseur sont hors dépôt et l'état Render actuel n'a pas été vérifié indépendamment |

## Risques et limites

L'API Node n'est pas un proxy Firestore et ne porte pas l'autorisation utilisateur. Les règles Firestore sont la frontière déterminante pour les données. Les tests couvrent des URLs et schémas, mais ne remplacent pas des tests de pénétration, une revue CSP ou une vérification des consoles fournisseur.

La validation d'image HTTPS ne vérifie pas à elle seule le domaine autorisé. Les URL sont affichées dans le navigateur ; limiter l'upload aux ressources attendues est préférable. Les noms/configurations Firebase et Cloudinary présents dans le client ne doivent pas être confondus avec une clé privée ; aucun mot de passe privé n'est requis dans ce dépôt.
