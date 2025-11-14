const express = require('express');
const {
  afficherUtilisateurs,
  ajouterUtilisateur,
  supprimerUtilisateur,
  modifierMotDePasse,
} = require('../controller/utilisateursController');
const {
  verifierToken,
  verifierRoleScolarite,
  verifierRoleEnseignantOuScolarite,
} = require('../middleware/auth');

const router = express.Router();

// Endpoints réservés à la scolarité (admin)
router.get('/getUsersAll', verifierToken, verifierRoleScolarite, afficherUtilisateurs);
router.post('/utilisateurs', verifierToken, verifierRoleScolarite, ajouterUtilisateur);
router.delete('/utilisateurs/:id', verifierToken, verifierRoleScolarite, supprimerUtilisateur);

// Endpoint accessible aux enseignants et à la scolarité
router.put('/utilisateurs/:id/modifier-mdp', verifierToken, verifierRoleEnseignantOuScolarite, modifierMotDePasse);

module.exports = router;