const express = require('express');
const { query } = require('../middleware/connexion_db');
const multer = require('multer');
const path = require('path');
const { handlePhotoUpload, handlePhotoDelete } = require('../controller/photoController');
const { verifierToken } = require('../middleware/auth');

const router = express.Router();

// ===== Multer configuration for photo uploads =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = path.join(__dirname, '..', 'uploads', 'etudiants');
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    // Temporary filename; renamed after processing
    cb(null, `temp_${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    // Accept only image types
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const allowedExts = /\.(jpg|jpeg|png|webp)$/i;
    
    if (allowedMimes.includes(file.mimetype) && allowedExts.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Seuls les fichiers jpg, jpeg, png, webp sont acceptés (max 5MB)'));
    }
  }
});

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

/**
 * @swagger
 * /api/etudiants/{id}/photo:
 *   post:
 *     summary: Uploader ou remplacer la photo d'un étudiant (scolarité uniquement)
 *     tags: [Étudiants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Photo uploadée avec succès
 */
router.post('/:id/photo', verifierToken, (req, res, next) => {
  // Vérifier que l'utilisateur est scolarité
  if (req.user?.role !== 'scolarite') {
    return res.status(403).json({ error: 'Accès refusé. Seule la scolarité peut uploader des photos.' });
  }
  next();
}, upload.single('photo'), handlePhotoUpload);

/**
 * @swagger
 * /api/etudiants/{id}/photo:
 *   delete:
 *     summary: Supprimer la photo d'un étudiant (scolarité uniquement)
 *     tags: [Étudiants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Photo supprimée
 */
router.delete('/:id/photo', verifierToken, (req, res, next) => {
  // Vérifier que l'utilisateur est scolarité
  if (req.user?.role !== 'scolarite') {
    return res.status(403).json({ error: 'Accès refusé. Seule la scolarité peut supprimer des photos.' });
  }
  next();
}, handlePhotoDelete);

module.exports = router;
