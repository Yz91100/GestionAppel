const express = require("express");
const router = express.Router();
const {
  getCoursByEnseignant,
  getGroupesByEnseignant,
  getEtudiantsByGroupe,
  getCoursWithAppelByEnseignant,
  getHistoriqueAppels
} = require('../controller/enseignantController');

router.get("/:id/cours", getCoursByEnseignant);
router.get("/:id/groupes", getGroupesByEnseignant);
router.get("/groupes/:id/etudiants", getEtudiantsByGroupe);
router.get('/:id/historique-appels', getHistoriqueAppels);
router.get('/:id/cours-appels', require('../controller/enseignantController').getCoursWithAppelByEnseignant);

module.exports = router;
