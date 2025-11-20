const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const adminPool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'postgres',
});

async function setupDatabase() {
  let client = await adminPool.connect();
  
  try {
    // Terminer les connexions existantes
    await client.query(`
      SELECT pg_terminate_backend(pg_stat_activity.pid)
      FROM pg_stat_activity
      WHERE pg_stat_activity.datname = 'projet_tse'
      AND pid <> pg_backend_pid()
    `);

    // Supprimer et recréer la BD
    await client.query('DROP DATABASE IF EXISTS projet_tse');
    await client.query('CREATE DATABASE projet_tse');
    console.log('✅ Base de données créée: projet_tse');
  } catch (e) {
    console.error('❌ Erreur lors de la création:', e.message);
    process.exit(1);
  } finally {
    client.release();
  }

  // Connexion à la nouvelle BD
  const appPool = new Pool({
    user: 'postgres',
    password: 'azerty',
    host: 'localhost',
    port: 5432,
    database: 'projet_tse',
  });

  client = await appPool.connect();

  try {
    // Lire et exécuter le schéma
    const schemaPath = path.join(__dirname, '..', 'documentation', 'db_schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Exécuter le schéma complet
    await client.query(schema);
    console.log('✅ Schéma appliqué');
  } catch (e) {
    console.error('❌ Erreur schéma:', e.message);
    process.exit(1);
  } finally {
    client.release();
    await appPool.end();
    await adminPool.end();
  }
}

setupDatabase();
