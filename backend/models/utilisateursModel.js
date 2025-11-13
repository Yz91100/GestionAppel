const { query } = require('../middleware/connexion_db');

async function getAllUtilisateurs() {
  const { rows } = await query('SELECT * FROM utilisateurs;');
  return rows;
}

module.exports = {
  getAllUtilisateurs,
};


