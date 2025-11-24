const { query, getClient, pool } = require("../middleware/connexion_db");

// ===================================================================
// Récupère uniquement les infos de base d'un appel (statut, id_cours)
// ===================================================================
async function getAppelSimple(idAppel) {
const sql = `
SELECT id_appel, id_cours, statut
FROM appel
WHERE id_appel = $1
`;
const { rows } = await query(sql, [idAppel]);
return rows[0];
}

// ===================================================================
// Récupère un appel COMPLET avec la liste des étudiants + présences
// ===================================================================
async function getAppelDetails(idAppel) {
const sql = `
SELECT
  a.id_appel,
  a.id_cours,
  a.date_appel,
  a.statut,
  m.nom_cours,
  g.nom_groupe,
  c.date_cours,
  TO_CHAR(c.heure_debut, 'HH24:MI') AS heure_debut,
  TO_CHAR(c.heure_fin, 'HH24:MI') AS heure_fin,
  c.id_salle,
  json_agg(
    json_build_object(
      'id_etudiant', et.id_etudiant,
      'nom', et.nom,
      'prenom', et.prenom,
      'photo', et.photo,
      'presence', ea.presence,
      'minutes_retard', ea.minutes_retard
    ) ORDER BY et.nom, et.prenom
  ) as etudiants,
  COUNT(CASE WHEN ea.presence = 'present' THEN 1 END) AS nb_presents,
  COUNT(CASE WHEN ea.presence = 'absent' THEN 1 END) AS nb_absents,
  COUNT(CASE WHEN ea.presence = 'retard' THEN 1 END) AS nb_retards
FROM appel a
JOIN cours c ON a.id_cours = c.id_cours
LEFT JOIN matiere m ON c.id_matiere = m.id_matiere
JOIN groupe g ON c.id_groupe = g.id_groupe
JOIN e_groupe eg ON g.id_groupe = eg.id_groupe
JOIN etudiants et ON eg.id_etudiant = et.id_etudiant
LEFT JOIN eappel ea ON a.id_appel = ea.id_appel AND et.id_etudiant = ea.id_etudiant
WHERE a.id_appel = $1
GROUP BY a.id_appel, a.id_cours, a.date_appel, a.statut,
         m.nom_cours, g.nom_groupe, c.date_cours, c.heure_debut, c.heure_fin, c.id_salle;
`;
const result = await pool.query(sql, [idAppel]);
return result.rows[0] || null;
}

// ===================================================================
// Met à jour toutes les présences
// ===================================================================
async function updateAppel(idAppel, presences) {
const client = await getClient();

try {
await client.query("BEGIN");

await client.query("DELETE FROM eappel WHERE id_appel = $1", [idAppel]);

// Map frontend presence codes to DB values
const mapPresence = (value) => {
  if (value === 'P') return 'present';
  if (value === 'A') return 'absent';
  if (value === 'R') return 'retard';
  if (value === 'present' || value === 'absent' || value === 'retard') return value;
  // fallback: coerce to string
  return String(value);
};

for (const p of presences) {
  const presenceValue = mapPresence(p.presence);
  await client.query(
    `INSERT INTO eappel (id_appel, id_etudiant, presence, minutes_retard)
     VALUES ($1, $2, $3, $4)`,
    [idAppel, p.id_etudiant, presenceValue, p.minutes_retard || null]
  );
}

await client.query("COMMIT");
console.log(`✅ Appel ${idAppel} mis à jour avec ${presences.length} étudiants`);

} catch (error) {
console.error("❌ Erreur updateAppel:", error.message);
await client.query("ROLLBACK");
throw error;
} finally {
client.release();
}
}


// ===================================================================
// Change statut d'un appel
// ===================================================================
async function setStatut(idAppel, newStatut) {
const sql = `
UPDATE appel
SET statut = $1
WHERE id_appel = $2
`;
await query(sql, [newStatut, idAppel]);
return true;
}

// ===================================================================
// Vérifier propriétaire de l'appel
// ===================================================================
async function getAppelWithCours(idAppel) {
const sql = `
SELECT a.id_appel, a.id_cours, a.statut, c.id_enseignant
FROM appel a
JOIN cours c ON a.id_cours = c.id_cours
WHERE a.id_appel = $1
`;
const { rows } = await query(sql, [idAppel]);
return rows[0] || null;
}

// ===================================================================
// Récupérer id_appel à partir d'un id_cours
// ===================================================================
async function getIdAppelByCours(idCours) {
const sql = `
SELECT id_appel
FROM appel
WHERE id_cours = $1
LIMIT 1
`;
const { rows } = await pool.query(sql, [idCours]);
return rows.length ? rows[0].id_appel : null;
}

// Retourne l'id_appel existant pour un cours, ou crée un nouvel appel si aucun n'existe
async function getOrCreateIdAppelByCours(idCours) {
  // Vérifier si un appel existe
  const existing = await getIdAppelByCours(idCours);
  if (existing) return existing;

  // Créer un nouvel appel avec statut 'en_cours' (valeurs autorisées dans la BDD)
  const insertSql = `INSERT INTO appel (id_cours, date_appel, statut) VALUES ($1, NOW(), 'en_cours') RETURNING id_appel`;
  const { rows } = await pool.query(insertSql, [idCours]);
  return rows[0].id_appel;
}

// ===================================================================
// EXPORT
// ===================================================================
module.exports = {
	getAppelSimple,
	getAppelDetails,
	updateAppel,
	setStatut,
	getAppelWithCours,
	getIdAppelByCours,
	getOrCreateIdAppelByCours
};
