const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const { query } = require('../middleware/connexion_db');

/**
 * Upload ou remplacer la photo d'un étudiant
 * - Valide le type et la taille du fichier
 * - Redimensionne l'image avec sharp
 * - Sauvegarde le chemin dans la BDD
 * - Supprime l'ancienne photo
 */
async function handlePhotoUpload(req, res) {
  try {
    const { id } = req.params;
    const idEtudiant = Number(id);

    if (!Number.isInteger(idEtudiant) || idEtudiant <= 0) {
      return res.status(400).json({ error: 'ID étudiant invalide' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Aucun fichier reçu' });
    }

    // Vérifier que l'étudiant existe
    const etudiantRes = await query(
      'SELECT id_etudiant, photo FROM etudiants WHERE id_etudiant = $1',
      [idEtudiant]
    );

    if (etudiantRes.rows.length === 0) {
      // Nettoyer le fichier uploadé
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ error: 'Étudiant non trouvé' });
    }

    const oldPhotoPath = etudiantRes.rows[0].photo;

    // Créer le répertoire s'il n'existe pas
    const uploadsDir = path.join(__dirname, '..', 'uploads', 'etudiants');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Redimensionner l'image avec sharp (400x400 max, qualité 80)
    const filename = `etudiant_${idEtudiant}_${Date.now()}.jpg`;
    const resizedPath = path.join(uploadsDir, filename);

    await sharp(req.file.path)
      .resize(400, 400, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 80 })
      .toFile(resizedPath);

    // Supprimer le fichier temporaire uploadé
    fs.unlinkSync(req.file.path);

    // URL relative pour stocker en BDD
    const relativeUrl = `/uploads/etudiants/${filename}`;

    // Mettre à jour la BDD
    await query(
      'UPDATE etudiants SET photo = $1 WHERE id_etudiant = $2',
      [relativeUrl, idEtudiant]
    );

    // Supprimer l'ancienne photo du disque si elle existe
    if (oldPhotoPath && oldPhotoPath.startsWith('/uploads')) {
      const oldFsPath = path.join(__dirname, '..', oldPhotoPath);
      try {
        if (fs.existsSync(oldFsPath)) {
          fs.unlinkSync(oldFsPath);
        }
      } catch (err) {
        console.warn(`Impossible de supprimer l'ancienne photo: ${err.message}`);
      }
    }

    res.json({
      success: true,
      message: 'Photo uploadée avec succès',
      photo_path: relativeUrl
    });
  } catch (err) {
    console.error('Erreur upload photo:', err);
    // Nettoyer le fichier en cas d'erreur
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: 'Erreur serveur lors de l\'upload' });
  }
}

/**
 * Supprimer la photo d'un étudiant
 */
async function handlePhotoDelete(req, res) {
  try {
    const { id } = req.params;
    const idEtudiant = Number(id);

    if (!Number.isInteger(idEtudiant) || idEtudiant <= 0) {
      return res.status(400).json({ error: 'ID étudiant invalide' });
    }

    // Récupérer le chemin de la photo
    const etudiantRes = await query(
      'SELECT photo FROM etudiants WHERE id_etudiant = $1',
      [idEtudiant]
    );

    if (etudiantRes.rows.length === 0) {
      return res.status(404).json({ error: 'Étudiant non trouvé' });
    }

    const photoPath = etudiantRes.rows[0].photo;

    // Supprimer du disque
    if (photoPath && photoPath.startsWith('/uploads')) {
      const fsPath = path.join(__dirname, '..', photoPath);
      try {
        if (fs.existsSync(fsPath)) {
          fs.unlinkSync(fsPath);
        }
      } catch (err) {
        console.warn(`Impossible de supprimer la photo: ${err.message}`);
      }
    }

    // Mettre à jour la BDD (NULL)
    await query(
      'UPDATE etudiants SET photo = NULL WHERE id_etudiant = $1',
      [idEtudiant]
    );

    res.json({ success: true, message: 'Photo supprimée' });
  } catch (err) {
    console.error('Erreur suppression photo:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
}

module.exports = {
  handlePhotoUpload,
  handlePhotoDelete
};
