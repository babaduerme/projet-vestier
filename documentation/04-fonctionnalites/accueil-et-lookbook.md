# Accueil et lookbook

## Usage et implémentation

`public/index.html` est une page éditoriale statique présentant le produit, ses styles et ses appels à l'action. `public/js/home/week-lookbook.js` définit les données `LOOKBOOK` et initialise l'interface via `initLookbook`. Le rendu construit les éléments DOM et permet de parcourir les jours et les variantes femme/homme présentées dans les données locales.

## Données et dépendances

Les vêtements, textes et images montrés sont des contenus statiques embarqués ou des ressources sous `public/assets/img`. Cette page n'interroge ni Firestore ni le moteur de génération pour construire son lookbook. Les tenues éditoriales ne constituent donc pas une sortie de génération personnalisée.

## Erreurs et limites

La page ne nécessite pas de session pour la lecture. Les références et crédits d'images sont à consulter dans le HTML. Aucun CMS ni mécanisme de mise à jour distante du contenu n'a été identifié. La couverture responsive et les contrats de navigation sont vérifiés en partie par `tests/redesign-contracts.test.mjs`.
