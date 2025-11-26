const { getUtilisateurByLogin, getUtilisateurByEmail, updateResetToken, updatePassword, changePassword } = require('../models/utilisateursModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendResetEmail } = require('../utils/emailService');

async function handleLogin(req, res, next) {
  try {
    const { email, login, mdp } = req.body || {};
    const identifier = login || email;
    console.log(`LOGIN ATTEMPT - identifier: ${identifier}`);

    if (!identifier || !mdp) {
      return res.status(400).json({ error: 'login (ou email) et mdp sont requis' });
    }

    const utilisateur = await getUtilisateurByLogin(identifier);
    console.log(`User found: ${utilisateur ? 'YES' : 'NO'}`);

    if (!utilisateur) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const isValid = await bcrypt.compare(mdp, utilisateur.mot_de_passe);
    console.log(`Password valid: ${isValid}`);

    if (!isValid) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
    if (!secret) {
      return res.status(500).json({ error: 'JWT_SECRET manquant dans .env' });
    }
    const payload = {
      sub: utilisateur.id_utilisateur,
      login: utilisateur.login,
      role: utilisateur.role,
      promotion: utilisateur.promotion || null
    };
    const token = jwt.sign(payload, secret, { expiresIn });

    return res.json({
      ok: true,
      token,
      user: {
        id_utilisateur: utilisateur.id_utilisateur,
        login: utilisateur.login,
        role: utilisateur.role,
        nom: utilisateur.nom,
        prenom: utilisateur.prenom,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function requestPasswordReset(req, res) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Email requis' });
    }

    const user = await getUtilisateurByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'Aucun utilisateur trouvé avec cet email' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000);

    await updateResetToken(email, resetToken, resetTokenExpiry);

    await sendResetEmail(email, resetToken);

    res.status(200).json({ message: 'Email de réinitialisation envoyé avec succès' });
  } catch (error) {
    console.error('Erreur requestPasswordReset:', error.message);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}

async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token et nouveau mot de passe requis' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const success = await updatePassword(token, hashedPassword);

    if (!success) {
      return res.status(400).json({ message: 'Token invalide ou expiré' });
    }

    res.status(200).json({ message: 'Mot de passe réinitialisé avec succès' });
  } catch (error) {
    console.error('Erreur resetPassword:', error.message);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}

module.exports = {
  handleLogin: handleLogin,
  requestPasswordReset: requestPasswordReset,
  resetPassword: resetPassword,
};