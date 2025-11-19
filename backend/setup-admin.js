const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'projet_tse',
});

async function insertAdmin() {
  const client = await pool.connect();
  try {
    const hash = '$2b$10$w6iHpXGZGCYoWOhKPiJ8OuUSERNLryNyiMs2p4ohvnxKam2TpBqw6';

    await client.query(
      `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email)
       VALUES ('admin', $1, 'scolarite', 'Admin', 'Admin', 'admin@admin.fr')
       ON CONFLICT (login) DO NOTHING`,
      [hash]
    );

    await client.query(
      `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email)
       VALUES ('adeya', $1, 'enseignant', 'Adeya', 'Prof', 'adeya@example.com')
       ON CONFLICT (login) DO NOTHING`,
      [hash]
    );

    console.log('✅ Utilisateurs créés');
  } catch (e) {
    console.error('❌ Erreur:', e.message);
  } finally {
    client.release();
    await pool.end();
  }
}

insertAdmin();
