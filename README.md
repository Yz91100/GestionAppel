# Gestion des présences – Promotion 2025

Application full-stack (Express + PostgreSQL + Vite/React) permettant aux enseignants et au service scolarité de suivre les appels et les absences.

## Prérequis

- Node.js >= 18
- npm >= 9
- PostgreSQL 14+
- Git

## Installation rapide

1. **Cloner le dépôt**
   ```bash
   git clone <url-du-depot>
   cd 11
   ```
2. **Configurer les variables d'environnement**
   - Copier `example.env` vers `.env` à la racine ou dans `backend/.env`
   - Copier la section `VITE_API_URL` dans `frontend/.env`
3. **Installer les dépendances**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
4. **Lancer les serveurs**
   ```bash
   # Backend
   cd backend
   npm run dev

   # Frontend (dans un second terminal)
   cd frontend
   npm run dev
   ```
5. **Accéder aux applications**
   - API : `http://localhost:5000`
   - Swagger : `http://localhost:5000/api-docs`
   - Frontend : `http://localhost:5173`

## Variables d'environnement

Le fichier `example.env` contient l'ensemble des variables nécessaires :

| Variable | Description |
| --- | --- |
| `PORT` | Port HTTP du backend |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Paramètres JWT |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL` | Connexion PostgreSQL |
| `EMAIL_FROM`, `EMAIL_PASSWORD` | Identifiants SMTP (Gmail conseillé) |
| `FRONTEND_URL` | URL publique du frontend (utilisée dans les emails) |
| `VITE_API_URL` | URL de l'API côté frontend |

> Astuce : renommer `example.env` en `.env` et ajuster les valeurs propres à votre environnement avant de lancer le backend.

## Scripts utiles

### Backend (`/backend`)
- `npm run dev` : démarre l'API avec nodemon
- `npm start` : démarre l'API en production

### Frontend (`/frontend`)
- `npm run dev` : démarre Vite en mode développement
- `npm run build` : build de production
- `npm run preview` : aperçu du build

## Architecture rapide

```
11/
├── backend/      # API Express, routes REST, Swagger
├── frontend/     # SPA React (Vite, Tailwind)
├── documentation # Swagger, diagrammes UML
└── example.env   # Modèle de configuration
```

## Tests & sécurité

- Les endpoints sensibles sont protégés par JWT (header `Authorization: Bearer <token>`).
- Pensez à régénérer `JWT_SECRET` avant un déploiement client.
- Postgres doit être accessible depuis le backend (local ou hébergé).

## Support

- Swagger (`/api-docs`) pour explorer l'API
- Dossier `documentation/` pour les diagrammes et descriptions métier
- Contacter l'équipe TSE pour toute question supplémentaire
