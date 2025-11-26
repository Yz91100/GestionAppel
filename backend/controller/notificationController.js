const { query } = require("../middleware/connexion_db");
const { sendNotificationEmail } = require("../utils/emailService");

async function verifierCoursProchesExpiration() {
  try {
    const { rows: cours } = await query(`
  SELECT 
    c.id_cours,
    c.date_cours,
    c.heure_debut,
    c.heure_fin,
    u.email,
    m.nom_cours
  FROM cours c
  JOIN utilisateurs u ON c.id_enseignant = u.id_utilisateur
  JOIN matiere m ON c.id_matiere = m.id_matiere
  WHERE 
    c.date_cours = CURRENT_DATE
    AND (c.heure_fin::time - INTERVAL '20 minutes') 
          <= (NOW()::time)
    AND (c.heure_fin::time) > (NOW()::time)
    AND c.notification_envoyee = false
`);

    for (const row of cours) {
      await sendNotificationEmail(
        row.email,
        row.nom_cours,
        row.heure_fin
      );

      //  Marquer le cours comme notifié
      await query(
        `UPDATE cours SET notification_envoyee = true WHERE id_cours = $1`,
        [row.id_cours]
      );
    }

    if (cours.length > 0) {
      console.log(" Notifications envoyées :", cours.length);
    }

  } catch (err) {
    console.error(" Erreur notification cours:", err.message);
  }
}
module.exports = { verifierCoursProchesExpiration };