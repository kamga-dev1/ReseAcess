# ReseAcess Mobile

Plateforme responsive d’importation de véhicules d’Europe vers l’Afrique, avec le Cameroun comme marché prioritaire.

## Démarrer

```sh
npm install
npm run dev
```

## Déploiement GitHub Pages

Chaque push sur `main` lance le build et déploie le site sur GitHub Pages. Dans les paramètres du dépôt, choisir **Settings > Pages > Build and deployment > Source: GitHub Actions**.

URL du site : https://kamga-dev1.github.io/ReseAcess/

## Backend et MySQL Workbench

Le backend Spring Boot est dans `backend/`. Le serveur MySQL 8 doit être lancé. Dans MySQL Workbench, ouvrir puis exécuter `backend/database/create_database.sql`; les migrations créeront les tables et le catalogue initial au démarrage de l’API.

Dans PowerShell, depuis la racine du dépôt, lancer le script ci-dessous. Il demande les identifiants MySQL et les identifiants du compte **Admin / fournisseur**; les mots de passe sont saisis sans affichage et ne sont pas enregistrés dans le dépôt. Le compte admin est créé dans MySQL à sa première exécution; s’il existe déjà, son mot de passe n’est pas remplacé.

```powershell
.\backend\run-local.ps1
```

Le backend enregistre les inscriptions clients et leurs mots de passe hachés. Le compte admin/fournisseur est provisionné depuis les identifiants saisis dans le script; le formulaire public ne peut pas attribuer ce rôle. Les routes de gestion des véhicules et commandes exigent un jeton de connexion admin.

L’API écoute sur `http://localhost:8080`. `GET /api/health` vérifie MySQL. Jusqu’à 5 photos de véhicules JPG/PNG (5 Mo maximum chacune) sont stockées dans `backend/uploads/`; le dossier est ignoré par Git. Pour un hébergement, configurez `UPLOAD_DIRECTORY` sur un volume persistant. Le frontend de développement utilise le proxy Vite `/api` et `/uploads`; pour un frontend déployé séparément, définir `VITE_API_BASE_URL` avec l’adresse HTTPS de l’API et `CORS_ALLOWED_ORIGINS` avec l’origine du site.

## Parcours disponibles

- Catalogue avec recherche, filtres, tri et favoris.
- Fiche véhicule, estimation indicative en FCFA et demande de commande.
- Inscription client, connexion et consultation des demandes stockées dans MySQL.
- Espace Admin / fournisseur protégé, gestion des commandes et ajout de véhicules avec jusqu’à 5 photos téléversées et une galerie client.
- Les favoris sont conservés dans le navigateur; les véhicules, comptes et commandes sont stockés dans MySQL.

## Limites de cette version

Les opérations de compte utilisent des jetons JWT et les mots de passe sont hachés. Aucun paiement n’est collecté. La mise en production nécessite le déploiement du backend et de la base MySQL sur un hébergement sécurisé, la gestion sécurisée des médias et documents, ainsi que les validations opérationnelles et juridiques du cahier des charges.
