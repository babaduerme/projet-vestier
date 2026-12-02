# Documentation technique StyleAI

Cette documentation décrit l'état du dépôt audité le 2 décembre 2026. Elle s'appuie sur le code versionné ; les documents de conception et le compte-rendu PDF sont considérés comme des sources de contexte, non comme preuve qu'une fonctionnalité est déployée.

## Sommaire

1. [Présentation générale](01-presentation-generale.md)
2. [Architecture technique](02-architecture-technique.md)
3. [Structure du projet](03-structure-du-projet.md)
4. [Fonctionnalités](04-fonctionnalites/README.md)
5. [Frontend](05-frontend.md)
6. [Backend et serveur](06-backend.md)
7. [Base de données](07-base-de-donnees.md)
8. [API et intégrations](08-api-et-integrations.md)
9. [Intelligence artificielle et classification](09-intelligence-artificielle.md)
10. [Sécurité](10-securite.md)
11. [Installation et configuration](11-installation-et-configuration.md)
12. [Tests et qualité](12-tests-et-qualite.md)
13. [Déploiement et maintenance](13-deploiement-et-maintenance.md)
14. [Inventaire des fichiers](14-inventaire-des-fichiers.md)
15. [Problèmes connus et évolutions](15-problemes-connus-et-evolutions.md)
16. [Schémas](schemas/architecture-globale.mmd)

## Portée et méthode

Le dépôt contient une application HTML/CSS/JavaScript ES modules, un serveur Node natif, une configuration Firebase et des tests `node:test`. Aucun framework frontend, ORM, migration SQL, Docker, TypeScript ou pipeline CI n'a été identifié dans les fichiers audités. Les écarts et éléments non vérifiables sont explicités dans les chapitres pertinents.

Les chemins cités sont relatifs à la racine du dépôt. Les règles métier sont détaillées dans [le moteur de tenues](04-fonctionnalites/tenues-et-planning.md). Le rapport PDF joint constitue une présentation du projet ; certaines valeurs qu'il indique, notamment le nombre de tests, ne correspondent pas au résultat de l'audit exécuté.
