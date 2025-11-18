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
c.nom_cours,
c.date_cours,
c.creneau,
json_agg(
json_build_object(
'id_etudiant', e.id_etudiant,
'nom', e.nom,
'prenom', e.prenom,
'photo', e.photo,
'presence', ea.presence
) ORDER BY e.nom, e.prenom
) as etudiants
FROM appel a
JOIN cours c ON a.id_cours = c.id_cours
LEFT JOIN e_appel ea ON a.id_appel = ea.id_appel
LEFT JOIN etudiants e ON ea.id_etudiant = e.id_etudiant
WHERE a.id_appel = $1
GROUP BY a.id_appel, c.id_cours, c.nom_cours, c.date_cours, c.creneau
`;
const { rows } = await query(sql, [idAppel]);
return rows[0];
}

// ===================================================================
// Met à jour toutes les présences
// ===================================================================
async function updateAppel(idAppel, presences) {
const client = await getClient();

try {
await client.query("BEGIN");

await client.query("DELETE FROM e_appel WHERE id_appel = $1", [idAppel]);

for (const p of presences) {
await client.query(
`INSERT INTO e_appel (id_appel, id_etudiant, presence)
VALUES ($1, $2, $3)`,
[idAppel, p.id_etudiant, p.presence]
);
}

await client.query(
`UPDATE appel SET date_appel = NOW() WHERE id_appel = $1`,
[idAppel]
);

await client.query("COMMIT");
return true;

} catch (error) {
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

// ===================================================================
// EXPORT
// ===================================================================
module.exports = {
getAppelSimple,
getAppelDetails,
updateAppel,
setStatut,
getAppelWithCours,
getIdAppelByCours
};
