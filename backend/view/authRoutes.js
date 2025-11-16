const express = require('express');
const authController = require('../controller/authController');
const { sendResetEmail } = require('../utils/emailService');
const { ajouterUtilisateur } = require('../controller/utilisateursController');
const { modifierMotDePasse } = require('../controller/utilisateursController');


const router = express.Router();

// Routes de login et authentification
router.post('/login', authController.handleLogin);

// Route d'ajout d'utilisateur public (temporaire pour test - À SUPPRIMER)
router.post('/register-public', ajouterUtilisateur);

// Routes de réinitialisation de mot de passe
router.post('/forgot-password', authController.requestPasswordReset);
router.post('/reset-password', authController.resetPassword);
router.post('/change-password/:id', modifierMotDePasse);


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
