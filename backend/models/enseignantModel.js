const pool = require("../middleware/connexion_db");

exports.findCoursByEnseignant = async (id) => {
  console.log(">>> REQUETE SQL lancé avec id =", id);

  const query = `
    SELECT 
      c.id_cours,
      c.id_groupe,
      c.nom_cours,
      TO_CHAR(c.date_cours, 'YYYY-MM-DD') AS date_cours,
      c.creneau AS heure,
      g.nom_groupe,
      c.id_salle AS salle
    FROM cours c
    LEFT JOIN groupe g ON c.id_groupe = g.id_groupe
    WHERE c.id_enseignant = $1
    ORDER BY c.date_cours;
  `;

  try {
    const result = await pool.query(query, [id]);
    console.log(">>> SQL RESULT =", result.rows);
    return result.rows;
  } catch (err) {
    console.error(">>> SQL ERROR =", err);
    throw err;
  }
};

// Retourne les cours d'un enseignant avec l'id_appel et le statut (LEFT JOIN)
exports.findCoursWithAppelByEnseignant = async (id) => {
  const query = `
    SELECT 
      c.id_cours,
      c.id_groupe,
      c.nom_cours,
      TO_CHAR(c.date_cours, 'YYYY-MM-DD') AS date_cours,
      c.creneau AS heure,
      g.nom_groupe,
      c.id_salle AS salle,
      a.id_appel,
      a.statut as appel_statut
    FROM cours c
    LEFT JOIN appel a ON a.id_cours = c.id_cours
    LEFT JOIN groupe g ON c.id_groupe = g.id_groupe
    WHERE c.id_enseignant = $1
    ORDER BY c.date_cours;
  `;

  try {
    const result = await (require('../middleware/connexion_db')).query(query, [id]);
    return result.rows;
  } catch (err) {
    console.error('>>> SQL ERROR findCoursWithAppelByEnseignant =', err);
    throw err;
  }
};

exports.findGroupesByEnseignant = async (id) => {
  const sql = `
    SELECT DISTINCT g.id_groupe, g.nom_groupe
    FROM cours c
    JOIN groupe g ON c.id_groupe = g.id_groupe
    WHERE c.id_enseignant = $1
    ORDER BY g.nom_groupe
  `;
  try {
    const result = await (require('../middleware/connexion_db')).query(sql, [id]);
    return result.rows;
  } catch (err) {
    console.error('Erreur findGroupesByEnseignant', err);
    throw err;
  }
};

exports.findEtudiantsByGroupe = async (idGroupe) => {
  const sql = `
    SELECT e.id_etudiant, e.nom, e.prenom, e.photo
    FROM etudiants e
    JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
    WHERE eg.id_groupe = $1
    ORDER BY e.nom, e.prenom
  `;
  try {
    const result = await (require('../middleware/connexion_db')).query(sql, [idGroupe]);
    return result.rows;
  } catch (err) {
    console.error('Erreur findEtudiantsByGroupe', err);
    throw err;
  }
};


