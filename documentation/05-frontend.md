# Frontend

## Chargement et navigation

Les cinq documents HTML principaux chargent leurs modules comme `type="module"`; Firebase est importé via CDN. Les styles sont répartis entre `css/base.css`, `css/components.css` et une feuille par page. `core/theme.js` applique le thème, `core/visual-effects.js` ajoute les interactions visuelles, `core/ui-utils.js` centralise échappement, confirmation et toast. Les pages métier partagent la navigation via `auth/auth.js`.

Il n'y a pas de routeur côté client : les liens naviguent entre les fichiers HTML. Le DOM est rendu depuis les modules page. Les formulaires et événements sont branchés explicitement dans ces modules.

## État et données

Les états temporaires résident dans les modules de page et le DOM. Firebase Auth fournit l'identité ; Firestore fournit les données distantes avec cache persistant IndexedDB configuré dans `core/config.js`. `localStorage` est utilisé notamment pour le thème, la localisation météo et un état de styles/planning selon la page. Les détails par parcours sont dans [fonctionnalités](04-fonctionnalites/README.md).

## Erreurs et accessibilité

Les pages affichent des états vides, messages de validation, alertes et toasts. `escapeHtml` et `isSafeImageUrl` sont des protections utilitaires, mais chaque insertion DOM doit rester évaluée dans son contexte. Les tests de contrats vérifient liens, ressources et quelques points responsive/accessibles ; aucun audit automatisé complet WCAG n'est déclaré.

## Hors ligne

`public/sw.js` pré-cache des ressources et gère des ressources statiques. L'authentification, Firestore et les API externes restent dépendants du réseau et de leurs mécanismes propres ; « hors ligne » ne signifie pas que tous les parcours fonctionnent déconnectés.
