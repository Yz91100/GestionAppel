const express = require('express');
const authController = require('../controller/authController');
const { ajouterUtilisateur, modifierMotDePasse } = require('../controller/utilisateursController');

const router = express.Router();

/**
 * @swagger
 * /api/login:
 *   post:
 *     summary: Connexion d'un utilisateur
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Connexion réussie
 *       400:
 *         description: Paramètres manquants
 *       401:
 *         description: Identifiants invalides
 */
router.post('/login', authController.handleLogin);

/**
 * @swagger
 * /api/register-public:
 *   post:
 *     summary: Inscription d'un nouvel utilisateur (route publique temporaire)
 *     tags: [Authentification]
 *     security: []
 */
router.post('/register-public', ajouterUtilisateur);

/**
 * @swagger
 * /api/forgot-password:
 *   post:
 *     summary: Demande de réinitialisation de mot de passe
 *     tags: [Authentification]
 *     security: []
 */
router.post('/forgot-password', authController.requestPasswordReset);

/**
 * @swagger
 * /api/reset-password:
 *   post:
 *     summary: Réinitialisation du mot de passe avec token
 *     tags: [Authentification]
 *     security: []
 */
router.post('/reset-password', authController.resetPassword);

/**
 * @swagger
 * /api/change-password/{id}:
 *   post:
 *     summary: Changer le mot de passe d'un utilisateur authentifié
 *     tags: [Authentification]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     security:
 *       - bearerAuth: []
 */
router.post('/change-password/:id', modifierMotDePasse);

module.exports = router;
