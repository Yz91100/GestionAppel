const express = require('express');
const authController = require('../controller/authController');
const { sendResetEmail } = require('../utils/emailService');
const { ajouterUtilisateur } = require('../controller/utilisateursController');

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
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         description: Paramètres manquants
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Identifiants invalides
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.post('/login', authController.handleLogin);

/**
 * @swagger
 * /api/register-public:
 *   post:
 *     summary: Inscription d'un nouvel utilisateur (route publique temporaire)
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUtilisateur'
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès
 *       400:
 *         description: Champs manquants
 */
router.post('/register-public', ajouterUtilisateur);

/**
 * @swagger
 * /api/forgot-password:
 *   post:
 *     summary: Demande de réinitialisation de mot de passe
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordRequest'
 *     responses:
 *       200:
 *         description: Email de réinitialisation envoyé
 *       404:
 *         description: Utilisateur non trouvé
 */
router.post('/forgot-password', authController.requestPasswordReset);

/**
 * @swagger
 * /api/reset-password:
 *   post:
 *     summary: Réinitialisation du mot de passe avec token
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordRequest'
 *     responses:
 *       200:
 *         description: Mot de passe réinitialisé avec succès
 *       400:
 *         description: Token invalide ou expiré
 */
router.post('/reset-password', authController.resetPassword);

/**
 * @swagger
 * /api/change-password:
 *   post:
 *     summary: Changer le mot de passe (utilisateur authentifié)
 *     tags: [Authentification]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ChangePasswordRequest'
 *     responses:
 *       200:
 *         description: Mot de passe changé avec succès
 *       401:
 *         description: Mot de passe actuel incorrect
 */
router.post('/change-password', authController.changePassword);

// Route de test pour l'envoi d'email
router.post('/test-email', async (req, res) => {
  console.log('=== ROUTE TEST-EMAIL APPELÉE ===');
  console.log('Body reçu:', JSON.stringify(req.body));
  
  try {
    const { email } = req.body;
    
    console.log('📧 Email reçu:', email);
    
    if (!email) {
      console.warn('⚠️ Pas d\'email fourni');
      return res.status(400).json({ error: 'Email requis' });
    }
    
    const testToken = 'test-token-123';
    
    console.log('🔍 Test email pour:', email);
    console.log('📧 EMAIL_FROM définie?', !!process.env.EMAIL_FROM);
    console.log('📝 EMAIL_PASSWORD définie?', !!process.env.EMAIL_PASSWORD);
    console.log('🌐 FRONTEND_URL définie?', !!process.env.FRONTEND_URL);
    
    console.log('📨 Appel de sendResetEmail...');
    await sendResetEmail(email, testToken);
    
    console.log('✅ Email envoyé avec succès');
    res.json({ message: 'Email de test envoyé avec succès ✅' });
  } catch (error) {
    console.error('❌ ERREUR COMPLÈTE:', error);
    console.error('Message:', error.message);
    res.status(500).json({ error: 'Erreur envoi email', details: error.message });
  }
});

module.exports = router;
