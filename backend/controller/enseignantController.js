const { findCoursByEnseignant } = require("../models/enseignantModel");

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


