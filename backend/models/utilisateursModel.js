const { query } = require('../middleware/connexion_db');

async function getAllUtilisateurs() {
  const { rows } = await query('SELECT * FROM utilisateurs;');
  return rows;
}

async function getUtilisateurByLogin(login) {
  const { rows } = await query('SELECT * FROM utilisateurs WHERE login = $1 LIMIT 1;', [login]);
  return rows[0] || null;
}

module.exports = {
  getAllUtilisateurs,
  getUtilisateurByLogin,
};


