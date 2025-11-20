const db = require('../middleware/connexion_db');

async function run() {
  try {
    console.log('\n-- Normalisation des présences e_appel / eappel (P/A/R -> present/absent/retard) --');

    // 1) Essayer la table `e_appel` (utilisée par le code). Cette table expose généralement
    //    les colonnes: id_appel, id_etudiant, presence (pas forcément id_eappel PK).
    try {
      const res1 = await db.query("UPDATE e_appel SET presence = CASE WHEN presence='P' THEN 'present' WHEN presence='A' THEN 'absent' WHEN presence='R' THEN 'retard' ELSE presence END WHERE presence IN ('P','A','R') RETURNING id_appel, id_etudiant, presence");
      console.log(`Mise à jour e_appel: ${res1.rowCount} lignes modifiées`);
      if (res1.rowCount) console.log(JSON.stringify(res1.rows, null, 2));
    } catch (errTable) {
      console.log('Table `e_appel` non disponible ou colonne RETURNING différente, tentative sur `eappel`...');
      // 2) Essayer la table `eappel` (nom présent dans la doc SQL). Celle-ci a id_eappel PK.
      try {
        const resAlt = await db.query("UPDATE eappel SET presence = CASE WHEN presence='P' THEN 'present' WHEN presence='A' THEN 'absent' WHEN presence='R' THEN 'retard' ELSE presence END WHERE presence IN ('P','A','R') RETURNING id_eappel, id_etudiant, presence");
        console.log(`Mise à jour eappel: ${resAlt.rowCount} lignes modifiées`);
        if (resAlt.rowCount) console.log(JSON.stringify(resAlt.rows, null, 2));
      } catch (errAlt) {
        console.error('Aucune table de présences trouvée ou erreur lors de la mise à jour des présences:', errAlt.message || errAlt);
      }
    }

    console.log('\n-- Corriger les statuts d\'appel non autorisés -> en_cours --');
    const res2 = await db.query("UPDATE appel SET statut = 'en_cours' WHERE statut NOT IN ('en_cours','valide','annule') RETURNING id_appel, id_cours, statut");
    console.log(`Mise à jour appel: ${res2.rowCount} lignes modifiées`);
    if (res2.rowCount) console.log(JSON.stringify(res2.rows, null, 2));

    console.log('\n-- FIN --');
  } catch (err) {
    console.error('Erreur lors de la normalisation :', err.message || err);
    console.error(err.stack);
  } finally {
    process.exit(0);
  }
}

run();
