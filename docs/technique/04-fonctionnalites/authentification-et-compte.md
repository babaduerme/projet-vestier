# Authentification et compte

## Parcours

`public/login.html` fournit les formulaires. `public/js/auth/login.js` bascule les vues et messages ; Firebase Authentication effectue inscription, connexion et réinitialisation du mot de passe. Les autres pages utilisent `auth.js` (`setupNavbar`, `initAuth`) pour observer l'état Firebase, orienter les visiteurs non connectés et afficher la navigation correspondant à la session.

`account-settings.js` ajoute les paramètres de compte : surveillance d'inactivité (15 minutes), déconnexion, revalidation du mot de passe avant certaines opérations, changement d'adresse e-mail, changement de mot de passe et suppression de compte. Les erreurs Firebase sont traduites en messages d'interface.

## Données et sécurité

Les mots de passe sont gérés par Firebase Authentication et ne sont pas enregistrés dans Firestore par l'application. Les données Firestore sont isolées par UID ; voir [sécurité](../10-securite.md). Le contrôle d'inactivité est côté client et ne remplace pas l'expiration ou la révocation de session côté Firebase.

## Limites

Les flux Firebase réels nécessitent un réseau, un projet configuré et des identifiants utilisateur ; les tests du dépôt ne réalisent pas de parcours E2E authentifié contre Firebase. La suppression de compte et les éventuels effets sur les données associées doivent être vérifiés dans Firebase : aucune suppression en cascade serveur n'est identifiée.
