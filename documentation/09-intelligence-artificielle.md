# Intelligence artificielle et classification

## État réel

Le dépôt contient une classification d'image assistée par CLIP, mais pas de génération de texte ou de tenue par un fournisseur d'IA distant. La composition des tenues est déterministe et basée sur `outfit-matcher.js` et `outfit-generator.js`.

## Classifieur d'image

`public/js/wardrobe/garment-classifier.js` importe dynamiquement Transformers.js 2.17.2 depuis jsDelivr et sélectionne `Xenova/clip-vit-base-patch32`. Le module associe 25 libellés de vêtements à des descriptions en anglais, ajoute des descriptions négatives (visage, paysage, mobilier, animal, voiture, pièce vide), charge le pipeline `zero-shot-image-classification` et compare une image redimensionnée à ces candidats. Il applique des seuils de score et de marge ainsi que des heuristiques de forme pour certains cas comme les cravates. Le résultat est une suggestion au formulaire ; l'utilisateur peut la corriger avant sauvegarde.

### Étapes de classification

1. `preloadGarmentClassifier()` peut démarrer le chargement du pipeline pendant le choix de l'image. Le chargement est mutualisé par une promesse singleton; en cas d'échec, la promesse est réinitialisée pour autoriser une nouvelle tentative.
2. `classifyGarment(image, onStatus)` analyse une forme 64×64 et les pixels avant l'inférence. Une forme étroite de cravate ou une cravate colorée peut être classée par heuristique.
3. Le visuel est contenu dans un canvas 512×512 sur fond blanc pour préserver son ratio, encodé JPEG à qualité 0,85, puis transmis au pipeline.
4. Les labels sont comparés à 25 articles (plus 6 classes négatives). Plusieurs formulations par vêtement sont regroupées par le meilleur score.
5. Les seuils et écarts entre premier et deuxième score peuvent produire `status:"uncertain"`, au lieu d'imposer un résultat fragile. Les cas cravate, pull/chemise et robe ont des heuristiques dédiées.
6. La sortie confiante prend la forme `{status:"confident", itemName, category, score?}`; l'incertitude renvoie `{status:"uncertain", reason}`.

Valeurs observées : `MIN_SCORE=0.22`, `MIN_MARGIN=0.06`, `TIE_SCORE=0.2`, `NARROW_ACCESSORY_SCORE=0.08`, `DRESS_MARGIN=0.15` et `NARROW_TIE_MIN=0.04`. Ce sont des seuils heuristiques internes, pas une probabilité calibrée.

## Données, stockage et erreurs

L'image de l'utilisateur est transmise au navigateur puis à Cloudinary. Le code de classification peut télécharger le code et les poids du modèle depuis les CDN ; aucun envoi à une API de génération OpenAI/Anthropic/Gemini n'a été repéré. La sortie n'est pas écrite séparément : les métadonnées choisies et l'URL image accompagnent le document vêtement Firestore.

Un téléchargement échoué, une erreur de décodage ou un résultat ambigu doivent laisser la saisie corrigible ; l'expérience ne doit pas présenter une suggestion automatique comme vérité. Un fallback MobileNet existe seulement si `window.mobilenet` a déjà été installé par un autre script ; aucun chargement MobileNet correspondant n'a été identifié dans les pages du dépôt. Les poids du modèle ont un coût de bande passante et de latence côté client ; aucun coût d'inférence facturé à l'appel n'est identifié.

Le fallback attend au plus 12 secondes pour `window.mobilenet.load()` et 5 secondes pour `classify()`. Aucun script du dépôt ne définit `window.mobilenet`; ce chemin n'est donc pas garanti utilisable. L'image source n'est pas envoyée à un service d'inférence par le classifieur; elle est toutefois téléversée à Cloudinary dans le parcours d'ajout.


## Prompts et systèmes historiques

Le code contient `validateMatcherResponse` et des tests dont les noms évoquent une réponse IA et un prompt de matcher. Cela démontre une interface de validation d'une réponse structurée, pas l'existence d'un appel fournisseur. Aucun secret d'IA, endpoint de génération ou clé API d'IA n'a été trouvé dans le code examiné. Il faut donc considérer cette intégration comme absente/non identifiée.
