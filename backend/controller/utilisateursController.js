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
    const utilisateurs = await getAllUtilisateurs();
    res.json(utilisateurs);
  } catch (error) {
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
    const { id } = req.params;
    const { ancien_mdp, nouveau_mdp } = req.body;
    const userId = req.user.sub; // ID de l'utilisateur connecté depuis le token
    const userRole = req.user.role; // Rôle de l'utilisateur connecté

    if (!ancien_mdp || !nouveau_mdp) {
      return res.status(400).json({ error: 'ancien_mdp et nouveau_mdp sont requis.' });
    }

    // Vérifier que les enseignants ne peuvent modifier que leur propre mot de passe
    if (userRole === 'enseignant' && parseInt(id) !== userId) {
      return res.status(403).json({ error: 'Vous ne pouvez modifier que votre propre mot de passe.' });
    }

    const utilisateur = await getUtilisateurById(id);
    if (!utilisateur) {
      return res.status(404).json({ error: 'Utilisateur introuvable.' });
    }

    // Vérifier l'ancien mot de passe (seulement pour les enseignants modifiant leur propre mot de passe)
    if (userRole === 'enseignant') {
      const match = await bcrypt.compare(ancien_mdp, utilisateur.mot_de_passe);
      if (!match) {
        return res.status(401).json({ error: 'Ancien mot de passe incorrect.' });
      }
    }

    // Hasher le nouveau mot de passe
    const hashed = await bcrypt.hash(nouveau_mdp, SALT_ROUNDS);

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
