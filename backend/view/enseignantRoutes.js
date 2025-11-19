const express = require("express");
const router = express.Router();
const {
  getCoursByEnseignant,
  getGroupesByEnseignant,
  getEtudiantsByGroupe
} = require('../controller/enseignantController');

router.get("/:id/cours", getCoursByEnseignant);
router.get("/:id/groupes", getGroupesByEnseignant);
router.get("/groupes/:id/etudiants", getEtudiantsByGroupe);
// Bulk route: tous les cours d'un enseignant avec id_appel et statut
router.get('/:id/cours-appels', require('../controller/enseignantController').getCoursWithAppelByEnseignant);

module.exports = router;
