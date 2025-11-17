const express = require('express');
const router = express.Router();
const utilisateursController = require('../controller/utilisateursController');
const { verifierToken } = require('../middleware/auth');

// GET all users
router.get('/getUsersAll', verifierToken, utilisateursController.afficherUtilisateurs);

// POST - Add new user
router.post('/utilisateurs', verifierToken, utilisateursController.ajouterUtilisateur);

// DELETE - Delete user
router.delete('/utilisateurs/:id', verifierToken, utilisateursController.supprimerUtilisateur);

module.exports = router;

