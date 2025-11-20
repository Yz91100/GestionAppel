const express = require("express");
const router = express.Router();
const { getIdAppelByCours, getOrCreateIdAppelByCours, getAppelDetails } = require("../models/appelModel");

const {
  handleRecapAppel,
  handleEnregistrerAppel,
  handleValiderAppel
} = require("../controller/appelController");

const {
  verifierToken,
  verifierRoleEnseignant
} = require("../middleware/auth");

// =============================================================
// 👇 Toutes les routes d'appel sont sécurisées par :
//    - Token obligatoire
//    - Rôle enseignant uniquement
// =============================================================
router.use(verifierToken);
router.use(verifierRoleEnseignant);



router.get("/byCours/:idCours", async (req, res) => {
  try {
    const idCours = Number(req.params.idCours);
    if (!Number.isInteger(idCours) || idCours <= 0) {
      return res.status(400).json({ error: 'idCours invalide' });
    }
    const id = await getOrCreateIdAppelByCours(idCours);
    // Récupérer également les détails de l'appel pour éviter un second appel côté client
    const details = await getAppelDetails(id);
    res.json({ id_appel: id, data: details });
  } catch (err) {
    console.error('Erreur /byCours:', err.message || err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Retourne l'id_appel existant pour un cours sans en créer un nouveau
router.get('/exist/:idCours', verifierToken, verifierRoleEnseignant, async (req, res) => {
  try {
    const idCours = Number(req.params.idCours);
    if (!Number.isInteger(idCours) || idCours <= 0) {
      return res.status(400).json({ error: 'idCours invalide' });
    }
    const id = await getIdAppelByCours(idCours);
    res.json({ id_appel: id });
  } catch (err) {
    console.error('Erreur /exist:', err.message || err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});



// =============================================================
// 📌 1) Récupérer les détails d’un appel (pour l’enseignant)
//     Accessible seulement si statut = "non_effectue" ou "enregistre"
// =============================================================
router.get("/:idAppel", handleRecapAppel);

// =============================================================
// 📌 2) Enregistrer un appel SANS le valider
//     → statut devient "enregistre"
// =============================================================
router.post("/:idAppel/enregistrer", handleEnregistrerAppel);

// =============================================================
// 📌 3) Page de récap (avant validation)
//     → liste des absents, retardataires, présents
// =============================================================
router.get("/:idAppel/recap", handleRecapAppel);

// =============================================================
// 📌 4) Valider définitivement l’appel
//     → statut devient "valide"
//     → plus de retour en arrière
// =============================================================
router.post("/:idAppel/valider", handleValiderAppel);


module.exports = router;
