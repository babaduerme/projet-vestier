# Mode valise

## Parcours et calcul

`public/js/trip/trip.js` collecte destination, dates, styles et disponibilité d'une lessive. Il calcule les jours, géocode la destination et obtient les prévisions puis appelle `trip-planner.js`. Le planificateur construit des tenues candidates validées par `outfit-matcher.js` et cherche un ensemble réduit de vêtements qui couvre les jours/styles, en réutilisant des pièces lorsqu'elles conviennent.

`planTrip({wardrobe, days, styles, laundryAvailable})` est une fonction pure sans accès DOM/Firestore. Elle normalise les vêtements, retire les pièces non portables ou de type `autre`, normalise et déduplique les styles, crée jusqu'à 10 candidats par jour, puis explore les combinaisons par beam search de largeur 70. Elle classe les états avec pénalité de réutilisation et nombre de pièces, réduit certaines catégories si la lessive est disponible, conserve un manteau, et retourne aussi des alternatives déjà couvertes par les pièces choisies.

Le succès comprend `success`, `pieces`, `pieceIds`, `days`, `missing:[]`, `totalPieces`, `combinations` et les dates météo manquantes. Chaque journée conserve date, météo, indicateur météo manquante, style, libellé, tenue choisie, nombre de variantes réalisables et jusqu'à quatre alternatives.

La page affiche les tenues par date, les vêtements sélectionnés, les données météo disponibles et les avertissements lorsque certaines dates n'ont pas de météo. Les cases « déjà dans la valise » sont distinguées de la liste des pièces sélectionnées.

## Persistance

Les voyages sont sauvegardés dans `users/{uid}/trips/{tripId}`. Le document inclut dates, destination, styles, ids de pièces, ids cochés, snapshot météo et snapshot du plan ; rouvrir n'exige donc pas de relancer la génération. Firestore autorise jusqu'à 21 jours dans son schéma ; les champs legacy éventuels sont tolérés sous contraintes.

## Limites et erreurs

Les erreurs possibles incluent dates ou styles invalides, séjour non pris en charge, météo/geocodage injoignables, garde-robe insuffisante et échec Firestore. Le plan optimal dépend des possibilités combinatoires de la garde-robe et des plafonds fixés dans `trip-planner.js`; le détail technique exact est celui du code, pas une optimisation garantie globale. L'interface et le planner sont couverts par `trip-ui.test.mjs`, `trip-weather.test.mjs` et `trip-planner.test.mjs`.

Les règles Firestore et l'interface limitent le séjour à 21 jours. Open-Meteo fournit au plus 16 jours dans l'appel utilisé; les journées au-delà sont signalées sans bloquer toute la planification. « Valise minimale » désigne ici le nombre de vêtements sélectionnés par le calcul local; le code ne consulte ni vols, ni agenda, ni coûts de bagages.
