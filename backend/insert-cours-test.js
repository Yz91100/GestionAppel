const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'postgres',
});

async function insertTestCours() {
  const client = await pool.connect();
  try {
    // Vérifier si l'enseignant wissa existe
    const enseignantResult = await client.query(
      "SELECT id_utilisateur FROM utilisateurs WHERE login = 'test1234' AND role = 'enseignant'"
    );
    
    if (enseignantResult.rows.length === 0) {
      console.log('❌ Enseignant test1234 non trouvé');
      return;
    }
    
    const idEnseignant = enseignantResult.rows[0].id_utilisateur;
    console.log(`✅ Enseignant test1234 trouvé: ${idEnseignant}`);

    // Insérer des cours de test
    const cours = [
      { nom: 'Mathématiques', groupe: 'G1', date: '2025-11-17 09:00:00' },
      { nom: 'Physique', groupe: 'G1', date: '2025-11-17 11:00:00' },
      { nom: 'Informatique', groupe: 'G2', date: '2025-11-17 14:00:00' },
    ];

    for (const c of cours) {
      const result = await client.query(
        `INSERT INTO cours (nom_cours, id_enseignant, date_cours, duree) 
         VALUES ($1, $2, $3, $4) 
         RETURNING id_cours`,
        [c.nom, idEnseignant, c.date, 60]
      );
      console.log(`✅ Cours créé: ${c.nom} (ID: ${result.rows[0].id_cours})`);
    }

    console.log('✅ Tous les cours de test ont été insérés');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

insertTestCours();
