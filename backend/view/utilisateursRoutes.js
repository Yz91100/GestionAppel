const express = require('express');
const {
  afficherUtilisateurs,
  ajouterUtilisateur,
  supprimerUtilisateur,
} = require('../controller/utilisateursController');

const router = express.Router();




router.get('/utilisateurs', afficherUtilisateurs);
router.post('/utilisateurs', ajouterUtilisateur);
router.delete('/utilisateurs/:id', supprimerUtilisateur);

module.exports = router;
