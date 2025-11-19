const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
});

async function setupDatabase() {
  let client = await pool.connect();
  
  try {
    // Créer la BD si elle n'existe pas
    await client.query('CREATE DATABASE projet_tse');
    console.log('✅ Base de données créée: projet_tse');
  } catch (e) {
    if (e.code === '42P04') {
      console.log('✅ Base de données existe déjà');
    } else {
      console.error('❌ Erreur:', e.message);
      process.exit(1);
    }
  } finally {
    client.release();
  }

  // Maintenant connecte-toi à la nouvelle BD
  const pool2 = new Pool({
    user: 'postgres',
    password: 'azerty',
    host: 'localhost',
    port: 5432,
    database: 'projet_tse',
  });

  client = await pool2.connect();

  try {
    // Lire et exécuter le schéma
    const schemaPath = path.join(__dirname, '..', 'documentation', 'db_schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Diviser en requêtes individuelles et exécuter
    const statements = schema.split(';').filter(s => s.trim().length > 0);
    
    for (const stmt of statements) {
      try {
        await client.query(stmt);
      } catch (e) {
        // Certaines requêtes peuvent échouer (DROP IF EXISTS), c'est ok
        if (!e.message.includes('already exists') && !e.message.includes('does not exist')) {
          throw e;
        }
      }
    }
    
    console.log('✅ Schéma appliqué avec succès');
  } catch (e) {
    console.error('❌ Erreur lors de l\'application du schéma:', e.message);
    process.exit(1);
  } finally {
    client.release();
    await pool2.end();
    await pool.end();
  }
}

setupDatabase();
