# Documentation du Projet - Système de Gestion de Présence

Cette documentation contient toutes les informations nécessaires pour comprendre et utiliser le système de gestion de présence.

## 📚 Contenu de la Documentation

### 1. Documentation Swagger/OpenAPI

La documentation interactive de l'API est disponible via Swagger UI.

**Accès :**
- URL : `http://localhost:5000/api-docs`
- Format : OpenAPI 3.0.0

**Fichiers :**
- `swagger.js` : Configuration Swagger avec tous les schémas et endpoints

**Fonctionnalités :**
- Documentation interactive de tous les endpoints
- Test des endpoints directement depuis l'interface
- Authentification JWT intégrée
- Schémas de données complets

### 2. Diagramme de Cas d'Usage UML

Le diagramme de cas d'usage décrit toutes les fonctionnalités du système pour chaque type d'utilisateur.

**Fichiers :**
- `use-case-diagram.puml` : Diagramme au format PlantUML
- `use-case-diagram.md` : Documentation avec version Mermaid alternative

**Visualisation :**
- **PlantUML** : Utilisez [PlantUML Web Server](http://www.plantuml.com/plantuml/uml/) ou installez un plugin dans votre éditeur
- **Mermaid** : Visualisez directement dans les éditeurs supportant Mermaid (GitHub, GitLab, VS Code avec extension)

## 🚀 Démarrage Rapide

### Installation des Dépendances

Les dépendances Swagger sont déjà installées dans le backend :
```bash
cd backend
npm install
```

### Lancer le Serveur avec Documentation

```bash
cd backend
npm start
# ou pour le développement
npm run dev
```

Une fois le serveur démarré :
- API : `http://localhost:5000`
- Documentation Swagger : `http://localhost:5000/api-docs`

## 📖 Structure de l'API

### Endpoints Principaux

#### Authentification
- `POST /api/login` - Connexion
- `POST /api/forgot-password` - Demande de réinitialisation
- `POST /api/reset-password` - Réinitialisation avec token
- `POST /api/change-password` - Changement de mot de passe

#### Utilisateurs (Scolarité uniquement)
- `GET /api/getUsersAll` - Liste tous les utilisateurs
- `POST /api/utilisateurs` - Créer un utilisateur
- `DELETE /api/utilisateurs/:id` - Supprimer un utilisateur
- `PUT /api/utilisateurs/:id/modifier-mdp` - Modifier mot de passe

#### Scolarité
- `GET /api/scolarite/cours` - Liste des cours
- `GET /api/scolarite/cours/:idCours/absents` - Absents d'un cours
- `GET /api/scolarite/absences/week` - Récapitulatif semaine
- `GET /api/scolarite/etudiant/:idEtudiant/historique` - Historique étudiant
- `GET /api/scolarite/absences` - Absences filtrées
- `GET /api/scolarite/etudiants/search` - Recherche étudiants
- `GET /api/scolarite/appel/:idAppel` - Détails d'un appel
- `PUT /api/scolarite/appel/:idAppel` - Corriger un appel
- `GET /api/scolarite/groupes` - Liste des groupes
- `GET /api/scolarite/enseignants` - Liste des enseignants

#### Étudiants
- `GET /api/etudiants` - Liste tous les étudiants
- `GET /api/etudiants/:id` - Détails d'un étudiant

## 🔐 Authentification

L'API utilise JWT (JSON Web Tokens) pour l'authentification.

**Processus :**
1. Se connecter via `POST /api/login` avec `login` (ou `email`) et `mdp`
2. Recevoir un token JWT dans la réponse
3. Inclure le token dans les requêtes suivantes : `Authorization: Bearer <token>`

**Exemple :**
```bash
curl -X POST http://localhost:5000/api/login \
  -H "Content-Type: application/json" \
  -d '{"login": "enseignant1", "mdp": "password123"}'
```

## 👥 Rôles et Permissions

### Enseignant
- Se connecter au système
- Voir ses cours assignés
- Faire l'appel de présence pour ses cours (enregistrer les absences des étudiants)
- Choisir entre mode liste ou mode profil/trombinoscope pour l'appel
- Enregistrer les présences, absences et retards
- Modifier son propre mot de passe

### Scolarité (Administration de l'école)
- Se connecter au système
- **Vérification des absences** : Consulter et analyser les absences selon différents filtres (groupe, enseignant, dates, cours, etc.)
- **Correction des appels** : Corriger les erreurs dans les appels déjà effectués par les enseignants (ex: cas où un retard inattendu survient alors que le professeur a validé l'absence)
- Gérer les utilisateurs (CRUD complet)
- Voir toutes les absences et statistiques
- Modifier les mots de passe de tous les utilisateurs
- Accès à toutes les fonctionnalités de consultation et de rapport

**Note importante** : Les étudiants ne peuvent pas se connecter au système. Seuls les Enseignants et la Scolarité ont accès à l'application.

## 📝 Notes Importantes

1. **Route temporaire** : `/api/register-public` est une route publique temporaire pour les tests. Elle devrait être supprimée en production.

2. **CORS** : Le serveur est configuré pour accepter les requêtes depuis `http://localhost:5173` (frontend Vite).

3. **Variables d'environnement** : Assurez-vous d'avoir un fichier `.env` avec :
   - `JWT_SECRET` : Secret pour signer les tokens JWT
   - `JWT_EXPIRES_IN` : Durée de validité du token (défaut: 1h)
   - Variables de base de données PostgreSQL
   - Variables pour l'envoi d'emails (si utilisé)

## 🔄 Mise à Jour de la Documentation

### Ajouter un Nouvel Endpoint

1. Ajoutez les annotations Swagger dans le fichier de route correspondant :
```javascript
/**
 * @swagger
 * /api/nouveau-endpoint:
 *   get:
 *     summary: Description
 *     tags: [Tag]
 *     responses:
 *       200:
 *         description: Succès
 */
```

2. La documentation sera automatiquement mise à jour au redémarrage du serveur.

### Modifier le Diagramme de Cas d'Usage

1. Modifiez `use-case-diagram.puml` avec PlantUML
2. Mettez à jour `use-case-diagram.md` si nécessaire

## 📞 Support

Pour toute question ou problème :
- Consultez la documentation Swagger interactive
- Vérifiez les logs du serveur
- Examinez les fichiers de routes et contrôleurs

