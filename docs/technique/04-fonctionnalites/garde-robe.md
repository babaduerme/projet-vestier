# Garde-robe, images et classification

## Fonctionnement

`public/js/wardrobe/wardrobe.js` pilote les formulaires, la caméra/fichier, l'aperçu, les modifications et suppressions. Les pièces appartiennent au chemin `users/{uid}/clothes`. Le chargement de la garde-robe et les filtres/paginations s'appuient aussi sur `wardrobe-query.js`.

## Parcours d'ajout et modification

Le formulaire vérifie le nom, la catégorie, la description et la présence de couleur avant l'écriture. La caméra utilise `navigator.mediaDevices.getUserMedia`; les documents passent par l'input fichier. `processSelectedFile()` prépare l'aperçu; l'analyse est rattachée à une version de sélection afin qu'un résultat ancien ne remplace pas celui de l'image suivante. `optimizeImageForUpload()` redimensionne/compresse avant `uploadToCloudinary()`.

Le module dérive ensuite `type` via `detectGarmentType`, `slot` via `TYPE_TO_SLOT` et la confiance de couleur via `resolveGarmentColors`. Il appelle `validateClothOnServer()` avec les valeurs saisies; si l'API répond, sa version normalisée prévaut. Si l'API est absente, le client utilise `localClothData` puis Firestore applique ses propres règles. En modification, `updateDoc` conserve le document et ajoute `updatedAt`; en création, `addDoc` attribue l'id et ajoute `createdAt`.

`mapClothesSnapshot()` ajoute l'id du document, passe la pièce par `migrateGarment()` et peut mettre à jour le document avec `setDoc(...,{merge:true})` lorsque type/slot/couleurs doivent être normalisés. C'est une migration opportuniste à la lecture, non un script global versionné.

À l'ajout d'une photo, `garment-classifier.js` charge Transformers.js et le modèle `Xenova/clip-vit-base-patch32` à la demande. Les propositions de classe sont comparées à des descriptions candidates. `color-analysis.js` échantillonne les pixels d'une image via canvas pour classer les couleurs dominantes. L'utilisateur garde la possibilité de corriger les suggestions. `demo-wardrobe.js` fournit des pièces d'exemple locales.

Le fichier est envoyé directement à Cloudinary depuis le navigateur, avec le nom de cloud et l'upload preset déclarés dans `core/config.js`. Les métadonnées sont validées par `validateClothOnServer` lorsque l'API répond, puis écrites dans Firestore. La validation Firestore reste applicable aux écritures directes.

## Données et règles

Un vêtement inclut nom, catégorie, type, slot, motif, couleurs, description, URL d'image et horodatages. Le type et le slot sont normalisés par le matcher. Les images doivent avoir une URL HTTPS. Le schéma détaillé est dans [base de données](../07-base-de-donnees.md).

## Erreurs et limites

Les cas d'échec comprennent absence de session, refus Firestore, échec réseau Cloudinary, accès caméra refusé, format/lecture d'image impossible et classifieur indisponible. Le modèle dépend d'un CDN et d'un téléchargement de modèle ; le code et les ressources peuvent être mis en cache mais l'inférence initiale dépend de la disponibilité des ressources. La classification reste une suggestion, notamment pour images ambiguës ou atypiques.

La vue « Tous » suit une requête paginée via curseur; un filtre catégorie demande ses documents par égalité de catégorie. `wardrobe-query.js` construit la requête pure; la pagination effective et l'écoute temps réel sont orchestrées dans `wardrobe.js`.

Le dépôt ne montre pas de suppression automatique d'une image Cloudinary lorsqu'un vêtement est supprimé ou remplacé ; cela peut laisser un asset distant orphelin. Les parcours réels Cloudinary/Firebase nécessitent une vérification manuelle avec les comptes configurés.
