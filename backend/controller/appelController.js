const appelModel = require("../models/appelModel");

// =========================
// ENSEIGNANT – ENREGISTRER
// =========================
async function handleEnregistrerAppel(req, res, next) {
  try {
    const { idAppel: idAppelParam } = req.params;
    const idAppel = Number(idAppelParam);
    if (!Number.isInteger(idAppel) || idAppel <= 0) {
      return res.status(400).json({ error: 'idAppel invalide' });
    }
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

    // ➤ Autoriser l'enregistrement tant que l'appel n'a pas le statut 'valide'
    if (simple.statut === "valide") {
      return res.status(403).json({
        error: "Impossible d'enregistrer : cet appel est déjà validé",
      });
    }

    await appelModel.updateAppel(idAppel, presences);

    // Mettre statut = "en_cours" (valeur autorisée par la BDD)
    await appelModel.setStatut(idAppel, "en_cours");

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
    const { idAppel: idAppelParam } = req.params;
    const idAppel = Number(idAppelParam);
    if (!Number.isInteger(idAppel) || idAppel <= 0) {
      return res.status(400).json({ error: 'idAppel invalide' });
    }
    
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
    const { idAppel: idAppelParam } = req.params;
    const idAppel = Number(idAppelParam);
    if (!Number.isInteger(idAppel) || idAppel <= 0) {
      return res.status(400).json({ error: 'idAppel invalide' });
    }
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








async function autoValidateNow(req, res) {
  try {
    const result = await autoValiderAppels();
    res.json({ message: "Auto-validation exécutée", appels_validés: result });
  } catch (err) {
    res.status(500).json({ error: "Erreur auto-validation" });
  }
}




module.exports = {
  handleEnregistrerAppel,
  handleRecapAppel,
  handleValiderAppel,
  autoValidateNow,
};
