const db = require('./middleware/connexion_db');

async function insertTestEtudiants() {
  try {
    const sql = `
      INSERT INTO etudiants (nom, prenom, photo) VALUES
      ('Snow', 'Jon', NULL),
      ('Stark', 'Arya', NULL),
      ('Stark', 'Sansa', NULL),
      ('Stark', 'Bran', NULL),
      ('Lannister', 'Tyrion', NULL),
      ('Targaryen', 'Daenerys', NULL)
      ON CONFLICT DO NOTHING
      RETURNING id_etudiant, nom, prenom;
    `;
    const result = await db.query(sql);
    console.log('✅ Étudiants insérés:', result.rows.length);
    result.rows.forEach(r => console.log(`  - ${r.prenom} ${r.nom} (ID: ${r.id_etudiant})`));
  } catch (e) {
    console.error('❌ Erreur:', e.message);
  }
  process.exit(0);
}

insertTestEtudiants();
