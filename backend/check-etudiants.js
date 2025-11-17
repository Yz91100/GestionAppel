const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'postgres',
});

async function checkEtudiants() {
  const client = await pool.connect();
  try {
    const result = await client.query('SELECT id_etudiant, nom, prenom FROM etudiants ORDER BY id_etudiant');
    console.log('📚 Étudiants en BD:', result.rows.length);
    result.rows.forEach(e => {
      console.log(`  ID=${e.id_etudiant}, Nom=${e.nom} ${e.prenom}`);
    });
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

checkEtudiants();
