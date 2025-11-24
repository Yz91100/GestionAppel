const express = require('express');
const { query } = require('../middleware/connexion_db');

const router = express.Router();

/**
 * @swagger
 * /api/etudiants:
 *   get:
 *     summary: Récupérer tous les étudiants
 *     tags: [Étudiants]
 *     responses:
 *       200:
 *         description: Liste des étudiants
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Utilisateur'
 */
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

/**
 * @swagger
 * /api/etudiants/{id}:
 *   get:
 *     summary: Récupérer un étudiant par ID
 *     tags: [Étudiants]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'étudiant
 *     responses:
 *       200:
 *         description: Informations de l'étudiant
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Utilisateur'
 *       404:
 *         description: Étudiant non trouvé
 */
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
