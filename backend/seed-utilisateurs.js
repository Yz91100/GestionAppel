const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'projet_tse',
});

async function seedUtilisateurs() {
  const client = await pool.connect();
  try {
    const users = [
      {
        login: 'adeya',
        password: 'test1234',
        role: 'enseignant',
        nom: 'Adeya',
        prenom: 'Prof',
        email: 'adeya@example.com',
      },
      {
        login: 'wissal',
        password: 'test1234',
        role: 'scolarite',
        nom: 'Wissal',
        prenom: 'Admin',
        email: 'wissal@example.com',
      },
      {
        login: 'deya',
        password: 'test1234',
        role: 'enseignant',
        nom: 'Deya',
        prenom: 'Prof2',
        email: 'deya@example.com',
      },
    ];

    for (const user of users) {
      const hashed = await bcrypt.hash(user.password, 12);
      
      await client.query(
        `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email) 
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (login) DO UPDATE SET mot_de_passe = $2`,
        [user.login, hashed, user.role, user.nom, user.prenom, user.email]
      );
      
      console.log(`✅ Utilisateur créé: ${user.login} (${user.role})`);
    }

    console.log('✅ Tous les utilisateurs ont été créés');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seedUtilisateurs();
