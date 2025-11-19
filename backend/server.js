const express = require('express');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('../documentation/swagger');

console.log('STARTING SERVER INITIALIZATION...');

const utilisateursRoutes = require('./view/utilisateursRoutes');
console.log('🟢 loaded utilisateursRoutes');

const authRoutes = require('./view/authRoutes');
console.log('✅ loaded authRoutes');
const scolariteRoutes = require('./view/scolariteRoutes');
console.log('✅ loaded scolariteRoutes');
const etudiantsRoutes = require('./view/etudiantsRoutes');
console.log('✅ loaded etudiantsRoutes');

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
  console.error(`Fichier .env introuvable. Chemins testés: ${backendEnvPath} et ${rootEnvPath}`);
}

const app = express();
const PORT = process.env.PORT || 5000;

// CORS pour permettre les requêtes depuis le frontend
app.use((req, res, next) => {
  const allowedOrigins = ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175'];
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  
  // Gérer les préflight requests
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  
  next();
});

// Middleware pour logger toutes les requêtes
app.use((req, res, next) => {
  console.log(`📨 ${req.method} ${req.path}`);
  next();
});

// Middleware pour lire le JSON envoyé par le frontend
app.use(express.json());

// Documentation Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'API Gestion de Présence - Documentation'
}));

// Exemple de route GET
app.get('/', (req, res) => {
  res.send('Bienvenue sur mon API Express 🚀<br><br><a href="/api-docs">📚 Accéder à la documentation Swagger</a>');
});

app.use('/api', utilisateursRoutes);
console.log('✅ Routes utilisateurs montées sur /api');
app.use('/api', authRoutes);
console.log('✅ Routes auth montées sur /api');
app.use('/api', scolariteRoutes);
console.log('✅ Routes scolarite montées sur /api');
app.use('/api/etudiants', etudiantsRoutes);
console.log('✅ Routes etudiants montées sur /api/etudiants');


// Gestion d'erreurs simple
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(PORT, () => {
  console.info(`Serveur démarré sur http://localhost:${PORT}`);
});