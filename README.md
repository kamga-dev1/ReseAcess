# ReseAcess Mobile

MVP responsive de la plateforme d’importation de véhicules d’Europe vers l’Afrique, avec le Cameroun comme marché prioritaire.

## Démarrer

```sh
npm install
npm run dev
```

## Déploiement GitHub Pages

Chaque push sur `main` lance le build et déploie le site sur GitHub Pages. Dans les paramètres du dépôt, choisir **Settings > Pages > Build and deployment > Source: GitHub Actions**.

URL du site : https://kamga-dev1.github.io/ReseAcess/

## Parcours disponibles

- Catalogue avec recherche, filtres, tri et favoris.
- Fiche véhicule, estimation indicative en FCFA et demande de commande.
- Espace client de démonstration et consultation des demandes.
- Tableau de bord administrateur de démonstration, mise à jour des statuts et ajout de véhicules.
- Les données de démonstration sont enregistrées dans le stockage local du navigateur.

## Limites de cette version

Cette première version est un prototype frontend : les comptes, statuts et demandes restent locaux et ne sont pas sécurisés ni partagés entre utilisateurs. Aucun paiement n’est collecté. La mise en production nécessite le backend Spring Boot, l’authentification JWT, MySQL, le stockage sécurisé des documents et médias, ainsi que les validations opérationnelles et juridiques du cahier des charges.
