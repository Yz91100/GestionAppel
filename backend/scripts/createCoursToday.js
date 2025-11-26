/**
 * Script pour créer des cours pour tester
 * - Prof: prof_1
 * - Groupe: FISE1-A
 * - Matière: première matière disponible
 * - Pas d'appel créé
 * - Crée un cours aujourd'hui ET un cours demain
 */

const { pool } = require("../middleware/connexion_db");

async function createCoursToday() {
  console.log("Création de cours pour aujourd'hui et demain...\n");

  try {
    // Récupérer l'enseignant prof_1
    const { rows: enseignants } = await pool.query(
      "SELECT id_utilisateur, login, nom, prenom FROM utilisateurs WHERE login = 'prof_1'"
    );

    if (enseignants.length === 0) {
      console.error("❌ Enseignant prof_1 introuvable. Lancez d'abord generateData.js");
      process.exit(1);
    }

    const enseignant = enseignants[0];
    console.log(`✓ Enseignant trouvé: ${enseignant.prenom} ${enseignant.nom} (${enseignant.login})`);

    // Récupérer le groupe FISE1-A
    const { rows: groupes } = await pool.query(
      "SELECT id_groupe, nom_groupe FROM groupe WHERE nom_groupe = 'FISE1-A'"
    );

    if (groupes.length === 0) {
      console.error("❌ Groupe FISE1-A introuvable. Lancez d'abord generateData.js");
      process.exit(1);
    }

    const groupe = groupes[0];
    console.log(`✓ Groupe trouvé: ${groupe.nom_groupe}`);

    // Récupérer une matière
    const { rows: matieres } = await pool.query(
      "SELECT id_matiere, nom_cours FROM matiere LIMIT 1"
    );

    if (matieres.length === 0) {
      console.error("❌ Aucune matière trouvée. Lancez d'abord generateData.js");
      process.exit(1);
    }

    const matiere = matieres[0];
    console.log(`✓ Matière: ${matiere.nom_cours}`);

    // =====================
    // COURS AUJOURD'HUI
    // =====================
    console.log("\n--- COURS AUJOURD'HUI ---");

    // Supprimer les cours d'aujourd'hui pour ce prof/groupe (évite les doublons)
    const deleteTodayResult = await pool.query(`
      DELETE FROM cours 
      WHERE date_cours = CURRENT_DATE 
        AND id_enseignant = $1 
        AND id_groupe = $2
      RETURNING id_cours
    `, [enseignant.id_utilisateur, groupe.id_groupe]);

    if (deleteTodayResult.rows.length > 0) {
      console.log(`⚠ ${deleteTodayResult.rows.length} cours existant(s) supprimé(s) pour aujourd'hui`);
    }

    // Créer le cours pour aujourd'hui
    const { rows: newCoursToday } = await pool.query(`
      INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin, id_salle)
      VALUES ($1, $2, $3, CURRENT_DATE, '09:00', '11:00', 'J108')
      RETURNING id_cours, date_cours, heure_debut, heure_fin, id_salle
    `, [matiere.id_matiere, enseignant.id_utilisateur, groupe.id_groupe]);

    const coursToday = newCoursToday[0];
    console.log(`✅ Cours AUJOURD'HUI créé!`);
    console.log(`   - ID: ${coursToday.id_cours}`);
    console.log(`   - Date: ${coursToday.date_cours}`);
    console.log(`   - Horaire: ${coursToday.heure_debut} - ${coursToday.heure_fin}`);
    console.log(`   - Salle: ${coursToday.id_salle}`);

    // =====================
    // COURS DEMAIN
    // =====================
    console.log("\n--- COURS DEMAIN ---");

    // Supprimer les cours de demain pour ce prof/groupe (évite les doublons)
    const deleteTomorrowResult = await pool.query(`
      DELETE FROM cours 
      WHERE date_cours = CURRENT_DATE + INTERVAL '1 day'
        AND id_enseignant = $1 
        AND id_groupe = $2
      RETURNING id_cours
    `, [enseignant.id_utilisateur, groupe.id_groupe]);

    if (deleteTomorrowResult.rows.length > 0) {
      console.log(`⚠ ${deleteTomorrowResult.rows.length} cours existant(s) supprimé(s) pour demain`);
    }

    // Créer le cours pour demain
    const { rows: newCoursTomorrow } = await pool.query(`
      INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin, id_salle)
      VALUES ($1, $2, $3, CURRENT_DATE + INTERVAL '1 day', '14:00', '16:00', 'J108')
      RETURNING id_cours, date_cours, heure_debut, heure_fin, id_salle
    `, [matiere.id_matiere, enseignant.id_utilisateur, groupe.id_groupe]);

    const coursTomorrow = newCoursTomorrow[0];
    console.log(`✅ Cours DEMAIN créé!`);
    console.log(`   - ID: ${coursTomorrow.id_cours}`);
    console.log(`   - Date: ${coursTomorrow.date_cours}`);
    console.log(`   - Horaire: ${coursTomorrow.heure_debut} - ${coursTomorrow.heure_fin}`);
    console.log(`   - Salle: ${coursTomorrow.id_salle}`);

    // =====================
    // RÉSUMÉ
    // =====================
    console.log("\n========== RÉSUMÉ ==========");
    console.log(`Matière: ${matiere.nom_cours}`);
    console.log(`Enseignant: ${enseignant.login}`);
    console.log(`Groupe: ${groupe.nom_groupe}`);
    console.log(`Appel: NON FAIT (pour les deux cours)`);

    // Vérifier les étudiants du groupe
    const { rows: etudiants } = await pool.query(`
      SELECT COUNT(*) as nb FROM e_groupe WHERE id_groupe = $1
    `, [groupe.id_groupe]);

    console.log(`📋 ${etudiants[0].nb} étudiant(s) dans le groupe ${groupe.nom_groupe}`);

    console.log("\n🔑 Pour tester, connectez-vous avec:");
    console.log("   Login: prof_1");
    console.log("   Mot de passe: future");

  } catch (error) {
    console.error("Erreur:", error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createCoursToday();
