const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

// Charger .env
const backendEnvPath = path.resolve(__dirname, '.env');
if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
  console.log('✅ .env chargé');
} else {
  console.error('❌ .env non trouvé');
  process.exit(1);
}

// Vérifier les variables
console.log('\n🔍 Variables d\'environnement:');
console.log('- PORT:', process.env.PORT);
console.log('- DB_HOST:', process.env.DB_HOST);
console.log('- EMAIL_FROM:', process.env.EMAIL_FROM);
console.log('- EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '✅ défini' : '❌ manquant');

// Tester la connexion DB
const { Pool } = require('pg');
const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

pool.query('SELECT 1', (err) => {
  if (err) {
    console.error('❌ Erreur DB:', err.message);
  } else {
    console.log('✅ BD connectée');
  }
  pool.end();
  
  // Tester Nodemailer
  console.log('\n🔍 Test Nodemailer:');
  const nodemailer = require('nodemailer');
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_FROM,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
    console.log('✅ Nodemailer configuré');
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur Nodemailer:', err.message);
    process.exit(1);
  }
});
