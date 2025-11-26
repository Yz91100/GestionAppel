/**
 * Script combiné pour créer des cours de test
 * - Cours AUJOURD'HUI : commence dans 32 minutes (appel à faire)
 * - Cours DEMAIN : 14h-16h (appel à faire)
 * - Cours HIER : 10h-12h avec appel VALIDÉ et présences
 * 
 * Prof: prof_1 | Groupe: FISE1-A | Salle: 108
 */

const { pool } = require("../middleware/connexion_db");

async function createCours() {
  console.log("=".repeat(60));
  console.log("CRÉATION DE COURS DE TEST");
  console.log("=".repeat(60));

  try {
    // =====================
    // RÉCUPÉRATION DES DONNÉES
    // =====================
    
    // Enseignant prof_1
    const { rows: enseignants } = await pool.query(
      "SELECT id_utilisateur, login, nom, prenom FROM utilisateurs WHERE login = 'prof_1'"
    );
    if (enseignants.length === 0) {
      console.error("❌ Enseignant prof_1 introuvable. Lancez d'abord generateData.js");
      process.exit(1);
    }
    const enseignant = enseignants[0];
    console.log(`✓ Enseignant: ${enseignant.prenom} ${enseignant.nom} (${enseignant.login})`);

    // Groupe FISE1-A
    const { rows: groupes } = await pool.query(
      "SELECT id_groupe, nom_groupe FROM groupe WHERE nom_groupe = 'FISE1-A'"
    );
    if (groupes.length === 0) {
      console.error("❌ Groupe FISE1-A introuvable. Lancez d'abord generateData.js");
      process.exit(1);
    }
    const groupe = groupes[0];
    console.log(`✓ Groupe: ${groupe.nom_groupe}`);

    // Matière
    const { rows: matieres } = await pool.query(
      "SELECT id_matiere, nom_cours FROM matiere LIMIT 1"
    );
    if (matieres.length === 0) {
      console.error("❌ Aucune matière trouvée. Lancez d'abord generateData.js");
      process.exit(1);
    }
    const matiere = matieres[0];
    console.log(`✓ Matière: ${matiere.nom_cours}`);

    // Étudiants du groupe
    const { rows: etudiants } = await pool.query(`
      SELECT e.id_etudiant, e.nom, e.prenom
      FROM etudiants e
      JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
      WHERE eg.id_groupe = $1
      ORDER BY e.nom, e.prenom
    `, [groupe.id_groupe]);
    console.log(`✓ ${etudiants.length} étudiants dans le groupe`);

    // Fonction utilitaire
    const formatTime = (date) => {
      const h = String(date.getHours()).padStart(2, '0');
      const m = String(date.getMinutes()).padStart(2, '0');
      return `${h}:${m}`;
    };

    const now = new Date();
    console.log(`\n⏰ Heure actuelle: ${formatTime(now)}`);

    // =====================
    // NETTOYAGE
    // =====================
    console.log("\n--- NETTOYAGE ---");
    
    const deleteResult = await pool.query(`
      DELETE FROM cours 
      WHERE id_enseignant = $1 
        AND id_groupe = $2
        AND date_cours BETWEEN CURRENT_DATE - INTERVAL '1 day' AND CURRENT_DATE + INTERVAL '1 day'
      RETURNING id_cours
    `, [enseignant.id_utilisateur, groupe.id_groupe]);
    
    if (deleteResult.rows.length > 0) {
      console.log(`⚠ ${deleteResult.rows.length} cours existant(s) supprimé(s)`);
    }

    // =====================
    // 1. COURS AUJOURD'HUI (dans 32 min)
    // =====================
    console.log("\n--- 1. COURS AUJOURD'HUI (dans 32 min) ---");
    
    const heureDebutToday = new Date(now.getTime() + 32 * 60 * 1000);
    const heureFinToday = new Date(heureDebutToday.getTime() + 2 * 60 * 60 * 1000);
    
    const { rows: coursToday } = await pool.query(`
      INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin, id_salle)
      VALUES ($1, $2, $3, CURRENT_DATE, $4, $5, 108)
      RETURNING id_cours, date_cours, heure_debut, heure_fin
    `, [matiere.id_matiere, enseignant.id_utilisateur, groupe.id_groupe, formatTime(heureDebutToday), formatTime(heureFinToday)]);
    
    console.log(`✅ Cours créé: ID=${coursToday[0].id_cours}`);
    console.log(`   Horaire: ${coursToday[0].heure_debut} - ${coursToday[0].heure_fin}`);
    console.log(`   Statut: APPEL À FAIRE`);

    // =====================
    // 2. COURS DEMAIN
    // =====================
    console.log("\n--- 2. COURS DEMAIN ---");
    
    const { rows: coursTomorrow } = await pool.query(`
      INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin, id_salle)
      VALUES ($1, $2, $3, CURRENT_DATE + INTERVAL '1 day', '14:00', '16:00', 108)
      RETURNING id_cours, date_cours, heure_debut, heure_fin
    `, [matiere.id_matiere, enseignant.id_utilisateur, groupe.id_groupe]);
    
    console.log(`✅ Cours créé: ID=${coursTomorrow[0].id_cours}`);
    console.log(`   Date: ${coursTomorrow[0].date_cours}`);
    console.log(`   Horaire: ${coursTomorrow[0].heure_debut} - ${coursTomorrow[0].heure_fin}`);
    console.log(`   Statut: APPEL À FAIRE`);

    // =====================
    // 3. COURS HIER (EXPIRÉ - appel non fait)
    // =====================
    console.log("\n--- 3. COURS HIER (EXPIRÉ) ---");
    
    const { rows: coursYesterday } = await pool.query(`
      INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin, id_salle)
      VALUES ($1, $2, $3, CURRENT_DATE - INTERVAL '1 day', '10:00', '12:00', 108)
      RETURNING id_cours, date_cours, heure_debut, heure_fin
    `, [matiere.id_matiere, enseignant.id_utilisateur, groupe.id_groupe]);
    
    console.log(`✅ Cours créé: ID=${coursYesterday[0].id_cours}`);
    console.log(`   Date: ${coursYesterday[0].date_cours}`);
    console.log(`   Horaire: ${coursYesterday[0].heure_debut} - ${coursYesterday[0].heure_fin}`);

    // Créer l'appel avec statut 'expire' (appel non fait)
    const { rows: appelRows } = await pool.query(`
      INSERT INTO appel (id_cours, date_appel, statut)
      VALUES ($1, $2::date + TIME '12:00', 'expire')
      RETURNING id_appel
    `, [coursYesterday[0].id_cours, coursYesterday[0].date_cours]);
    
    const idAppel = appelRows[0].id_appel;
    console.log(`   Appel ID: ${idAppel} - Statut: EXPIRÉ ❌ (appel non fait)`);

    // =====================
    // RÉSUMÉ FINAL
    // =====================
    console.log("\n" + "=".repeat(60));
    console.log("RÉSUMÉ");
    console.log("=".repeat(60));
    console.log(`Matière: ${matiere.nom_cours}`);
    console.log(`Enseignant: ${enseignant.login}`);
    console.log(`Groupe: ${groupe.nom_groupe}`);
    console.log(`Salle: J108`);
    console.log("");
    console.log("📅 COURS CRÉÉS:");
    console.log(`   • HIER       : 10:00-12:00 → EXPIRÉ (appel non fait)`);
    console.log(`   • AUJOURD'HUI: ${formatTime(heureDebutToday)}-${formatTime(heureFinToday)} → Appel À FAIRE`);
    console.log(`   • DEMAIN     : 14:00-16:00 → Appel À FAIRE`);
    console.log("");
    console.log("🔑 CONNEXION:");
    console.log("   Login: prof_1");
    console.log("   Mot de passe: future");
    console.log("=".repeat(60));

  } catch (error) {
    console.error("Erreur:", error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createCours();
