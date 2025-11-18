const express = require("express");
const router = express.Router();
const { getIdAppelByCours } = require("../models/appelModel");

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


router.get("/byCours/:idCours", async (req, res) => {
  const id = await getIdAppelByCours(req.params.idCours);
  res.json({ id_appel: id });
});

module.exports = router;
