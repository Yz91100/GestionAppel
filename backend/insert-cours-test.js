const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'projet_tse',
});

async function insertTestCours() {
  const client = await pool.connect();
  try {
    // Récupérer l'enseignant adeya
    const enseignant = await client.query(
      `SELECT id_utilisateur FROM utilisateurs WHERE login = 'adeya' AND role = 'enseignant'`
    );
    
    if (enseignant.rows.length === 0) {
      console.log('❌ Enseignant adeya non trouvé');
      return;
    }

    const idEnseignant = enseignant.rows[0].id_utilisateur;

    // Récupérer les matières
    const matieres = await client.query(`SELECT id_matiere, nom_cours FROM matiere LIMIT 3`);
    if (matieres.rows.length === 0) {
      console.log('❌ Aucune matière trouvée');
      return;
    }

    // Récupérer un groupe
    const groupe = await client.query(`SELECT id_groupe FROM groupe LIMIT 1`);
    if (groupe.rows.length === 0) {
      console.log('❌ Aucun groupe trouvé');
      return;
    }

    const idGroupe = groupe.rows[0].id_groupe;

    // Créer des cours
    for (let i = 0; i < matieres.rows.length; i++) {
      const m = matieres.rows[i];
      const result = await client.query(
        `INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin) 
         VALUES ($1, $2, $3, $4, $5, $6) 
         RETURNING id_cours`,
        [m.id_matiere, idEnseignant, idGroupe, '2025-11-19', '09:00', '11:00']
      );
      console.log(`✅ Cours créé: ${m.nom_cours} (ID: ${result.rows[0].id_cours})`);
    }

    console.log('✅ Tous les cours ont été insérés');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

insertTestCours();
