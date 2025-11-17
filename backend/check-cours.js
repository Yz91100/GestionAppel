const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'postgres',
});

async function checkCours() {
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT id_cours, nom_cours, id_enseignant, date_cours FROM cours ORDER BY id_cours');
    console.log('📚 Cours en BD:');
    result.rows.forEach(c => {
      console.log(`  ID=${c.id_cours}, Nom=${c.nom_cours}, Enseignant=${c.id_enseignant}, Date=${c.date_cours}`);
    });
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkCours();
