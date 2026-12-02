# Tenues et planning hebdomadaire

## Moteur

`outfit-matcher.js` déduit le type d'un vêtement, mappe le type à un slot, vérifie les contraintes et produit les erreurs et slots manquants. `outfit-generator.js` compose des candidats déterministes à partir de la garde-robe, du style, de la météo et des tenues déjà utilisées. `outfits/index.js` coordonne les lectures Firestore, le choix de style pour sept jours, la météo, le rendu, la modification et la sauvegarde.

## Étapes d'orchestration dans `outfits/index.js`

1. `initAuth` protège la page; une fois l'utilisateur connecté, le module démarre les listeners des vêtements et sauvegardes de semaines.
2. `loadWeeklyStyles()` lit `styleai_weekly_styles_{uid}` puis `users/{uid}/settings/weeklyStyles`. Les styles non reconnus sont normalisés vers la valeur vide.
3. `renderWeeklyPlanner()` crée les sept cartes et leurs sélecteurs; `saveWeeklyStyles()` écrit le cache local puis Firestore.
4. Chaque journée reçoit la météo correspondante. `generateSingleDayOutfit()` demande une tenue distincte; `generateDayWithAlternativeStyle()` traite une journée manquante avec les alternatives d'interface.
5. Le résultat est vérifié localement et peut être envoyé à `validateOutfitOnServer()` avec un timeout de 2,5 s. Une API indisponible renvoie `null`; la validation locale reste déterminante.
6. La sauvegarde est explicite. `sanitizeOutfitForStorage()` borne les textes/listes et ne garde que les clés permises par Firestore. Une semaine est un document auto-id dans `outfits`; une semaine rouverte et éditée met à jour son document actif.

L'historique `_editHistory` n'est pas conservé dans le schéma Firestore; la fonction de sanitation supprime les métadonnées temporaires d'interface.

Le catalogue des cinq styles est défini dans `shared/styles/styles-config.js`; filtres, préférences et composition associée résident dans `style-engine.js`, tandis que `style-rules.js` porte également des contraintes textuelles.

## Règles de validité

- Exactement une couche chaude `pull` ou `hoodie` est requise.
- Hoodie seulement au-dessus d'un t-shirt ; jamais avec polo, chemise, débardeur ou robe.
- Chic et Minimaliste : base chemise/polo (ou robe selon les règles de composition), couche pull ; aucun t-shirt ni hoodie.
- Streetwear : base t-shirt/débardeur ; pas de polo ni chemise.
- Pas de doublon incompatible de bas et robe, ni de type non classé dans une tenue.
- Les contraintes météo (température, pluie et chaussures) peuvent écarter ou requérir des pièces selon les fonctions de validation.
- Une tenue invalide est réparée si possible ou remplacée par une erreur explicite avant affichage/sauvegarde.

La règle de couche chaude s'applique aussi par temps chaud selon le validateur et la suite de tests ; certaines règles de couche extérieure sont conditionnelles à la météo.

## Persistance

Les styles hebdomadaires sont dans `users/{uid}/settings/weeklyStyles`. Les semaines sauvegardées sont des snapshots dans `users/{uid}/outfits/{weekId}` ; l'interface propose réouverture et suppression. `localStorage` peut fournir un état de planning immédiat. Les entrées sont assainies avant sauvegarde et limitées par les règles Firestore.

## API et erreurs

Le client peut appeler l'API Node de validation avec un délai court. En cas d'indisponibilité, il conserve la validation locale déjà effectuée. Manque de pièces, météo absente, échec Firestore et réponse d'API invalide donnent des états d'erreur ou d'information. Aucun fournisseur d'IA générative n'est appelé pour composer les tenues : la composition est une logique locale déterministe.

## Tests

`outfit-matcher.test.mjs`, `outfit-rules-chic.test.mjs`, `outfit-generator.test.mjs`, `style-engine.test.mjs`, `style-rules.test.mjs`, `weekly-save.test.mjs` et `server-api.test.mjs` couvrent les contraintes, alternatives, sauvegardes et validations serveur.
