const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Gestion de Présence - Documentation',
      version: '1.0.0',
      description: 'API REST pour la gestion des présences et absences des étudiants - Projet TSE 2025',
      contact: {
        name: 'Équipe TSE',
        email: 'support@tse.com'
      }
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 3000}`,
        description: 'Serveur de développement'
      }
    ],
    tags: [
      { name: 'Auth', description: 'Authentification et gestion des mots de passe' },
      { name: 'Utilisateurs', description: 'Gestion des utilisateurs' },
      { name: 'Appel', description: 'Gestion des appels (enseignant)' },
      { name: 'Enseignant', description: 'Routes spécifiques enseignant' },
      { name: 'Scolarité', description: 'Routes spécifiques scolarité' },
      { name: 'Étudiants', description: 'Gestion des étudiants' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Entrez votre token JWT obtenu via /api/login'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Message d\'erreur'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['login', 'mdp'],
          properties: {
            login: {
              type: 'string',
              description: 'Login de l\'utilisateur',
              example: 'prof_1'
            },
            mdp: {
              type: 'string',
              format: 'password',
              description: 'Mot de passe',
              example: 'future'
            }
          }
        },
        LoginResponse: {
          type: 'object',
          properties: {
            ok: { type: 'boolean' },
            token: { type: 'string', description: 'Token JWT' },
            user: { $ref: '#/components/schemas/Utilisateur' }
          }
        },
        Utilisateur: {
          type: 'object',
          properties: {
            id_utilisateur: { type: 'integer' },
            login: { type: 'string' },
            nom: { type: 'string' },
            prenom: { type: 'string' },
            email: { type: 'string', format: 'email' },
            role: { type: 'string', enum: ['scolarite', 'enseignant'] },
            promotion: { type: 'string', nullable: true }
          }
        },
        CreateUtilisateur: {
          type: 'object',
          required: ['login', 'mot_de_passe', 'role', 'nom', 'prenom', 'email'],
          properties: {
            login: { type: 'string' },
            mot_de_passe: { type: 'string', format: 'password' },
            role: { type: 'string', enum: ['scolarite', 'enseignant'] },
            nom: { type: 'string' },
            prenom: { type: 'string' },
            email: { type: 'string', format: 'email' }
          }
        },
        ChangePasswordRequest: {
          type: 'object',
          required: ['ancien_mdp', 'nouveau_mdp'],
          properties: {
            ancien_mdp: { type: 'string', format: 'password' },
            nouveau_mdp: { type: 'string', format: 'password' }
          }
        },
        ForgotPasswordRequest: {
          type: 'object',
          required: ['email'],
          properties: {
            email: { type: 'string', format: 'email' }
          }
        },
        ResetPasswordRequest: {
          type: 'object',
          required: ['token', 'newPassword'],
          properties: {
            token: { type: 'string' },
            newPassword: { type: 'string', format: 'password' }
          }
        },
        Etudiant: {
          type: 'object',
          properties: {
            id_etudiant: { type: 'integer' },
            nom: { type: 'string' },
            prenom: { type: 'string' },
            photo: { type: 'string', nullable: true }
          }
        },
        EtudiantPresence: {
          type: 'object',
          properties: {
            id_etudiant: { type: 'integer' },
            nom: { type: 'string' },
            prenom: { type: 'string' },
            photo: { type: 'string', nullable: true },
            presence: { type: 'string', enum: ['present', 'absent', 'retard'], nullable: true },
            minutes_retard: { type: 'integer', nullable: true }
          }
        },
        Groupe: {
          type: 'object',
          properties: {
            id_groupe: { type: 'integer' },
            nom_groupe: { type: 'string' },
            type_groupe: { type: 'string' },
            promotion: { type: 'string' }
          }
        },
        Matiere: {
          type: 'object',
          properties: {
            id_matiere: { type: 'integer' },
            nom_cours: { type: 'string' }
          }
        },
        Cours: {
          type: 'object',
          properties: {
            id_cours: { type: 'integer' },
            nom_cours: { type: 'string' },
            nom_groupe: { type: 'string' },
            date_cours: { type: 'string', format: 'date' },
            heure_debut: { type: 'string' },
            heure_fin: { type: 'string' },
            id_salle: { type: 'integer' },
            id_appel: { type: 'integer', nullable: true },
            appel_statut: { type: 'string', enum: ['en_cours', 'valide', 'annule', 'expire'], nullable: true }
          }
        },
        Appel: {
          type: 'object',
          properties: {
            id_appel: { type: 'integer' },
            id_cours: { type: 'integer' },
            date_appel: { type: 'string', format: 'date-time' },
            statut: { type: 'string', enum: ['en_cours', 'valide', 'annule', 'expire'] }
          }
        },
        AppelDetails: {
          type: 'object',
          properties: {
            id_appel: { type: 'integer' },
            id_cours: { type: 'integer' },
            date_appel: { type: 'string', format: 'date-time' },
            statut: { type: 'string' },
            nom_cours: { type: 'string' },
            date_cours: { type: 'string', format: 'date' },
            heure_debut: { type: 'string' },
            heure_fin: { type: 'string' },
            etudiants: {
              type: 'array',
              items: { $ref: '#/components/schemas/EtudiantPresence' }
            },
            nb_presents: { type: 'integer' },
            nb_absents: { type: 'integer' },
            nb_retards: { type: 'integer' }
          }
        },
        PresenceUpdate: {
          type: 'object',
          required: ['id_etudiant', 'presence'],
          properties: {
            id_etudiant: { type: 'integer' },
            presence: { type: 'string', enum: ['present', 'absent', 'retard', 'P', 'A', 'R'] },
            minutes_retard: { type: 'integer', nullable: true }
          }
        },
        EnregistrerAppelRequest: {
          type: 'object',
          required: ['presences'],
          properties: {
            presences: {
              type: 'array',
              items: { $ref: '#/components/schemas/PresenceUpdate' }
            }
          }
        },
        HistoriqueAppel: {
          type: 'object',
          properties: {
            id_appel: { type: 'integer' },
            id_cours: { type: 'integer' },
            date_appel: { type: 'string', format: 'date-time' },
            statut: { type: 'string' },
            nom_cours: { type: 'string' },
            nom_groupe: { type: 'string' },
            date_cours: { type: 'string', format: 'date' },
            heure_debut: { type: 'string' },
            heure_fin: { type: 'string' },
            id_salle: { type: 'integer' },
            nb_presents: { type: 'integer' },
            nb_absents: { type: 'integer' },
            nb_retards: { type: 'integer' },
            etudiants: {
              type: 'array',
              items: { $ref: '#/components/schemas/EtudiantPresence' }
            }
          }
        },
        Absence: {
          type: 'object',
          properties: {
            id_etudiant: { type: 'integer' },
            nom: { type: 'string' },
            prenom: { type: 'string' },
            photo: { type: 'string', nullable: true },
            nom_cours: { type: 'string' },
            date_cours: { type: 'string', format: 'date' },
            creneau: { type: 'string' }
          }
        },
        HistoriqueEtudiant: {
          type: 'object',
          properties: {
            id_appel: { type: 'integer' },
            date_cours: { type: 'string', format: 'date' },
            creneau: { type: 'string' },
            nom_cours: { type: 'string' },
            presence: { type: 'string', enum: ['present', 'absent', 'retard'] },
            minutes_retard: { type: 'integer', nullable: true },
            nom_enseignant: { type: 'string' },
            prenom_enseignant: { type: 'string' }
          }
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: [
    path.join(__dirname, 'view/*.js'),
    path.join(__dirname, 'controller/*.js'),
    path.join(__dirname, 'server.js')
  ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

