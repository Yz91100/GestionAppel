const express = require('express');
const router = express.Router();
const utilisateursController = require('../controller/utilisateursController');
const { verifierToken } = require('../middleware/auth');

// GET all users
/**
 * @swagger
 * /api/utilisateurs/getUsersAll:
 *   get:
 *     summary: Récupérer tous les utilisateurs
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 */
router.get('/getUsersAll', verifierToken, utilisateursController.afficherUtilisateurs);

// POST - Add new user
/**
 * @swagger
 * /api/utilisateurs/utilisateurs:
 *   post:
 *     summary: Ajouter un nouvel utilisateur
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUtilisateur'
 *     responses:
 *       201:
 *         description: Utilisateur créé
 */
router.post('/utilisateurs', verifierToken, utilisateursController.ajouterUtilisateur);

// DELETE - Delete user
/**
 * @swagger
 * /api/utilisateurs/utilisateurs/{id}:
 *   delete:
 *     summary: Supprimer un utilisateur
 *     tags: [Utilisateurs]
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
 *         description: Utilisateur supprimé
 */
router.delete('/utilisateurs/:id', verifierToken, utilisateursController.supprimerUtilisateur);

module.exports = router;

