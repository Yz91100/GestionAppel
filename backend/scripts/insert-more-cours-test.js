const db = require('../middleware/connexion_db');

async function seedMore() {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // 1) Trouver l'enseignant test1234
    const u = await client.query("SELECT id_utilisateur FROM utilisateurs WHERE login = $1", ['test1234']);
    if (u.rows.length === 0) throw new Error('Utilisateur enseignant test1234 introuvable. Lance insert-all-cours-test.js d\'abord.');
    const idEnseignant = u.rows[0].id_utilisateur;

    // 2) Trouver un groupe (G1) ou en créer un
    let gidRes = await client.query("SELECT id_groupe FROM groupe WHERE nom_groupe = $1", ['G1']);
    let idG1;
    if (gidRes.rows.length === 0) {
      const r = await client.query("INSERT INTO groupe (nom_groupe, type_groupe, promotion) VALUES ($1,$2,$3) RETURNING id_groupe", ['G1','td','2025']);
      idG1 = r.rows[0].id_groupe;
    } else {
      idG1 = gidRes.rows[0].id_groupe;
    }

    // 3) Récupérer les étudiants du groupe
    const etRes = await client.query("SELECT e.id_etudiant FROM etudiants e JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant WHERE eg.id_groupe = $1 ORDER BY e.nom, e.prenom", [idG1]);
    const etudiants = etRes.rows.map(r => r.id_etudiant);
    if (etudiants.length === 0) {
      console.log('Aucun étudiant lié au groupe G1. Le script insert-all-cours-test.js doit créer des étudiants et les lier.');
    }

    // 4) Insérer 3 nouveaux cours (dates proches)
    const now = new Date();
    const pad = (n) => String(n).padStart(2,'0');
    const makeDate = (d) => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;

    const coursesToCreate = [
      { matiere: 'Informatique', date: makeDate(new Date(now.getFullYear(), now.getMonth(), now.getDate())), heure_debut: '08:00', heure_fin: '10:00', id_groupe: idG1 },
      { matiere: 'Mathématiques', date: makeDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()+1)), heure_debut: '10:00', heure_fin: '12:00', id_groupe: idG1 },
      { matiere: 'Physique', date: makeDate(new Date(now.getFullYear(), now.getMonth(), now.getDate()+2)), heure_debut: '14:00', heure_fin: '16:00', id_groupe: idG1 }
    ];

    // Assurer que les matières existent
    const matieresMap = {};
    for (const c of coursesToCreate) {
      const chk = await client.query('SELECT id_matiere FROM matiere WHERE nom_cours = $1', [c.matiere]);
      if (chk.rows.length === 0) {
        const r = await client.query('INSERT INTO matiere (nom_cours) VALUES ($1) RETURNING id_matiere', [c.matiere]);
        matieresMap[c.matiere] = r.rows[0].id_matiere;
      } else {
        matieresMap[c.matiere] = chk.rows[0].id_matiere;
      }
    }

    const createdCours = [];
    for (const c of coursesToCreate) {
      const res = await client.query(
        'INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id_cours',
        [matieresMap[c.matiere], idEnseignant, c.id_groupe, c.date, c.heure_debut, c.heure_fin]
      );
      createdCours.push({ id: res.rows[0].id_cours, ...c });
    }

    console.log('Cours créés:', createdCours.map(c => c.id));

    // 5) Pour le premier cours, créer un appel validé avec quelques absences
    if (createdCours.length > 0) {
      const first = createdCours[0];
      const app = await client.query("INSERT INTO appel (id_cours, date_appel, statut) VALUES ($1, NOW(), 'valide') RETURNING id_appel", [first.id]);
      const idAppel = app.rows[0].id_appel;
      // Insérer présences: alterner P/A/R
      let idx = 0;
      for (const idE of etudiants) {
        const val = ['present','absent','retard'][idx % 3];
        await client.query('INSERT INTO e_appel (id_appel, id_etudiant, presence) VALUES ($1,$2,$3)', [idAppel, idE, val]);
        idx++;
      }
      console.log(`Appel validé créé (id_appel=${idAppel}) pour cours ${first.id}`);
    }

    // 6) Pour le second cours, créer un appel en_cours (non validé)
    if (createdCours.length > 1) {
      const second = createdCours[1];
      const app2 = await client.query("INSERT INTO appel (id_cours, date_appel, statut) VALUES ($1, NOW(), 'en_cours') RETURNING id_appel", [second.id]);
      const idAppel2 = app2.rows[0].id_appel;
      // Set all present initially
      for (const idE of etudiants) {
        await client.query('INSERT INTO e_appel (id_appel, id_etudiant, presence) VALUES ($1,$2,$3)', [idAppel2, idE, 'present']);
      }
      console.log(`Appel en_cours créé (id_appel=${idAppel2}) pour cours ${second.id}`);
    }

    await client.query('COMMIT');
    console.log('✅ insert-more-cours-test terminé');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Erreur seed insert-more-cours-test:', err.message || err);
  } finally {
    client.release();
    process.exit(0);
  }
}

seedMore();
