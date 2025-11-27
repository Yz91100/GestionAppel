const express = require('express');
const authController = require('../controller/authController');
const { sendResetEmail } = require('../utils/emailService');
const { ajouterUtilisateur, modifierMotDePasse } = require('../controller/utilisateursController');
const { verifierToken } = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/login:
 *   post:
 *     summary: Authentifier un utilisateur
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Authentification réussie
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 */
router.post('/login', authController.handleLogin);

/**
 * @swagger
 * /api/register-public:
 *   post:
 *     summary: Créer un compte utilisateur public
 *     tags: [Auth]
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
router.post('/register-public', ajouterUtilisateur);

/**
 * @swagger
 * /api/forgot-password:
 *   post:
 *     summary: Demande de réinitialisation du mot de passe
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordRequest'
 *     responses:
 *       200:
 *         description: Email de réinitialisation envoyé
 */
router.post('/forgot-password', authController.requestPasswordReset);

/**
 * @swagger
 * /api/reset-password:
 *   post:
 *     summary: Réinitialiser le mot de passe via token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordRequest'
 *     responses:
 *       200:
 *         description: Mot de passe réinitialisé
 */
router.post('/reset-password', authController.resetPassword);



/**
 * @swagger
 * /api/change-password:
 *   post:
 *     summary: Changer le mot de passe (utilisateur authentifié)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordRequest'
 *     responses:
 *       200:
 *         description: Mot de passe modifié avec succès
 *       400:
 *         description: Ancien mot de passe incorrect
 *       401:
 *         description: Non authentifié
 */
router.post('/change-password', verifierToken, modifierMotDePasse);

/**
 * @swagger
 * /api/auth/change-password:
 *   post:
 *     summary: Changer le mot de passe (route alternative)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordRequest'
 *     responses:
 *       200:
 *         description: Mot de passe modifié avec succès
 */
router.post('/auth/change-password', verifierToken, modifierMotDePasse);

/**
 * @swagger
 * /api/test-email:
 *   post:
 *     summary: Envoyer un email de test
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Email envoyé
 */
router.post('/test-email', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email requis' });
    }
    const testToken = 'test-token-123';
    await sendResetEmail(email, testToken);
    res.json({ message: 'Email de test envoyé avec succès.' });
  } catch (error) {
    console.error('ERREUR COMPLETE:', error);
    console.error('Message:', error.message);
    res.status(500).json({ error: 'Erreur envoi email', details: error.message });
  }
});

module.exports = router;