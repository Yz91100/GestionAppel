/**
 * Script pour normaliser les chemins des photos en BDD
 * Si une photo = 'photo.png', la convertir en '/uploads/etudiants/photo.png'
 */
const { query } = require('../middleware/connexion_db');

async function normalizPhotoPaths() {
  try {
    console.log('🔄 Normalisation des chemins de photos en cours...');

    // Récupérer tous les étudiants avec une photo
    const { rows } = await query(
      'SELECT id_etudiant, photo FROM etudiants WHERE photo IS NOT NULL AND photo != \'\''
    );

    if (rows.length === 0) {
      console.log('✅ Aucune photo à normaliser.');
      return;
    }

    console.log(`📸 ${rows.length} étudiants trouvés avec des photos.`);

    for (const row of rows) {
      const { id_etudiant, photo } = row;
      let newPath = photo;

      // Si le chemin ne commence pas par '/', c'est un nom de fichier
      if (!photo.startsWith('/')) {
        newPath = `/uploads/etudiants/${photo}`;
        console.log(`  [ID ${id_etudiant}] Conversion: "${photo}" → "${newPath}"`);

        // Mettre à jour en BDD
        await query(
          'UPDATE etudiants SET photo = $1 WHERE id_etudiant = $2',
          [newPath, id_etudiant]
        );
      }
    }

    console.log('✅ Normalisation terminée !');
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur:', err.message);
    process.exit(1);
  }
}

// Lancer la normalisation
normalizPhotoPaths();
