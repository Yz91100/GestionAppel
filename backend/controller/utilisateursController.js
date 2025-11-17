const bcrypt = require('bcrypt');
const {
  getAllUtilisateurs,
  createUtilisateur,
  deleteUtilisateur,
  getUtilisateurById,
  updateMotDePasse,
} = require('../models/utilisateursModel');

const SALT_ROUNDS = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);

async function afficherUtilisateurs(req, res, next) {
  try {
    console.log('✅ afficherUtilisateurs appelé');
    const utilisateurs = await getAllUtilisateurs();
    console.log('✅ Retour utilisateurs:', utilisateurs.length, 'utilisateurs');
    res.json({ data: utilisateurs });
  } catch (error) {
    console.error('❌ Erreur afficherUtilisateurs:', error.message);
    next(error);
  }
}

async function ajouterUtilisateur(req, res, next) {
  try {
    const {
      login, mot_de_passe, role, nom, prenom, email,
    } = req.body || {};

    if (!login || !mot_de_passe || !role || !nom || !prenom || !email) {
      return res.status(400).json({ error: 'Champs manquants' });
    }

    const hashedPassword = await bcrypt.hash(mot_de_passe, SALT_ROUNDS);
    const utilisateurCree = await createUtilisateur({
      login,
      mot_de_passe: hashedPassword,
      role,
      nom,
      prenom,
      email,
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

async function modifierMotDePasse(req, res, next) {
  try {
    const { ancien_mdp, nouveau_mdp, currentPassword, newPassword } = req.body;
    // Récupérer l'ID utilisateur du JWT token (stocké dans 'sub')
    const id = req.user?.sub;
    
    if (!id) {
      console.error('❌ Pas d\'ID dans le JWT. req.user:', req.user);
      return res.status(401).json({ error: 'Utilisateur non authentifié.' });
    }

    const oldPassword = ancien_mdp || currentPassword;
    const newPwd = nouveau_mdp || newPassword;

    if (!oldPassword || !newPwd) {
      return res.status(400).json({ error: 'ancien_mdp et nouveau_mdp sont requis.' });
    }

    console.log(`🔄 Changement mot de passe pour utilisateur ID: ${id}`);
    const utilisateur = await getUtilisateurById(id);
    if (!utilisateur) {
      return res.status(404).json({ error: 'Utilisateur introuvable.' });
    }

    // Vérifier l'ancien mot de passe
    const match = await bcrypt.compare(oldPassword, utilisateur.mot_de_passe);
    if (!match) {
      return res.status(401).json({ error: 'Ancien mot de passe incorrect.' });
    }

    // Hasher le nouveau mot de passe
    const hashed = await bcrypt.hash(newPwd, SALT_ROUNDS);
    await updateMotDePasse(id, hashed);

    res.json({ message: 'Mot de passe modifié avec succès.' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  afficherUtilisateurs,
  ajouterUtilisateur,
  supprimerUtilisateur,
  modifierMotDePasse,
};
