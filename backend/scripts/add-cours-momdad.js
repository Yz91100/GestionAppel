const { query, getClient } = require('../middleware/connexion_db');

async function addCoursForMomdad() {
  const client = await getClient();
  
  try {
    console.log('🧑‍🏫 Ajout de cours pour momdad...\n');

    // 1. Récupérer l'ID de momdad
    const userResult = await client.query(
      'SELECT id_utilisateur FROM utilisateurs WHERE login = $1',
      ['momdad']
    );
    
    if (userResult.rows.length === 0) {
      console.error('❌ Utilisateur momdad non trouvé');
      process.exit(1);
    }
    
    const momdadId = userResult.rows[0].id_utilisateur;
    console.log(`✅ Utilisateur momdad trouvé (ID: ${momdadId})`);

    // 2. Vérifier/créer les matières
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
    console.log(`✅ Matières prêtes`);

    // 3. Récupérer un groupe existant
    const groupeResult = await client.query('SELECT id_groupe FROM groupe LIMIT 1');
    if (groupeResult.rows.length === 0) {
      console.error('❌ Aucun groupe trouvé');
      process.exit(1);
    }
    const groupeId = groupeResult.rows[0].id_groupe;
    console.log(`✅ Groupe trouvé (ID: ${groupeId})`);

    // 4. Créer les cours
    const today = new Date();
    const coursToCreate = [
      { matiere: 'Mathématiques', offset: 0, heure_debut: '09:00', heure_fin: '11:00' },
      { matiere: 'Physique', offset: 0, heure_debut: '11:00', heure_fin: '13:00' },
      { matiere: 'Informatique', offset: 1, heure_debut: '14:00', heure_fin: '16:00' },
      { matiere: 'Chimie', offset: 2, heure_debut: '10:00', heure_fin: '12:00' }
    ];

    console.log(`\n📚 Création des cours pour momdad...`);
    
    for (const c of coursToCreate) {
      const date = new Date(today);
      date.setDate(date.getDate() + c.offset);
      const dateStr = date.toISOString().split('T')[0];

      const coursRes = await client.query(
        'INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_cours',
        [matiereIds[c.matiere], momdadId, groupeId, dateStr, c.heure_debut, c.heure_fin]
      );
      
      const idCours = coursRes.rows[0].id_cours;
      console.log(`✅ Cours créé: ${c.matiere} (${dateStr}) ID: ${idCours}`);
    }

    console.log(`\n✨ Tous les cours ont été ajoutés avec succès pour momdad!`);

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    client.release();
    process.exit(0);
  }
}

addCoursForMomdad();
