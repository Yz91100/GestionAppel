const { query } = require('./middleware/connexion_db');

async function insertAdmin() {
  try {
    await query(`
      INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email)
      VALUES (
        'admin',
        '$2b$10$w6iHpXGZGCYoWOhKPiJ8OuUSERNLryNyiMs2p4ohvnxKam2TpBqw6',
        'scolarite',
        'Admin',
        'Admin',
        'admin@admin.fr'
      )
      ON CONFLICT (login) DO NOTHING
    `);
    
    await query(`
      INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email)
      VALUES (
        'adeya',
        '$2b$10$w6iHpXGZGCYoWOhKPiJ8OuUSERNLryNyiMs2p4ohvnxKam2TpBqw6',
        'enseignant',
        'Adeya',
        'Prof',
        'adeya@example.com'
      )
      ON CONFLICT (login) DO NOTHING
    `);

    console.log('✅ Utilisateurs créés');
    process.exit(0);
  } catch (e) {
    console.error('❌ Erreur:', e.message);
    process.exit(1);
  }
}

insertAdmin();
