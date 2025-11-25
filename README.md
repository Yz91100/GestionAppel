# Gestion des présences – Promotion 2025

Application full‑stack (Express + PostgreSQL + Vite/React) pour la gestion des appels et des absences.

**Résumé rapide :** backend Express (Node.js), base PostgreSQL, frontend React (Vite + Tailwind).

**URL par défaut en dev**
- API : `http://localhost:3000`
- Frontend : `http://localhost:5173`


**Fonctionnalités principales**
- Prise d'appel par les enseignants (Présent / Retard / Absent)
- Enregistrement temporaire et validation définitive d'un appel
- Récapitulatif (nombre présents / absents / retards)
- Consultation et correction côté scolarité (sur appels validés)

**Structure du dépôt**
- `backend/` : API Express, modèles, controllers, routes et scripts de seed
- `frontend/` : application React (Vite) + composants
- `documentation/` : Swagger et diagrammes
- `example.env` : modèle de configuration

## Prérequis
- Node.js >= 18
- npm >= 9
- PostgreSQL 12+

## Installation et exécution (PowerShell)

1) Cloner le dépôt

```powershell
git clone <url-du-depot>
Set-Location -Path '11'
```

2) Configurer les variables d'environnement
- Copier `example.env` → `backend/.env` (ou renommer `example.env` en `.env` à la racine). Vérifier les valeurs DB (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
- Dans `frontend`, créer `.env` avec :

```text
VITE_API_URL=http://localhost:3000/api
```

3) Installer les dépendances

```powershell
# Backend
Set-Location -Path '.\backend'
npm install

# Frontend (nouveau terminal)
Set-Location -Path '..\frontend'
npm install
```

4) Initialiser la base de données (seeds & normalisation)



5) Lancer les serveurs

```powershell
# Backend (dans backend)
npm run dev

# Frontend (dans frontend)
npm run dev
```


## Endpoints importants
- `GET /api/enseignants/:id/cours-appels` : tous les cours d'un enseignant avec `id_appel` et `appel_statut`
- `GET /api/appel/byCours/:idCours` : récupère (ou crée) l'appel pour un cours
- `POST /api/appel/:idAppel/enregistrer` : enregistrer (temporaire) les présences
- `POST /api/appel/:idAppel/valider` : valider définitivement l'appel
- `GET /api/scolarite/appel/:idAppel` : scolarité lit les détails d'un appel (uniquement si `statut = 'valide'`)
- Swagger UI : `http://localhost:3000/api-docs` (si activé)

## Auth & rôles
- L'API utilise JWT. Ajouter `Authorization: Bearer <token>` pour les endpoints protégés.
- Rôles : `enseignant`, `scolarite`. Les routes sensibles sont protégées par `verifierToken` et `verifierRole*`.

## Dépannage rapide
- 403 sur `/api/scolarite/*` : vous êtes connecté avec un compte enseignant ; utilisez le compte `scolarite` ou un token scolarité.
- `id_invalide` ou `Cours non trouvé` : vérifiez que les `cours` existent en base ou lancez les scripts de seed.
- Récapitulatif 0/0/0 : vérifier que la table `e_appel` contient bien des lignes liées à `id_appel` (exécutez `SELECT * FROM e_appel WHERE id_appel = <id>;`).

## Tests manuels recommandés
1. Lancer les seeds pour créer `test1234` et `scolarite`.
2. Se connecter en `test1234` (enseignant) → ouvrir `http://localhost:5173/enseignant` : vérifier que les cours sont listés et regroupés par statut d'appel.
3. Faire un appel, enregistrer et valider ; vérifier les counts (présents/absents/retards) dans le récapitulatif.
4. Se connecter en `scolarite` → vérifier que l'appel validé est visible et que les absences apparaissent.

## Contribuer
- Respecter la structure controllers/models/routes.
- Ajouter tests unitaires/integration si possible.

## Collaborateurs

- ABBA Deya
- EL JABOURI Wissal
- NEBAG Omar 
- Tadili Younès
- ZEGHIDA Sarah

---
© Projet TSE — documentation centrale
