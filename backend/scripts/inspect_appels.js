const db = require('../middleware/connexion_db');

async function run() {
  try {
    console.log('\n-- appel (dernieres lignes) --');
    const appels = await db.query('SELECT id_appel, id_cours, statut, date_appel FROM appel ORDER BY id_appel DESC LIMIT 50');
    console.log(JSON.stringify(appels.rows, null, 2));

    console.log('\n-- appel + cours (dernieres lignes) --');
    const appelsCours = await db.query(`SELECT a.id_appel, a.id_cours, a.statut, a.date_appel, c.id_enseignant, c.id_groupe FROM appel a JOIN cours c ON a.id_cours = c.id_cours ORDER BY a.id_appel DESC LIMIT 50`);
    console.log(JSON.stringify(appelsCours.rows, null, 2));

    console.log('\n-- e_appel (présences, dernières entrées) --');
    const eapp = await db.query('SELECT id_appel, id_etudiant, presence FROM e_appel ORDER BY id_appel DESC, id_etudiant LIMIT 200');
    console.log(JSON.stringify(eapp.rows, null, 2));

    console.log('\n-- cours (dernieres lignes) --');
    const cours = await db.query('SELECT id_cours, id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin FROM cours ORDER BY id_cours DESC LIMIT 100');
    console.log(JSON.stringify(cours.rows, null, 2));

    console.log('\n-- etudiants + e_groupe (quelques lignes) --');
    const etuds = await db.query('SELECT e.id_etudiant, e.nom, e.prenom, eg.id_groupe FROM etudiants e LEFT JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant ORDER BY e.nom, e.prenom LIMIT 200');
    console.log(JSON.stringify(etuds.rows, null, 2));

    console.log('\n-- FIN --');
  } catch (err) {
    console.error('Erreur lors de l\'inspection :', err.message || err);
    console.error(err.stack);
  } finally {
    // pool might be exported; ensure process ends
    process.exit(0);
  }
}

run();
