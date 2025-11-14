const { query } = require('../middleware/connexion_db');

async function getAllUtilisateurs() {
  const { rows } = await query('SELECT * FROM utilisateurs ORDER BY id_utilisateur ASC;');
  return rows;
}

async function getUtilisateurByLogin(login) {
  const { rows } = await query('SELECT * FROM utilisateurs WHERE login = $1 LIMIT 1;', [login]);
  return rows[0] || null;
}

async function createUtilisateur({ login, mot_de_passe, role, nom, prenom }) {
  const { rows } = await query(
    `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *;`,
    [login, mot_de_passe, role, nom, prenom],
  );
  return rows[0] || null;
}

async function deleteUtilisateur(id) {
  return query('DELETE FROM utilisateurs WHERE id_utilisateur = $1;', [id]);
}


async function getUtilisateurById(id) {
  const result = await pool.query(
    'SELECT * FROM utilisateurs WHERE id_utilisateur = $1',
    [id]
  );
  return result.rows[0];
}

async function updateMotDePasse(id, nouveauHash) {
  const result = await pool.query(
    'UPDATE utilisateurs SET mot_de_passe = $1 WHERE id_utilisateur = $2',
    [nouveauHash, id]
  );
  return result.rowCount; // 1 si OK
}





module.exports = {
  getAllUtilisateurs,
  getUtilisateurByLogin,
  createUtilisateur,
  deleteUtilisateur,
  getUtilisateurById,
  updateMotDePasse
};
