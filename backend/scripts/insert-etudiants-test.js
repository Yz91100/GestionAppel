const db = require('./middleware/connexion_db');

async function seedEtudiants() {
  const client = await db.getClient();
  try {
    await client.query('BEGIN');
    // Ajoute 6 étudiants
    const etudiants = [
      { nom: 'Snow', prenom: 'Jon' },
      { nom: 'Stark', prenom: 'Arya' },
      { nom: 'Stark', prenom: 'Sansa' },
      { nom: 'Stark', prenom: 'Bran' },
      { nom: 'Lannister', prenom: 'Tyrion' },
      { nom: 'Targaryen', prenom: 'Daenerys' }
    ];
    // S'assurer que le groupe G1 existe (création si nécessaire)
    let idGroupe;
    const grpChk = await client.query('SELECT id_groupe FROM groupe WHERE nom_groupe = $1', ['G1']);
    if (grpChk.rows.length === 0) {
      const grpRes = await client.query('INSERT INTO groupe (nom_groupe, type_groupe, promotion) VALUES ($1,$2,$3) RETURNING id_groupe', ['G1', 'td', '2025']);
      idGroupe = grpRes.rows[0].id_groupe;
      console.log('✅ Groupe G1 créé:', idGroupe);
    } else {
      idGroupe = grpChk.rows[0].id_groupe;
      console.log('✅ Groupe G1 trouvé:', idGroupe);
    }

    for (const e of etudiants) {
      // Éviter les doublons d'étudiants
      const exist = await client.query('SELECT id_etudiant FROM etudiants WHERE nom = $1 AND prenom = $2', [e.nom, e.prenom]);
      let idE;
      if (exist.rows.length > 0) {
        idE = exist.rows[0].id_etudiant;
        console.log(`ℹ️ Étudiant déjà présent: ${e.prenom} ${e.nom} (ID: ${idE})`);
      } else {
        const res = await client.query(
          'INSERT INTO etudiants (nom, prenom, photo) VALUES ($1, $2, $3) RETURNING id_etudiant',
          [e.nom, e.prenom, null]
        );
        idE = res.rows[0].id_etudiant;
        console.log(`✅ Etudiant ajouté: ${e.prenom} ${e.nom} (ID: ${idE})`);
      }

      await client.query(
        'INSERT INTO e_groupe (id_etudiant, id_groupe) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [idE, idGroupe]
      );
    }
    await client.query('COMMIT');
    console.log('✅ Seed étudiants terminé');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erreur seed:', err.message || err);
  } finally {
    client.release();
    process.exit(0);
  }
}

seedEtudiants();