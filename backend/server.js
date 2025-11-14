const express = require("express");

const app = express();

app.use(express.json());

// Route de test
app.get("/", (req, res) => {
  res.send("API en ligne ✔️");
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});
