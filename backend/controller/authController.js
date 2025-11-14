const { getUtilisateurByLogin, getUtilisateurByEmail, updateResetToken, updatePassword } = require('../models/utilisateursModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendResetEmail } = require('../utils/emailService');

async function handleLogin(req, res, next) {
  try {
    const { email, login, mdp } = req.body || {};
    const identifier = login || email;
    if (!identifier || !mdp) {
      return res.status(400).json({ error: 'login (ou email) et mdp sont requis' });
    }
    const utilisateur = await getUtilisateurByLogin(identifier);
    if (!utilisateur) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    // Comparer contre la colonne mot_de_passe (hash bcrypt attendu)
    const isValid = await bcrypt.compare(mdp, utilisateur.mot_de_passe);
    if (!isValid) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }
    // Génération du JWT
    const secret = process.env.JWT_SECRET;
    const expiresIn = process.env.JWT_EXPIRES_IN || '1h';
    if (!secret) {
      return res.status(500).json({ error: 'JWT_SECRET manquant dans .env' });
    }
    const payload = {
      sub: utilisateur.id_utilisateur,
      login: utilisateur.login,
      role: utilisateur.role,
    };
    const token = jwt.sign(payload, secret, { expiresIn });
    // Succès: retourner token + infos de base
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

// Fonction pour demander une réinitialisation
async function requestPasswordReset(req, res) {
  try {
    const { email } = req.body;
    
    // Utiliser votre fonction existante ou en créer une nouvelle
    const user = await getUtilisateurByEmail(email);
    if (!user) {
      return res.status(404).json({ message: 'Aucun utilisateur trouvé avec cet email' });
    }

    // Générer un token de réinitialisation
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 heure

    // Sauvegarder le token dans la base de données
    await updateResetToken(email, resetToken, resetTokenExpiry);

    // Envoyer l'email
    await sendResetEmail(email, resetToken);

    res.status(200).json({ message: 'Email de réinitialisation envoyé' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

// Fonction pour réinitialiser le mot de passe
async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Mettre à jour le mot de passe et effacer le token
    const success = await updatePassword(token, hashedPassword);

    if (!success) {
      return res.status(400).json({ message: 'Token invalide ou expiré' });
    }

    res.status(200).json({ message: 'Mot de passe réinitialisé avec succès' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
}

module.exports = {
  handleLogin,
  requestPasswordReset, 
  resetPassword
};
