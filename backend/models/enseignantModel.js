const pool = require("../middleware/connexion_db");

exports.findCoursByEnseignant = async (id) => {
  console.log(">>> REQUETE SQL lancé avec id =", id);

  const query = `
    SELECT 
      c.id_cours,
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


