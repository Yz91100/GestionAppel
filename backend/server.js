const express = require('express');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

console.log('STARTING SERVER INITIALIZATION...');

const utilisateursRoutes = require('./view/utilisateursRoutes');
const authRoutes = require('./view/authRoutes');
const scolariteRoutes = require('./view/scolariteRoutes');
const etudiantsRoutes = require('./view/etudiantsRoutes');
const appelRoutes = require('./view/appelRoutes');
const enseignantRoutes = require('./view/enseignantRoutes');

console.log('🟢 loaded all route files');

const backendEnvPath = path.resolve(__dirname, '.env');
const rootEnvPath = path.resolve(__dirname, '..', '.env');
let usedEnvPath = null;

if (fs.existsSync(backendEnvPath)) {
  usedEnvPath = backendEnvPath;
} else if (fs.existsSync(rootEnvPath)) {
  usedEnvPath = rootEnvPath;
}
if (usedEnvPath) {
  dotenv.config({ path: usedEnvPath });
} else {
  console.error(`Fichier .env introuvable.`);
}

const app = express();
const PORT = process.env.PORT || 3000;

// CORS
app.use((req, res, next) => {
  const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'];
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Logging
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  next();
});

// JSON parser
app.use(express.json());

// Serve uploaded files (student photos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve uploaded files (student photos)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Test route
app.get('/', (req, res) => {
  res.send('Bienvenue sur mon API Express 🚀');
});

// =====================
// MOUNT ROUTES
// =====================
app.use('/api', utilisateursRoutes);
app.use('/api', authRoutes);
app.use('/api', scolariteRoutes);
app.use('/api/appel', appelRoutes);
app.use('/api/etudiants', etudiantsRoutes);
app.use('/api/enseignants', enseignantRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(PORT, () => {
  console.info(`Serveur démarré sur http://localhost:${PORT}`);
});




const { query } = require('./middleware/connexion_db');

async function autoValiderAppels() {
  try {
    await query(`
      UPDATE appel
      SET statut = 'valide'
      WHERE statut = 'en_cours'
      AND id_cours IN (
        SELECT id_cours
        FROM cours
        WHERE date_cours < NOW()::date
      )
    `);
    console.log("✔ Appels expirés automatiquement validés");
  } catch (err) {
    console.error("❌ Erreur auto-validation appels:", err.message);
  }
}

autoValiderAppels();