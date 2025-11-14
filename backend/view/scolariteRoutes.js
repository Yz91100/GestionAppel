const express = require('express');
const {
  handleGetAbsentsByCours,
  handleGetAbsencesWeek,
  handleGetHistoriqueEtudiant,
  handleGetAbsencesFiltered,
  handleSearchEtudiants,
  handleGetAppelDetails,
  handleUpdateAppel,
  handleGetGroupes,
  handleGetEnseignants,
  handleGetCours,
} = require('../controller/scolariteController');

const router = express.Router();

// US30 - Liste absents d'un cours
router.get('/scolarite/cours/:idCours/absents', handleGetAbsentsByCours);

// US31 - Récap semaine
router.get('/scolarite/absences/week', handleGetAbsencesWeek);

// US33 - Historique étudiant
router.get('/scolarite/etudiant/:idEtudiant/historique', handleGetHistoriqueEtudiant);

// US34 - Absences filtrées
router.get('/scolarite/absences', handleGetAbsencesFiltered);

// US33 - Recherche étudiant
router.get('/scolarite/etudiants/search', handleSearchEtudiants);

// US35 - Détails appel
router.get('/scolarite/appel/:idAppel', handleGetAppelDetails);

// US35 - Corriger appel
router.put('/scolarite/appel/:idAppel', handleUpdateAppel);

// Listes pour filtres
router.get('/scolarite/groupes', handleGetGroupes);
router.get('/scolarite/enseignants', handleGetEnseignants);

// Liste des cours (US30)
router.get('/scolarite/cours', handleGetCours);

module.exports = router;