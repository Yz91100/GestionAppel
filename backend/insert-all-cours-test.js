const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'postgres',
});

async function insertAllCours() {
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

    // Supprimer les anciens cours pour réinsérer proprement
    await client.query('DELETE FROM appel WHERE id_cours > 0');
    await client.query('DELETE FROM cours WHERE id_cours > 0');
    
    console.log('🧹 Nettoyé les anciens cours');

    // Insérer les cours
    const cours = [
      { nom: 'Introduction aux Probabilités', date: '2025-11-17 09:00:00' },
      { nom: 'Mathématiques Avancées', date: '2025-11-17 11:00:00' },
      { nom: 'Physique Quantique', date: '2025-11-17 14:00:00' },
      { nom: 'Algorithmique', date: '2025-11-18 09:00:00' },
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

    console.log('✅ Tous les cours ont été insérés');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

insertAllCours();
