const express = require("express");
const router = express.Router();
const { getIdAppelByCours, getOrCreateIdAppelByCours, getAppelDetails } = require("../models/appelModel");

const {
  handleRecapAppel,
  handleEnregistrerAppel,
  handleValiderAppel,
<<<<<<< HEAD
=======
  autoValidateNow,
>>>>>>> origin/branche-deya-test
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



/**
 * @swagger
 * /api/appel/byCours/{idCours}:
 *   get:
 *     summary: Récupérer ou créer l'appel lié à un cours (enseignant)
 *     tags: [Appel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idCours
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Retourne l'id_appel et les détails de l'appel
 */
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
/**
 * @swagger
 * /api/appel/exist/{idCours}:
 *   get:
 *     summary: Vérifier l'existence d'un appel pour un cours sans le créer
 *     tags: [Appel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idCours
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Retourne l'id_appel si présent, sinon null
 */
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



/**
 * @swagger
 * /api/appel/{idAppel}:
 *   get:
 *     summary: Récupérer les détails d'un appel (enseignant)
 *     tags: [Appel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idAppel
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Détails de l'appel (étudiants, présences, compteurs)
 */
router.get("/:idAppel", handleRecapAppel);

/**
 * @swagger
 * /api/appel/{idAppel}/enregistrer:
 *   post:
 *     summary: Enregistrer un appel sans le valider (enseignant)
 *     tags: [Appel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idAppel
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               presences:
 *                 type: array
 *                 items:
 *                   $ref: '#/components/schemas/PresenceUpdate'
 *     responses:
 *       200:
 *         description: Appel enregistré
 */
router.post("/:idAppel/enregistrer", handleEnregistrerAppel);

/**
 * @swagger
 * /api/appel/{idAppel}/recap:
 *   get:
 *     summary: Page récapitulative d'un appel (avant validation)
 *     tags: [Appel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idAppel
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Récapitulatif de l'appel
 */
router.get("/:idAppel/recap", handleRecapAppel);

/**
 * @swagger
 * /api/appel/{idAppel}/valider:
 *   post:
 *     summary: Valider définitivement un appel (enseignant)
 *     tags: [Appel]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idAppel
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Appel validé
 */
router.post("/:idAppel/valider", handleValiderAppel);


<<<<<<< HEAD


=======

router.get("/auto-validate", autoValidateNow);
>>>>>>> origin/branche-deya-test


module.exports = router;
