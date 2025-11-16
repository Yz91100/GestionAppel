const { getUtilisateurByLogin, getUtilisateurByEmail, updateResetToken, updatePassword, changePassword } = require('../models/utilisateursModel');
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
    
    if (!email) {
      return res.status(400).json({ message: 'Email requis' });
    }

    // Vérifier que l'utilisateur existe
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

    res.status(200).json({ message: 'Email de réinitialisation envoyé avec succès' });
  } catch (error) {
    console.error('❌ Erreur requestPasswordReset:', error.message);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}

// Fonction pour réinitialiser le mot de passe
async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token et nouveau mot de passe requis' });
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Mettre à jour le mot de passe et effacer le token
    const success = await updatePassword(token, hashedPassword);

    if (!success) {
      return res.status(400).json({ message: 'Token invalide ou expiré' });
    }

    res.status(200).json({ message: 'Mot de passe réinitialisé avec succès' });
  } catch (error) {
    console.error('❌ Erreur resetPassword:', error.message);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}

/*// Fonction pour changer le mot de passe d'un utilisateur authentifié
async function changePasswordController(req, res) {
  try {
    const { userId, currentPassword, newPassword } = req.body;

    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({ message: 'userId, currentPassword et newPassword requis' });
    }

    // Récupérer l'utilisateur
    const user = await getUtilisateurByLogin(userId);
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur non trouvé' });
    }

    // Vérifier le mot de passe actuel
    const isValid = await bcrypt.compare(currentPassword, user.mot_de_passe);
    if (!isValid) {
      return res.status(401).json({ message: 'Mot de passe actuel incorrect' });
    }

    // Hasher le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Mettre à jour le mot de passe
    const success = await changePassword(user.id_utilisateur, hashedPassword);

    if (!success) {
      return res.status(500).json({ message: 'Erreur lors de la mise à jour du mot de passe' });
    }

    res.status(200).json({ message: 'Mot de passe changé avec succès' });
  } catch (error) {
    console.error('❌ Erreur changePassword:', error.message);
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
}*/

module.exports = {
  handleLogin: handleLogin,
  requestPasswordReset: requestPasswordReset,
  resetPassword: resetPassword,
  //changePassword: changePasswordController
};
