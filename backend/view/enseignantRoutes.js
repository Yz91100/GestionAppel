const express = require("express");
const router = express.Router();
const { getCoursByEnseignant } = require("../controller/enseignantController");

router.get("/:id/cours", getCoursByEnseignant);

module.exports = router;
