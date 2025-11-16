const swaggerJsdoc = require('swagger-jsdoc');
const path = require('path');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Gestion de Présence - Documentation',
      version: '1.0.0',
      description: 'API REST pour la gestion des présences et absences des étudiants',
      contact: {
        name: 'Support API',
        email: 'support@example.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Serveur de développement'
      }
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
        LoginRequest: {
          type: 'object',
          required: ['mdp'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'Email de l\'utilisateur (optionnel si login fourni)'
            },
            login: {
              type: 'string',
              description: 'Login de l\'utilisateur (optionnel si email fourni)'
            },
            mdp: {
              type: 'string',
              format: 'password',
              description: 'Mot de passe'
            }
          }
        },
        LoginResponse: {
          type: 'object',
          properties: {
            ok: {
              type: 'boolean'
            },
            token: {
              type: 'string',
              description: 'Token JWT pour l\'authentification'
            },
            user: {
              type: 'object',
              properties: {
                id_utilisateur: {
                  type: 'integer'
                },
                login: {
                  type: 'string'
                },
                role: {
                  type: 'string',
                  enum: ['scolarite', 'enseignant', 'etudiant']
                },
                nom: {
                  type: 'string'
                },
                prenom: {
                  type: 'string'
                }
              }
            }
          }
        },
        Utilisateur: {
          type: 'object',
          properties: {
            id_utilisateur: {
              type: 'integer'
            },
            login: {
              type: 'string'
            },
            nom: {
              type: 'string'
            },
            prenom: {
              type: 'string'
            },
            email: {
              type: 'string',
              format: 'email'
            },
            role: {
              type: 'string',
              enum: ['scolarite', 'enseignant', 'etudiant']
            }
          }
        },
        CreateUtilisateur: {
          type: 'object',
          required: ['login', 'mot_de_passe', 'role', 'nom', 'prenom', 'email'],
          properties: {
            login: {
              type: 'string'
            },
            mot_de_passe: {
              type: 'string',
              format: 'password'
            },
            role: {
              type: 'string',
              enum: ['scolarite', 'enseignant', 'etudiant']
            },
            nom: {
              type: 'string'
            },
            prenom: {
              type: 'string'
            },
            email: {
              type: 'string',
              format: 'email'
            }
          }
        },
        ForgotPasswordRequest: {
          type: 'object',
          required: ['email'],
          properties: {
            email: {
              type: 'string',
              format: 'email'
            }
          }
        },
        ResetPasswordRequest: {
          type: 'object',
          required: ['token', 'newPassword'],
          properties: {
            token: {
              type: 'string'
            },
            newPassword: {
              type: 'string',
              format: 'password'
            }
          }
        },
        ChangePasswordRequest: {
          type: 'object',
          required: ['userId', 'currentPassword', 'newPassword'],
          properties: {
            userId: {
              type: 'string'
            },
            currentPassword: {
              type: 'string',
              format: 'password'
            },
            newPassword: {
              type: 'string',
              format: 'password'
            }
          }
        },
        Absence: {
          type: 'object',
          properties: {
            id_etudiant: {
              type: 'integer'
            },
            nom: {
              type: 'string'
            },
            prenom: {
              type: 'string'
            },
            photo: {
              type: 'string',
              nullable: true
            },
            nom_cours: {
              type: 'string'
            },
            date_cours: {
              type: 'string',
              format: 'date'
            },
            creneau: {
              type: 'string'
            }
          }
        },
        HistoriqueEtudiant: {
          type: 'object',
          properties: {
            id_appel: {
              type: 'integer'
            },
            date_cours: {
              type: 'string',
              format: 'date'
            },
            creneau: {
              type: 'string'
            },
            nom_cours: {
              type: 'string'
            },
            presence: {
              type: 'string',
              enum: ['present', 'absent', 'retard']
            },
            nom_enseignant: {
              type: 'string'
            },
            prenom_enseignant: {
              type: 'string'
            }
          }
        },
        AppelDetails: {
          type: 'object',
          properties: {
            id_appel: {
              type: 'integer'
            },
            id_cours: {
              type: 'integer'
            },
            date_cours: {
              type: 'string',
              format: 'date'
            },
            creneau: {
              type: 'string'
            },
            nom_cours: {
              type: 'string'
            },
            presences: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id_etudiant: {
                    type: 'integer'
                  },
                  nom: {
                    type: 'string'
                  },
                  prenom: {
                    type: 'string'
                  },
                  presence: {
                    type: 'string',
                    enum: ['present', 'absent', 'retard']
                  }
                }
              }
            }
          }
        },
        UpdateAppelRequest: {
          type: 'object',
          required: ['presences'],
          properties: {
            presences: {
              type: 'array',
              items: {
                type: 'object',
                required: ['id_etudiant', 'presence'],
                properties: {
                  id_etudiant: {
                    type: 'integer'
                  },
                  presence: {
                    type: 'string',
                    enum: ['present', 'absent', 'retard']
                  }
                }
              }
            }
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
    path.join(__dirname, '../backend/view/*.js'),
    path.join(__dirname, '../backend/controller/*.js'),
    path.join(__dirname, '../backend/server.js')
  ]
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;

