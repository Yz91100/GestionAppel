const bcrypt = require('bcrypt');
const {
  getAllUtilisateurs,
  createUtilisateur,
  deleteUtilisateur,
} = require('../models/utilisateursModel');

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);

async function afficherUtilisateurs(req, res, next) {
  try {
    const utilisateurs = await getAllUtilisateurs();
    res.json(utilisateurs);
  } catch (error) {
    next(error);
  }
}

async function ajouterUtilisateur(req, res, next) {
  try {
    const {
      login, mot_de_passe, role, nom, prenom,
    } = req.body || {};

    if (!login || !mot_de_passe || !role || !nom || !prenom) {
      return res.status(400).json({ error: 'Champs manquants' });
    }

    const hashedPassword = await bcrypt.hash(mot_de_passe, SALT_ROUNDS);
    const utilisateurCree = await createUtilisateur({
      login,
      mot_de_passe: hashedPassword,
      role,
      nom,
      prenom,
    });

    return res.status(201).json({
      message: 'Utilisateur ajouté',
      utilisateur: utilisateurCree,
    });
  } catch (error) {
    next(error);
  }
}

async function supprimerUtilisateur(req, res, next) {
  try {
    const { id } = req.params;
    const result = await deleteUtilisateur(id);

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Utilisateur introuvable.' });
    }

    return res.json({ message: 'Utilisateur supprimé.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  afficherUtilisateurs,
  ajouterUtilisateur,
  supprimerUtilisateur,
};


