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
    // Force un SELECT fresh de la BDD
    const utilisateurs = await getAllUtilisateurs();
    console.log('✅ Retour utilisateurs:', utilisateurs.length, 'utilisateurs');
    console.log('📊 Données:', JSON.stringify(utilisateurs)); // Log les données pour déboguer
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
    const { ancien_mdp, nouveau_mdp } = req.body;
    const utilisateurId = req.user.sub; // Assurez-vous que l'ID utilisateur est bien récupéré

    console.log(`✅ Changement de mot de passe pour l'utilisateur ID: ${utilisateurId}`);

    // Récupérer l'utilisateur par ID
    const utilisateur = await getUtilisateurById(utilisateurId);
    if (!utilisateur) {
      return res.status(404).json({ error: 'Utilisateur non trouvé.' });
    }

    // Vérifier l'ancien mot de passe
    const match = await bcrypt.compare(ancien_mdp, utilisateur.mot_de_passe);
    if (!match) {
      return res.status(401).json({ error: 'Ancien mot de passe incorrect.' });
    }

    // Hash le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(nouveau_mdp, SALT_ROUNDS);
    await updateMotDePasse(utilisateurId, hashedPassword);

    console.log(`✅ Mot de passe mis à jour pour l'utilisateur ID: ${utilisateurId}`);
    res.json({ message: 'Mot de passe modifié avec succès.' });
  } catch (error) {
    console.error('❌ Erreur lors de la modification du mot de passe:', error.message);
    next(error);
  }
}



module.exports = {
  afficherUtilisateurs,
  ajouterUtilisateur,
  supprimerUtilisateur,
  modifierMotDePasse,
};
