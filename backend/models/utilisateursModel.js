const { query } = require('../middleware/connexion_db');

async function getAllUtilisateurs() {
  const { rows } = await query('SELECT * FROM utilisateurs;');
  return rows;
}

async function getUtilisateurByLogin(login) {
  const { rows } = await query('SELECT * FROM utilisateurs WHERE login = $1 LIMIT 1;', [login]);
  return rows[0] || null;
}

// Nouvelle fonction pour récupérer par email
async function getUtilisateurByEmail(email) {
  const { rows } = await query('SELECT * FROM utilisateurs WHERE email = $1 LIMIT 1;', [email]);
  return rows[0] || null;
}

// Mettre à jour le token de réinitialisation
async function updateResetToken(email, resetToken, resetTokenExpiry) {
  await query(
    'UPDATE utilisateurs SET reset_token = $1, reset_token_expiry = $2 WHERE email = $3;',
    [resetToken, resetTokenExpiry, email]
  );
}

// Mettre à jour le mot de passe et vérifier le token
async function updatePassword(resetToken, newPassword) {
  const { rows } = await query(
    'UPDATE utilisateurs SET mot_de_passe = $1, reset_token = NULL, reset_token_expiry = NULL WHERE reset_token = $2 AND reset_token_expiry > NOW() RETURNING *;',
    [newPassword, resetToken]
  );
  return rows.length > 0; // Retourne true si une ligne a été mise à jour
}

// Changer le mot de passe d'un utilisateur authentifié
async function changePassword(userId, newPassword) {
  const { rows } = await query(
    'UPDATE utilisateurs SET mot_de_passe = $1 WHERE id_utilisateur = $2 RETURNING *;',
    [newPassword, userId]
  );
  return rows.length > 0; // Retourne true si une ligne a été mise à jour
}

module.exports = {
  getAllUtilisateurs,
  getUtilisateurByLogin,
  getUtilisateurByEmail,
  updateResetToken,
  updatePassword,
  changePassword,
};

