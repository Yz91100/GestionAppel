const { query, getClient, pool } = require("../middleware/connexion_db");
async function getAppelSimple(idAppel) {
  const sql = `
    SELECT id_appel, id_cours, statut
    FROM appel
    WHERE id_appel = $1
  `;
  const { rows } = await query(sql, [idAppel]);
  return rows[0];
}
async function getAppelDetails(idAppel) {
  const sql = `
    SELECT
      a.id_appel,
      a.id_cours,
      a.date_appel,
      a.statut,
      m.nom_cours,
      c.date_cours,
      TO_CHAR(c.heure_debut, 'HH24:MI') AS heure_debut,
      TO_CHAR(c.heure_fin, 'HH24:MI') AS heure_fin,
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
    GROUP BY a.id_appel, c.id_cours, m.nom_cours, c.date_cours, c.heure_debut, c.heure_fin
  `;
  const { rows } = await query(sql, [idAppel]);
  return rows[0];
}
async function updateAppel(idAppel, presences) {
  const client = await getClient();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM eappel WHERE id_appel = $1", [idAppel]);
    const mapPresence = (value) => {
      if (value === 'P') return 'present';
      if (value === 'A') return 'absent';
      if (value === 'R') return 'retard';
      if (value === 'present' || value === 'absent' || value === 'retard') return value;
      return String(value);
    };
    for (const p of presences) {
      const presenceValue = mapPresence(p.presence);
      const minutesRetard = presenceValue === 'retard' ? (p.minutes_retard || null) : null;
      await client.query(
        `INSERT INTO eappel (id_appel, id_etudiant, presence, minutes_retard)
         VALUES ($1, $2, $3, $4)`,
        [idAppel, p.id_etudiant, presenceValue, minutesRetard]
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
async function setStatut(idAppel, newStatut) {
  const sql = `
    UPDATE appel
    SET statut = $1
    WHERE id_appel = $2
  `;
  await query(sql, [newStatut, idAppel]);
  return true;
}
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
async function getOrCreateIdAppelByCours(idCours) {
  const existing = await getIdAppelByCours(idCours);
  if (existing) return existing;
  const insertSql = `INSERT INTO appel (id_cours, date_appel, statut) VALUES ($1, NOW(), 'en_cours') RETURNING id_appel`;
  const { rows } = await pool.query(insertSql, [idCours]);
  return rows[0].id_appel;
}
async function checkAppelsExpires() {
  try {
    const res = await query(`
      UPDATE appel
      SET statut = 'expire'
      WHERE statut = 'en_cours'
      AND id_cours IN (
        SELECT id_cours
        FROM cours
        WHERE (date_cours::date + heure_fin::time)
              < (NOW() - INTERVAL '30 minutes')
      )
      RETURNING id_appel;
    `);
    if (res.rows.length > 0) {
      console.log("Appels expirés :", res.rows.map(r => r.id_appel));
    } else {
      console.log("Aucun appel expiré");
    }
  } catch (err) {
    console.error("Erreur expiration appels :", err.message);
  }
}
module.exports = {
  getAppelSimple,
  getAppelDetails,
  updateAppel,
  setStatut,
  getAppelWithCours,
  getIdAppelByCours,
  checkAppelsExpires,
  getOrCreateIdAppelByCours
};

