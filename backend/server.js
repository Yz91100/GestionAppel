const express = require('express');
const app = express();
const PORT = 5000;

// Middleware pour lire le JSON envoyé par le frontend
app.use(express.json());

// Exemple de route GET
app.get('/', (req, res) => {
  res.send('Bienvenue sur mon API Express 🚀');
});

app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
