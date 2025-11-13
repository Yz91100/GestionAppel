const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { getUtilisateurByLogin } = require('../models/utilisateursModel');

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

module.exports = {
  handleLogin,
};


