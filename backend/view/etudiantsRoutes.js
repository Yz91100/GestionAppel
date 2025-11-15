const express = require('express');
const { query } = require('../middleware/connexion_db');

const router = express.Router();

// GET /etudiants - Récupérer tous les étudiants
router.get('/', async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id_utilisateur, login, nom, prenom, email, role 
       FROM utilisateurs 
       WHERE role = 'etudiant' 
       ORDER BY nom, prenom ASC;`
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /etudiants/:id - Récupérer un étudiant par ID
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rows } = await query(
      `SELECT id_utilisateur, login, nom, prenom, email, role 
       FROM utilisateurs 
       WHERE id_utilisateur = $1 AND role = 'etudiant';`,
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Étudiant non trouvé' });
    }
    
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
