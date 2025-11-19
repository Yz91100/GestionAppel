// nécessite : npm install bcrypt crypto
const bcrypt = require('bcrypt');
const crypto = require('crypto');

// === REMPLACE ICI ===
const password = "admin";
const key = "8f7c3f8e4a2c4a7d9b3a6f1d2c5e7a9b1c3d5e7f9a2b4c6d8e0f1a2b3c4d5e6"; // remplace par ta clé
// ======================

(async () => {
  const hashed = await bcrypt.hash(password, 12);
  const hmac = crypto.createHmac('sha256', Buffer.from(key, 'utf8')).update(password).digest('hex');

  console.log("bcrypt hash:\n", hashed);
  console.log("\nHMAC-SHA256:\n", hmac);
  console.log("\nExemple SQL:");
  console.log(`INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom) VALUES ('admin', '${hashed}', 'enseignant', 'Dupont', 'Jean');`);
})();