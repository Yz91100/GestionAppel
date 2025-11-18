const appelModel = require("../models/appelModel");

// =========================
// ENSEIGNANT – ENREGISTRER
// =========================
async function handleEnregistrerAppel(req, res, next) {
  try {
    const { idAppel } = req.params;
    const { presences } = req.body;

    const appel = await appelModel.getAppelWithCours(idAppel);

    // Vérifier que c’est SON cours
    if (appel.id_enseignant !== req.user.sub) {
    return res.status(403).json({ error: "Accès interdit : ce cours ne vous appartient pas." });
    }


    // Vérifier format
    if (!presences || !Array.isArray(presences)) {
      return res.status(400).json({ error: "Données invalides" });
    }

    // Vérifier que l'appel existe
    const simple = await appelModel.getAppelSimple(idAppel);
    if (!simple) {
      return res.status(404).json({ error: "Appel introuvable" });
    }

    // ➤ ENSEIGNANT PEUT enregistrer si statut = non_effectue ou enregistre
    if (simple.statut !== "non_effectue" && simple.statut !== "enregistre") {
      return res.status(403).json({
        error: "Impossible d'enregistrer : cet appel est déjà validé",
      });
    }

    await appelModel.updateAppel(idAppel, presences);

    // Mettre statut = "enregistre"
    await appelModel.setStatut(idAppel, "enregistre");

    res.json({
      success: true,
      message: "Appel enregistré. Vous pouvez y revenir plus tard.",
    });
  } catch (error) {
    next(error);
  }
}

// =========================
// ENSEIGNANT – RÉCAPITULATIF
// =========================
async function handleRecapAppel(req, res, next) {
  try {
    const { idAppel } = req.params;
    
    // 🔒 Vérification : seul l'enseignant du cours peut voir ce récap
    
    const appelCours = await appelModel.getAppelWithCours(idAppel);

    if (!appelCours) {
      return res.status(404).json({ error: "Appel introuvable." });
    }

    if (appelCours.id_enseignant !== req.user.sub) {
      return res.status(403).json({
        error: "Accès interdit : ce cours ne vous appartient pas."
      });
    }

    const appel = await appelModel.getAppelDetails(idAppel);

    if (!appel) {
      return res.status(404).json({ error: "Appel introuvable" });
    }
    res.json({ success: true, data: appel });

  } catch (error) {
    next(error);
  }
}

// =========================
// ENSEIGNANT – VALIDER
// =========================
async function handleValiderAppel(req, res, next) {
  try {
    const { idAppel } = req.params;
    const { presences } = req.body;

    const appel = await appelModel.getAppelWithCours(idAppel);
    // Vérifier que c’est SON cours
    if (appel.id_enseignant !== req.user.sub) {
    return res.status(403).json({ error: "Accès interdit : ce cours ne vous appartient pas." });
    }

    // Vérifier format
    if (!presences || !Array.isArray(presences)) {
      return res.status(400).json({ error: "Données invalides" });
    }

    // Vérifier appel
    const simple = await appelModel.getAppelSimple(idAppel);
    if (!simple) {
      return res.status(404).json({ error: "Appel introuvable" });
    }

    // ENSEIGNANT peut valider si :
    //    - non_effectue  (ex: tout le monde présent → direct validé)
    //    - enregistre
    if (simple.statut === "valide") {
      return res.status(403).json({
        error: "Cet appel est déjà validé. Impossible de revenir en arrière.",
      });
    }

    // Mettre les présences dans la BDD
    await appelModel.updateAppel(idAppel, presences);

    // Passer statut à "valide"
    await appelModel.setStatut(idAppel, "valide");

    res.json({
      success: true,
      message: "Appel validé définitivement.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  handleEnregistrerAppel,
  handleRecapAppel,
  handleValiderAppel,
};
