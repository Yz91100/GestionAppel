const express = require('express');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const utilisateursRoutes = require('./view/utilisateursRoutes');
const authRoutes = require('./view/authRoutes');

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
  console.log(`.env chargé depuis: ${usedEnvPath}`);
} else {
  console.error(`Fichier .env introuvable. Chemins testés: ${backendEnvPath} et ${rootEnvPath}`);
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware pour lire le JSON envoyé par le frontend
app.use(express.json());

// Exemple de route GET
app.get('/', (req, res) => {
  res.send('Bienvenue sur mon API Express 🚀');
});

// Routes MVC
app.use(utilisateursRoutes);
app.use(authRoutes);

// Gestion d'erreurs simple
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
