# Météo partagée

## Service et données

`public/js/shared/weather/weather.js` utilise Open-Meteo sans clé déclarée dans le dépôt. Le module transforme les codes météo en types/icônes, propose une localisation par défaut et persiste le choix de ville dans `localStorage`. Il géocode la ville et récupère les séries quotidiennes, puis adapte les données pour le planning semaine ou une plage de voyage.

Les appels externes vont au géocodage et aux prévisions Open-Meteo. Les composants consommateurs sont `outfits/index.js` et `trip/trip.js`; le moteur reçoit ensuite des objets météo, il ne contacte pas lui-même le fournisseur.

## Erreurs et limites

Ville non trouvée, réseau indisponible, réponse manquante ou plage hors prévisions conduisent à une météo absente et à une indication explicite. Le nombre de jours disponibles dépend de l'API et de l'offre actuelle ; le dépôt utilise une prévision hebdomadaire pour la semaine et permet de marquer les journées sans météo en voyage. Aucun cache de réponse météo distante à long terme n'a été identifié.
