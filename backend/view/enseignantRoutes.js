const express = require("express");
const router = express.Router();
const {
  getCoursByEnseignant,
  getGroupesByEnseignant,
  getEtudiantsByGroupe,
  getCoursWithAppelByEnseignant,
  getHistoriqueAppels
} = require('../controller/enseignantController');
const { verifierToken, verifierRoleEnseignant } = require('../middleware/auth');

/**
 * @swagger
 * /api/enseignants/{id}/cours:
 *   get:
 *     summary: Récupérer tous les cours d'un enseignant
 *     tags: [Enseignant]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'enseignant
 *     responses:
 *       200:
 *         description: Liste des cours
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Cours'
 */
router.get("/:id/cours", verifierToken, verifierRoleEnseignant, getCoursByEnseignant);

/**
 * @swagger
 * /api/enseignants/{id}/cours-appels:
 *   get:
 *     summary: Récupérer tous les cours avec leur statut d'appel
 *     tags: [Enseignant]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'enseignant
 *     responses:
 *       200:
 *         description: Liste des cours avec statut d'appel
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
 *                     $ref: '#/components/schemas/Cours'
 */
router.get("/:id/cours-appels", verifierToken, verifierRoleEnseignant, getCoursWithAppelByEnseignant);

/**
 * @swagger
 * /api/enseignants/{id}/groupes:
 *   get:
 *     summary: Récupérer les groupes d'un enseignant
 *     tags: [Enseignant]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste des groupes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Groupe'
 */
router.get("/:id/groupes", verifierToken, verifierRoleEnseignant, getGroupesByEnseignant);

/**
 * @swagger
 * /api/enseignants/groupes/{idGroupe}/etudiants:
 *   get:
 *     summary: Récupérer les étudiants d'un groupe
 *     tags: [Enseignant]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idGroupe
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste des étudiants du groupe
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Etudiant'
 */
router.get('/groupes/:idGroupe/etudiants', verifierToken, verifierRoleEnseignant, getEtudiantsByGroupe);

/**
 * @swagger
 * /api/enseignants/{id}/historique:
 *   get:
 *     summary: Récupérer l'historique des appels validés d'un enseignant
 *     tags: [Enseignant]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Historique des appels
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
 *                     $ref: '#/components/schemas/HistoriqueAppel'
 */
router.get('/:id/historique', verifierToken, verifierRoleEnseignant, getHistoriqueAppels);

module.exports = router;
