const { query } = require('../middleware/connexion_db');

async function getAllUtilisateurs() {
  const { rows } = await query('SELECT * FROM utilisateurs ORDER BY id_utilisateur ASC;');
  return rows;
}

async function getUtilisateurByLogin(login) {
  const { rows } = await query('SELECT * FROM utilisateurs WHERE login = $1 LIMIT 1;', [login]);
  return rows[0] || null;
}

// Récupérer par email (pour réinitialisation)
async function getUtilisateurByEmail(email) {
  const { rows } = await query('SELECT * FROM utilisateurs WHERE email = $1 LIMIT 1;', [email]);
  return rows[0] || null;
}

// Créer un nouvel utilisateur
async function createUtilisateur({ login, mot_de_passe, role, nom, prenom, email }) {
  const { rows } = await query(
    `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *;`,
    [login, mot_de_passe, role, nom, prenom, email],
  );
  return rows[0] || null;
}

// Supprimer un utilisateur
async function deleteUtilisateur(id) {
  return query('DELETE FROM utilisateurs WHERE id_utilisateur = $1;', [id]);
}

// Récupérer par ID
async function getUtilisateurById(id) {
  const result = await query(
    'SELECT * FROM utilisateurs WHERE id_utilisateur = $1',
    [id]
  );
  return result.rows[0];
}

// Mettre à jour le mot de passe (ancien style)
async function updateMotDePasse(id, nouveauHash) {
  const result = await query(
    'UPDATE utilisateurs SET mot_de_passe = $1 WHERE id_utilisateur = $2',
    [nouveauHash, id]
  );
  return result.rowCount;
}

// Mettre à jour le token de réinitialisation
async function updateResetToken(email, resetToken, resetTokenExpiry) {
  await query(
    'UPDATE utilisateurs SET reset_token = $1, reset_token_expiry = $2 WHERE email = $3;',
    [resetToken, resetTokenExpiry, email]
  );
}

// Mettre à jour le mot de passe avec token de réinitialisation
async function updatePassword(resetToken, newPassword) {
  const { rows } = await query(
    'UPDATE utilisateurs SET mot_de_passe = $1, reset_token = NULL, reset_token_expiry = NULL WHERE reset_token = $2 AND reset_token_expiry > NOW() RETURNING *;',
    [newPassword, resetToken]
  );
  return rows.length > 0;
}

// Changer le mot de passe d'un utilisateur authentifié
async function changePassword(userId, newPassword) {
  const { rows } = await query(
    'UPDATE utilisateurs SET mot_de_passe = $1 WHERE id_utilisateur = $2 RETURNING *;',
    [newPassword, userId]
  );
  return rows.length > 0;
}

module.exports = {
  getAllUtilisateurs,
  getUtilisateurByLogin,
  getUtilisateurByEmail,
  createUtilisateur,
  deleteUtilisateur,
  getUtilisateurById,
  updateMotDePasse,
  updateResetToken,
  updatePassword,
  changePassword,
};
