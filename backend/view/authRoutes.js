const express = require('express');
const authController = require('../controller/authController');
const { sendResetEmail } = require('../utils/emailService');
const { ajouterUtilisateur, modifierMotDePasse } = require('../controller/utilisateursController');
const { verifierToken } = require('../middleware/auth');

const router = express.Router();

router.post('/login', authController.handleLogin);
router.post('/register-public', ajouterUtilisateur);
router.post('/forgot-password', authController.requestPasswordReset);
router.post('/reset-password', authController.resetPassword);
router.post('/change-password', verifierToken, modifierMotDePasse); // Vérification du token ici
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
    console.error('❌ ERREUR COMPLÈTE:', error);
    console.error('Message:', error.message);
    res.status(500).json({ error: 'Erreur envoi email', details: error.message });
  }
});

module.exports = router;
