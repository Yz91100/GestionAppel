try {
  console.log('1. Chargement des modules...');
  const path = require('path');
  const fs = require('fs');
  const dotenv = require('dotenv');
  console.log('✅ Modules basiques chargés');
  
  console.log('2. Configuration .env...');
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
    console.log('✅ .env chargé depuis:', usedEnvPath);
  }
  
  console.log('3. Chargement express...');
  const express = require('express');
  const app = express();
  console.log('✅ Express chargé');
  
  console.log('4. Chargement des routes...');
  const utilisateursRoutes = require('./view/utilisateursRoutes');
  console.log('✅ utilisateursRoutes chargée');
  
  const authRoutes = require('./view/authRoutes');
  console.log('✅ authRoutes chargée');
  
  console.log('5. Configuration Express...');
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    next();
  });
  app.use(express.json());
  
  console.log('6. Routes de base...');
  app.get('/', (req, res) => {
    res.send('Bienvenue sur mon API Express 🚀');
  });
  
  console.log('7. Enregistrement des routes...');
  app.use(utilisateursRoutes);
  app.use(authRoutes);
  console.log('✅ Routes enregistrées');
  
  console.log('8. Middleware erreur...');
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  });
  
  const PORT = process.env.PORT || 5000;
  console.log('9. Démarrage du serveur sur port', PORT);
  app.listen(PORT, () => {
    console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
  });
  
} catch (error) {
  console.error('❌ ERREUR CRITIQUE:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
}
