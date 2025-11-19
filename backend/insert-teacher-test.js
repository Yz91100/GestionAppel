const { Client } = require('pg');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');

// Charger les variables d'environnement
dotenv.config({ path: path.resolve(__dirname, '.env') });

const client = new Client({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true'
});

async function insertWissa() {
  try {
    await client.connect();
    console.info('✅ Connecté à la base de données');

    // Générer le hash du mot de passe
    const hash = await bcrypt.hash('deya20', 10);
    console.info('✅ Hash généré');

    // Vérifier si wissa existe déjà
    const check = await client.query('SELECT * FROM utilisateurs WHERE login = $1', ['wissa']);
    if (check.rows.length > 0) {
      console.info('⚠️  L\'utilisateur wissa existe déjà');
      console.info('   ID:', check.rows[0].id_utilisateur);
      console.info('   Rôle:', check.rows[0].role);
      await client.end();
      return;
    }

    // Insérer l'utilisateur wissa
    const result = await client.query(
      'INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      ['wissa', hash, 'enseignant', 'Wissa', 'Test', 'wissa@test.com']
    );

    console.info('✅ Utilisateur wissa créé avec succès !');
    console.info('   ID:', result.rows[0].id_utilisateur);
    console.info('   Login:', result.rows[0].login);
    console.info('   Rôle:', result.rows[0].role);
    console.info('   Email:', result.rows[0].email);

    await client.end();
  } catch (error) {
    console.error('❌ Erreur:', error.message);
    process.exit(1);
  }
}

insertWissa();
