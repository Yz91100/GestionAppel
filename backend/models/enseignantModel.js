/*const pool = require("../middleware/connexion_db");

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

*/


const pool = require("../middleware/connexion_db");

// 🔹 Cours simples pour TeacherHome
exports.findCoursByEnseignant = async (id) => {
  const query = `
    SELECT 
      c.id_cours,
      m.nom_cours,
      g.nom_groupe,
      TO_CHAR(c.date_cours, 'YYYY-MM-DD') AS date_cours,
      c.heure_debut,
      c.heure_fin,
      c.id_salle
    FROM cours c
    JOIN matiere m ON c.id_matiere = m.id_matiere
    JOIN groupe g ON c.id_groupe = g.id_groupe
    WHERE c.id_enseignant = $1
    ORDER BY c.date_cours, c.heure_debut;
  `;

  const result = await pool.query(query, [id]);
  return result.rows;
};

// 🔹 Cours + statut d’appel
exports.findCoursWithAppelByEnseignant = async (id) => {
  const query = `
    SELECT 
      c.id_cours,
      m.nom_cours,
      g.nom_groupe,
      TO_CHAR(c.date_cours, 'YYYY-MM-DD') AS date_cours,
      c.heure_debut,
      c.heure_fin,
      c.id_salle,
      a.id_appel,
      a.statut AS appel_statut
    FROM cours c
    JOIN matiere m ON c.id_matiere = m.id_matiere
    JOIN groupe g ON c.id_groupe = g.id_groupe
    LEFT JOIN appel a ON a.id_cours = c.id_cours
    WHERE c.id_enseignant = $1
    ORDER BY c.date_cours, c.heure_debut;
  `;

  const result = await pool.query(query, [id]);
  return result.rows;
};

exports.findGroupesByEnseignant = async (id) => {
  const query = `
    SELECT DISTINCT g.id_groupe, g.nom_groupe
    FROM cours c
    JOIN groupe g ON c.id_groupe = g.id_groupe
    WHERE c.id_enseignant = $1
    ORDER BY g.nom_groupe;
  `;
  const result = await pool.query(query, [id]);
  return result.rows;
};

exports.findEtudiantsByGroupe = async (idGroupe) => {
  const query = `
    SELECT e.id_etudiant, e.nom, e.prenom, e.photo
    FROM etudiants e
    JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
    WHERE eg.id_groupe = $1
    ORDER BY e.nom, e.prenom;
  `;
  const result = await pool.query(query, [idGroupe]);
  return result.rows;
};

exports.findHistoriqueAppels = async (id) => {
  const query = `
    SELECT 
      a.id_appel,
      a.id_cours,
      a.date_appel,
      a.statut,
      m.nom_cours,
      g.nom_groupe,
      TO_CHAR(c.date_cours, 'YYYY-MM-DD') AS date_cours,
      c.heure_debut,
      c.heure_fin,
      c.id_salle,
      COUNT(CASE WHEN ea.presence = 'present' THEN 1 END) as nb_presents,
      COUNT(CASE WHEN ea.presence = 'absent' THEN 1 END) as nb_absents,
      COUNT(CASE WHEN ea.presence = 'retard' THEN 1 END) as nb_retards,
      json_agg(
        json_build_object(
          'id_etudiant', e.id_etudiant,
          'nom', e.nom,
          'prenom', e.prenom,
          'photo', e.photo,
          'presence', ea.presence,
          'minutes_retard', ea.minutes_retard
        ) ORDER BY e.nom, e.prenom
      ) as etudiants
    FROM appel a
    JOIN cours c ON a.id_cours = c.id_cours
    JOIN matiere m ON c.id_matiere = m.id_matiere
    JOIN groupe g ON c.id_groupe = g.id_groupe
    LEFT JOIN eappel ea ON a.id_appel = ea.id_appel
    LEFT JOIN etudiants e ON ea.id_etudiant = e.id_etudiant
    WHERE c.id_enseignant = $1 AND a.statut = 'valide'
    GROUP BY a.id_appel, a.id_cours, a.date_appel, a.statut, 
             m.nom_cours, g.nom_groupe, c.date_cours, 
             c.heure_debut, c.heure_fin, c.id_salle
    ORDER BY c.date_cours DESC, c.heure_debut DESC;
  `;

  const result = await pool.query(query, [id]);
  return result.rows;
};