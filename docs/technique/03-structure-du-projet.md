# Structure du projet

```text
public/                 pages et ressources servies
  assets/img/           photographies éditoriales et exemples
  css/                  styles de base, composants, styles par page
  js/auth/              session et paramètres de compte
  js/core/              configuration, API, thème et utilitaires UI
  js/home/              lookbook d'accueil
  js/outfits/           planning hebdomadaire
  js/shared/            moteur, génération, styles et météo
  js/trip/              planification du voyage
  js/wardrobe/          garde-robe, classification, couleurs, requêtes
tests/                  tests node:test
docs/                   spécifications, conformité, conception
  technique/            référence technique complète
server.js               serveur HTTP Node natif
firestore.rules         règles d'accès et de schéma Firestore
firebase.json           configuration Hosting/Firestore
firestore.indexes.json  aucun index composite déclaré
package.json            scripts et unique dépendance de développement
```

## Pages et modules d'entrée

| Page | Module principal | CSS dédié |
|---|---|---|
| `public/index.html` | `js/home/week-lookbook.js` | `css/pages/index.css`, lookbook |
| `public/login.html` | `js/auth/login.js` | `css/pages/login.css` |
| `public/wardrobe.html` | `js/wardrobe/wardrobe.js` | `css/pages/wardrobe.css` |
| `public/outfits.html` | `js/outfits/index.js` | `css/pages/outfits.css` |
| `public/trip.html` | `js/trip/trip.js` | `css/pages/trip.css` |
| `public/404.html` | page de repli | `css/pages/404.css` |

## Dépendances et configuration

`package.json` déclare le projet comme ES modules. Les scripts sont `start`, `dev`, `test`, trois commandes de tests ciblées et `lighthouse:mobile`; `@lhci/cli` est l'unique dépendance de développement déclarée. Firebase est importé depuis `gstatic` en version 10.14.1. Transformers.js est importé dynamiquement depuis jsDelivr. Aucun fichier `.env.example`, TypeScript, Dockerfile, configuration de lint ou migration n'a été trouvé dans l'inventaire.

Les documents de spécification, conformité et conception sont réunis dans `docs/`. La référence technique détaillée se trouve dans `docs/technique/`. Ces documents ne changent pas le comportement de l'application ; en cas de contradiction, l'état du code exécuté fait foi.
