const express = require('express');
const {
  afficherUtilisateurs,
  ajouterUtilisateur,
  supprimerUtilisateur, 
  modifierMotDePasse,
} = require('../controller/utilisateursController');
const verifierToken = require('../middleware/auth');

const router = express.Router();

router.get('/getUsersAll', afficherUtilisateurs);
router.post('/utilisateurs', ajouterUtilisateur);
router.delete('/utilisateurs/:id', supprimerUtilisateur);



router.put('/utilisateurs/:id/modifier-mdp', verifierToken, modifierMotDePasse);


module.exports = router;




console.log("UTILISATEURS ROUTES CHARGÉES");
