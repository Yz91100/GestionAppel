const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const { Pool } = require('pg');

const backendEnvPath = path.resolve(__dirname, '..', '.env');
const rootEnvPath = path.resolve(__dirname, '..', '..', '.env');

let usedEnvPath = null;
if (fs.existsSync(backendEnvPath)) {
  usedEnvPath = backendEnvPath;
} else if (fs.existsSync(rootEnvPath)) {
  usedEnvPath = rootEnvPath;
}

if (!usedEnvPath) {
  console.error(`Fichier .env introuvable. Chemins testés: ${backendEnvPath} et ${rootEnvPath}`);
} else {
  dotenv.config({ path: usedEnvPath });
  if (process.env.NODE_ENV !== 'test') {
    console.log(`.env chargé depuis: ${usedEnvPath}`);
  }
}

const requiredEnv = ['DB_HOST', 'DB_PORT', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const missing = requiredEnv.filter((k) => !process.env[k] || process.env[k].trim() === '');
if (missing.length > 0) {
  // Aide au débogage: affiche ce qui manque (sans montrer le mot de passe)
  console.error('Variables d’environnement manquantes pour PostgreSQL:', missing.join(', '));
  throw new Error('Configuration PostgreSQL incomplète. Veuillez remplir le fichier .env dans 11/backend.');
}

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

pool.on('connect', () => {
  if (process.env.NODE_ENV !== 'test') {
    console.log('Connexion PostgreSQL établie avec succès.');
  }
});

pool.on('error', (error) => {
  console.error('Erreur de connexion PostgreSQL :', error);
});

const query = (text, params) => pool.query(text, params);
const getClient = () => pool.connect();

module.exports = {
  pool,
  query,
  getClient,
};

