const express = require('express');
const {
  handleGetAbsentsByCours,
  handleGetAbsencesWeek,
  handleGetHistoriqueEtudiant,
  handleGetAbsencesFiltered,
  handleSearchEtudiants,
  handleGetAppelDetails,
  handleUpdateAppel,
  handleGetGroupes,
  handleGetEnseignants,
  handleGetCours,
  handleCreateAppel,
  handleGetEtudiantsByCours,
} = require('../controller/scolariteController');
const { verifierToken, verifierRoleScolarite, verifierRoleEnseignant } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/scolarite/cours/{idCours}/absents:
 *   get:
 *     summary: US30 - Liste des absents d'un cours
 *     tags: [Scolarité]
 *     parameters:
 *       - in: path
 *         name: idCours
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID du cours
 *     responses:
 *       200:
 *         description: Liste des absents
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Absence'
 */
// Routes scolarité (protégées)
router.get('/scolarite/cours/:idCours/absents', verifierToken, verifierRoleScolarite, handleGetAbsentsByCours);

/**
 * @swagger
 * /api/scolarite/absences/week:
 *   get:
 *     summary: US31 - Récapitulatif des absences de la semaine
 *     tags: [Scolarité]
 *     parameters:
 *       - in: query
 *         name: dateDebut
 *         schema:
 *           type: string
 *           format: date
 *         description: Date de début (YYYY-MM-DD)
 *       - in: query
 *         name: dateFin
 *         schema:
 *           type: string
 *           format: date
 *         description: Date de fin (YYYY-MM-DD)
 *       - in: query
 *         name: idGroupe
 *         schema:
 *           type: integer
 *         description: ID du groupe (optionnel)
 *       - in: query
 *         name: idEtudiant
 *         schema:
 *           type: integer
 *         description: ID de l'étudiant (optionnel)
 *     responses:
 *       200:
 *         description: Récapitulatif des absences
 */
router.get('/scolarite/absences/week', verifierToken, verifierRoleScolarite, handleGetAbsencesWeek);

/**
 * @swagger
 * /api/scolarite/etudiant/{idEtudiant}/historique:
 *   get:
 *     summary: US33 - Historique des absences d'un étudiant
 *     tags: [Scolarité]
 *     parameters:
 *       - in: path
 *         name: idEtudiant
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'étudiant
 *     responses:
 *       200:
 *         description: Historique de l'étudiant
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/HistoriqueEtudiant'
 */
router.get('/scolarite/etudiant/:idEtudiant/historique', verifierToken, verifierRoleScolarite, handleGetHistoriqueEtudiant);

/**
 * @swagger
 * /api/scolarite/absences:
 *   get:
 *     summary: US34 - Liste des absences avec filtres
 *     tags: [Scolarité]
 *     parameters:
 *       - in: query
 *         name: idGroupe
 *         schema:
 *           type: integer
 *       - in: query
 *         name: idEtudiant
 *         schema:
 *           type: integer
 *       - in: query
 *         name: idEnseignant
 *         schema:
 *           type: integer
 *       - in: query
 *         name: dateDebut
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: dateFin
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Liste des absences filtrées
 */
router.get('/scolarite/absences', verifierToken, verifierRoleScolarite, handleGetAbsencesFiltered);

/**
 * @swagger
 * /api/scolarite/etudiants/search:
 *   get:
 *     summary: US33 - Recherche d'étudiants
 *     tags: [Scolarité]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Terme de recherche (minimum 2 caractères)
 *     responses:
 *       200:
 *         description: Résultats de la recherche
 *       400:
 *         description: Minimum 2 caractères requis
 */
router.get('/scolarite/etudiants/search', verifierToken, verifierRoleScolarite, handleSearchEtudiants);

/**
 * @swagger
 * /api/scolarite/appel/{idAppel}:
 *   get:
 *     summary: US35 - Détails d'un appel
 *     tags: [Scolarité]
 *     parameters:
 *       - in: path
 *         name: idAppel
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'appel
 *     responses:
 *       200:
 *         description: Détails de l'appel
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/AppelDetails'
 */
router.get('/scolarite/appel/:idAppel', verifierToken, verifierRoleScolarite, handleGetAppelDetails);

/**
 * @swagger
 * /api/scolarite/appel/{idAppel}:
 *   put:
 *     summary: US35 - Corriger un appel
 *     tags: [Scolarité]
 *     parameters:
 *       - in: path
 *         name: idAppel
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'appel
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateAppelRequest'
 *     responses:
 *       200:
 *         description: Appel corrigé avec succès
 *       400:
 *         description: Données invalides
 */
router.put('/scolarite/appel/:idAppel', verifierToken, verifierRoleScolarite, handleUpdateAppel);

/**
 * @swagger
 * /api/scolarite/groupes:
 *   get:
 *     summary: Liste de tous les groupes
 *     tags: [Scolarité]
 *     responses:
 *       200:
 *         description: Liste des groupes
 */
router.get('/scolarite/groupes', verifierToken, verifierRoleScolarite, handleGetGroupes);

/**
 * @swagger
 * /api/scolarite/enseignants:
 *   get:
 *     summary: Liste de tous les enseignants
 *     tags: [Scolarité]
 *     responses:
 *       200:
 *         description: Liste des enseignants
 */
router.get('/scolarite/enseignants', verifierToken, verifierRoleScolarite, handleGetEnseignants);

/**
 * @swagger
 * /api/scolarite/cours:
 *   get:
 *     summary: US30 - Liste de tous les cours
 *     tags: [Scolarité]
 *     responses:
 *       200:
 *         description: Liste des cours
 */
router.get('/scolarite/cours', verifierToken, verifierRoleScolarite, handleGetCours);

/**
 * @swagger
 * /api/appel/cours/{idCours}/etudiants:
 *   get:
 *     summary: US1 & US2 - Récupérer les étudiants d'un cours
 *     tags: [Appel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: idCours
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste des étudiants du cours
 */
router.get('/appel/cours/:idCours/etudiants', verifierToken, verifierRoleEnseignant, handleGetEtudiantsByCours);

/**
 * @swagger
 * /api/appel/cours/{idCours}/create:
 *   post:
 *     summary: US1 & US2 - Créer un nouvel appel avec présences/absences
 *     tags: [Appel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: idCours
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               presences:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id_etudiant:
 *                       type: integer
 *                     presence:
 *                       type: string
 *                       enum: ['present', 'absent']
 *     responses:
 *       201:
 *         description: Appel créé avec succès
 */
router.post('/appel/cours/:idCours/create', verifierToken, verifierRoleEnseignant, handleCreateAppel);

module.exports = router;