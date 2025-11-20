const db = require('../middleware/connexion_db');
const bcrypt = require('bcrypt');

async function seedAll() {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // 1) Créer/utilisateur enseignant test1234 et compte scolarite si nécessaire
    async function ensureUser(login, role, nom, prenom, email, password) {
      const check = await client.query('SELECT * FROM utilisateurs WHERE login = $1', [login]);
      if (check.rows.length > 0) return check.rows[0].id_utilisateur;
      const hash = await bcrypt.hash(password, 10);
      const res = await client.query(
        'INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id_utilisateur',
        [login, hash, role, nom, prenom, email]
      );
      return res.rows[0].id_utilisateur;
    }

    const idEnseignant = await ensureUser('test1234', 'enseignant', 'Test', 'Enseignant', 'test1234@local', 'password');
    const idScolarite = await ensureUser('scolarite', 'scolarite', 'Admin', 'Scolarite', 'scolarite@local', 'password');
    console.log('✅ Users ready: enseignant=', idEnseignant, 'scolarite=', idScolarite);

    // 2) Groupes
    const groupesToCreate = ['G1', 'G2'];
    const groupeIds = {};
    for (const g of groupesToCreate) {
      const chk = await client.query('SELECT id_groupe FROM groupe WHERE nom_groupe = $1', [g]);
      if (chk.rows.length === 0) {
        const res = await client.query('INSERT INTO groupe (nom_groupe, type_groupe, promotion) VALUES ($1,$2,$3) RETURNING id_groupe', [g, 'td', '2025']);
        groupeIds[g] = res.rows[0].id_groupe;
      } else {
        groupeIds[g] = chk.rows[0].id_groupe;
      }
    }
    console.log('✅ Groupes prêts:', groupeIds);

    // 3) Étudiants
    const etudiants = [
      { nom: 'Snow', prenom: 'Jon' },
      { nom: 'Stark', prenom: 'Arya' },
      { nom: 'Stark', prenom: 'Sansa' },
      { nom: 'Stark', prenom: 'Bran' },
      { nom: 'Lannister', prenom: 'Tyrion' },
      { nom: 'Targaryen', prenom: 'Daenerys' }
    ];
    const etudiantIds = [];
    for (const e of etudiants) {
      const chk = await client.query('SELECT id_etudiant FROM etudiants WHERE nom = $1 AND prenom = $2', [e.nom, e.prenom]);
      if (chk.rows.length === 0) {
        const res = await client.query('INSERT INTO etudiants (nom, prenom, photo) VALUES ($1,$2,$3) RETURNING id_etudiant', [e.nom, e.prenom, null]);
        etudiantIds.push(res.rows[0].id_etudiant);
      } else {
        etudiantIds.push(chk.rows[0].id_etudiant);
      }
    }
    console.log('✅ Étudiants créés:', etudiantIds);

    // 4) Lier étudiants au groupe G1
    const idG1 = groupeIds['G1'];
    for (const idE of etudiantIds) {
      await client.query('INSERT INTO e_groupe (id_etudiant, id_groupe) VALUES ($1,$2) ON CONFLICT DO NOTHING', [idE, idG1]);
    }

    // 5) Insérer les matières
    const matieres = ['Mathématiques', 'Physique', 'Informatique', 'Chimie'];
    const matiereIds = {};
    for (const m of matieres) {
      const chk = await client.query('SELECT id_matiere FROM matiere WHERE nom_cours = $1', [m]);
      if (chk.rows.length === 0) {
        const res = await client.query('INSERT INTO matiere (nom_cours) VALUES ($1) RETURNING id_matiere', [m]);
        matiereIds[m] = res.rows[0].id_matiere;
      } else {
        matiereIds[m] = chk.rows[0].id_matiere;
      }
    }
    console.log('✅ Matières prêtes:', matiereIds);

    // 6) Supprimer anciens cours/appels
    await client.query('DELETE FROM appel WHERE id_cours > 0');
    await client.query('DELETE FROM cours WHERE id_cours > 0');

    // 7) Insérer les cours avec id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin
    const cours = [
      { matiere: 'Mathématiques', date: '2025-11-19', heure_debut: '09:00', heure_fin: '11:00', id_groupe: idG1 },
      { matiere: 'Physique', date: '2025-11-19', heure_debut: '11:00', heure_fin: '13:00', id_groupe: idG1 },
      { matiere: 'Informatique', date: '2025-11-19', heure_debut: '14:00', heure_fin: '16:00', id_groupe: groupeIds['G2'] },
      { matiere: 'Chimie', date: '2025-11-20', heure_debut: '10:00', heure_fin: '12:00', id_groupe: idG1 }
    ];
    const coursIds = [];
    for (const c of cours) {
      const res = await client.query(
        'INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id_cours',
        [matiereIds[c.matiere], idEnseignant, c.id_groupe, c.date, c.heure_debut, c.heure_fin]
      );
      coursIds.push(res.rows[0].id_cours);
      console.log(`✅ Cours créé: ${c.matiere} (ID: ${res.rows[0].id_cours})`);
    }

    // 8) Créer un appel validé pour le premier cours avec des présences variées
    if (coursIds.length > 0) {
      const idAppel = (await client.query("INSERT INTO appel (id_cours, date_appel, statut) VALUES ($1, NOW(), 'valide') RETURNING id_appel", [coursIds[0]])).rows[0].id_appel;
      let idx = 0;
      for (const idE of etudiantIds) {
        const val = ['present','absent','retard'][idx % 3];
        await client.query('INSERT INTO e_appel (id_appel, id_etudiant, presence) VALUES ($1,$2,$3)', [idAppel, idE, val]);
        idx++;
      }
      console.log(`Appel validé créé (id_appel=${idAppel}) pour cours ${coursIds[0]}`);
    }

    await client.query('COMMIT');
    console.log('✅ Seed terminé avec succès');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erreur seed:', err.message || err);
  } finally {
    client.release();
    process.exit(0);
  }
}

seedAll();
