const { findCoursByEnseignant } = require("../models/enseignantModel");
const { findCoursWithAppelByEnseignant } = require("../models/enseignantModel");


exports.getCoursByEnseignant = async (req, res) => {
  try {
    const id = req.params.id;
    const cours = await findCoursByEnseignant(id);
    res.json(cours);
  } catch (error) {
    console.error("Erreur getCoursByEnseignant :", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.getCoursWithAppelByEnseignant = async (req, res) => {
  try {
    const id = req.params.id;
    const cours = await findCoursWithAppelByEnseignant(id); // <-- correcte
    res.json({ success: true, data: cours });
  } catch (error) {
    console.error('Erreur getCoursWithAppelByEnseignant :', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.getGroupesByEnseignant = async (req, res) => {
  try {
    const id = req.params.id;
    const groupes = await require('../models/enseignantModel').findGroupesByEnseignant(id);
    res.json({ success: true, data: groupes });
  } catch (error) {
    console.error('Erreur getGroupesByEnseignant :', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.getEtudiantsByGroupe = async (req, res) => {
  try {
    const idGroupe = req.params.id;
    const etudiants = await require('../models/enseignantModel').findEtudiantsByGroupe(idGroupe);
    res.json({ success: true, data: etudiants });
  } catch (error) {
    console.error('Erreur getEtudiantsByGroupe :', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.getHistoriqueAppels = async (req, res) => {
  try {
    const { id } = req.params;
    const historique = await require('../models/enseignantModel').findHistoriqueAppels(id);
    res.json({ success: true, data: historique });
  } catch (error) {
    console.error('Erreur getHistoriqueAppels:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

