/**
 * Script de génération de données de test
 * Crée automatiquement : groupes, étudiants, enseignants, scolarités, cours, appels, eappel
 * Calendrier scolaire réaliste : septembre à juin, avec vacances scolaires
 * ~3 cours/jour, 5 jours/semaine (lundi-vendredi), 10 années
 */

const { pool } = require("../middleware/connexion_db");
const bcrypt = require("bcrypt");

const SALT_ROUNDS = 10;

// ============================================================================
// CONFIGURATION
// ============================================================================

const PROMOTIONS = ["FISE1", "FISE2", "FISE3", "BACHELOR"];
const GROUPES_PAR_PROMO = ["A", "B", "C", "D"];
const NOMS = [
  "Dupont", "Martin", "Bernard", "Thomas", "Robert", "Petit", "Durand", 
  "Lefevre", "Michel", "Garcia", "Martinez", "Hernandez", "Lopez", "Gonzalez",
  "Wilson", "Anderson", "Taylor", "Moore", "Jackson", "Martin", "Lee",
  "Perez", "Thompson", "White", "Harris", "Young", "King", "Wright",
  "Lopez", "Hill", "Scott", "Green", "Adams", "Nelson", "Carter", "Roberts"
];

const PRENOMS_ETUDIANT = [
  "Alice", "Bob", "Charlie", "Diana", "Emma", "Frank", "Grace", "Henry",
  "Iris", "Jack", "Karen", "Liam", "Maria", "Noah", "Olivia", "Peter",
  "Quinn", "Rachel", "Sam", "Tina", "Uma", "Victor", "Wendy", "Xavier",
  "Yara", "Zoe", "Antoine", "Béatrice", "Célia", "Diane", "Émilie", "Fanny"
];

const PRENOMS_PROF = [
  "Marc", "Sophie", "Pierre", "Jean", "Marie", "Paul", "Anne", "Michel",
  "Catherine", "Christian", "Françoise", "Daniel", "Claire", "Philippe",
  "Martine", "Jacques", "Jacqueline", "François", "Sylvie", "Alain"
];

const MATIERES = [
  "Mathématiques", "Programmation", "Base de Données", "Réseaux",
  "Développement Web", "Architecture Logicielle", "Sécurité Informatique",
  "Cloud Computing", "Intelligence Artificielle", "DevOps", "Cybersécurité",
  "Algorithmique", "Structures de Données", "Système d'Exploitation",
  "Gestion de Projet", "UX/UI Design", "Mobile Development", "Data Science"
];

// ============================================================================
// UTILITAIRES
// ============================================================================

function getRandomElement(array) {
  return array[Math.floor(Math.random() * array.length)];
}

async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

// Vérifie si une date est en vacances scolaires
function estEnVacances(date) {
  const mois = date.getMonth();
  const jour = date.getDate();
  
  if (mois === 6 || mois === 7) return true;
  if (mois === 9 && jour >= 24) return true;
  if (mois === 11 && jour >= 17) return true;
  if (mois === 0 && jour <= 5) return true;
  if (mois === 1 && jour >= 10 && jour <= 18) return true;
  if (mois === 3 && jour >= 10 && jour <= 18) return true;
  
  return false;
}

function estJourOuvrable(date) {
  const jourSemaine = date.getDay();
  return jourSemaine >= 1 && jourSemaine <= 5;
}

// ============================================================================
// GÉNÉRATION GROUPES
// ============================================================================

async function generateGroupes() {
  console.log("📦 Génération des groupes...");
  
  const groupes = [];
  for (const promo of PROMOTIONS) {
    for (const groupe of GROUPES_PAR_PROMO) {
      groupes.push({
        nom_groupe: `${promo}-${groupe}`,
        type_groupe: "promotion",
        promotion: promo
      });
    }
  }

  for (const groupe of groupes) {
    await pool.query(
      `INSERT INTO groupe (nom_groupe, type_groupe, promotion) 
       VALUES ($1, $2, $3)
       ON CONFLICT (nom_groupe) DO NOTHING`,
      [groupe.nom_groupe, groupe.type_groupe, groupe.promotion]
    );
  }
  
  console.log(`✅ ${groupes.length} groupes créés`);
  return groupes;
}

// ============================================================================
// GÉNÉRATION ÉTUDIANTS
// ============================================================================

async function generateEtudiants(count = 200) {
  console.log(`📚 Génération de ${count} étudiants...`);
  
  const photos = ["photo.png", "chaine.jpg"];

  for (let i = 0; i < count; i++) {
    const nom = getRandomElement(NOMS);
    const prenom = getRandomElement(PRENOMS_ETUDIANT);
    const photo = getRandomElement(photos);
    
    await pool.query(
      `INSERT INTO etudiants (nom, prenom, photo)
       VALUES ($1, $2, $3)`,
      [nom, prenom, photo]
    );
  }

  console.log(`✅ ${count} étudiants créés`);
}

// ============================================================================
// AFFECTATION ÉTUDIANTS AUX GROUPES
// ============================================================================

async function assignEtudiantsToGroupes() {
  console.log("🔗 Affectation des étudiants aux groupes...");

  const { rows: groupes } = await pool.query("SELECT id_groupe, nom_groupe FROM groupe");
  const { rows: etudiants } = await pool.query("SELECT id_etudiant FROM etudiants");

  let assignmentCount = 0;

  for (let i = 0; i < etudiants.length; i++) {
    const groupe = groupes[i % groupes.length];
    
    try {
      await pool.query(
        `INSERT INTO e_groupe (id_etudiant, id_groupe)
         VALUES ($1, $2)
         ON CONFLICT (id_etudiant, id_groupe) DO NOTHING`,
        [etudiants[i].id_etudiant, groupe.id_groupe]
      );
      assignmentCount++;
    } catch (err) {
      // Ignore les doublons
    }
  }

  console.log(`✅ ${assignmentCount} étudiants affectés aux groupes`);
}

// ============================================================================
// GÉNÉRATION SCOLARITÉS
// ============================================================================

async function generateScolarites() {
  console.log("👤 Création des 4 scolarités (1 par promo)...");

  const scolarites = [
    { login: "scola_fise1", nom: "Scolarité", prenom: "FISE1", email: "scola_fise1@example.com", promotion: "FISE1" },
    { login: "scola_fise2", nom: "Scolarité", prenom: "FISE2", email: "scola_fise2@example.com", promotion: "FISE2" },
    { login: "scola_fise3", nom: "Scolarité", prenom: "FISE3", email: "scola_fise3@example.com", promotion: "FISE3" },
    { login: "scola_bachelor", nom: "Scolarité", prenom: "BACHELOR", email: "scola_bachelor@example.com", promotion: "BACHELOR" }
  ];

  const hashedPassword = await hashPassword("future");

  for (const scola of scolarites) {
    await pool.query(
      `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email, promotion)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (login) DO NOTHING`,
      [scola.login, hashedPassword, "scolarite", scola.nom, scola.prenom, scola.email, scola.promotion]
    );
  }

  console.log(`✅ 4 scolarités créées`);
}

// ============================================================================
// GÉNÉRATION ENSEIGNANTS
// ============================================================================

async function generateEnseignants(count = 30) {
  console.log(`👨‍🏫 Génération de ${count} enseignants...`);

  const hashedPassword = await hashPassword("future");

  for (let i = 0; i < count; i++) {
    const nom = getRandomElement(NOMS);
    const prenom = getRandomElement(PRENOMS_PROF);
    const login = `prof_${i + 1}`;
    const email = `prof${i + 1}@example.com`;

    await pool.query(
      `INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (login) DO NOTHING`,
      [login, hashedPassword, "enseignant", nom, prenom, email]
    );
  }

  console.log(`✅ ${count} enseignants créés`);
}

// ============================================================================
// GÉNÉRATION MATIÈRES
// ============================================================================

async function generateMatieres() {
  console.log("📖 Création des matières...");

  for (const matiere of MATIERES) {
    await pool.query(
      `INSERT INTO matiere (nom_cours)
       VALUES ($1)
       ON CONFLICT (nom_cours) DO NOTHING`,
      [matiere]
    );
  }

  console.log(`✅ ${MATIERES.length} matières créées`);
}

// ============================================================================
// GÉNÉRATION COURS - 10 années scolaires avec batch insert
// ============================================================================

async function generateCours(yearsBack = 10) {
  console.log(`📅 Génération des cours (${yearsBack} années scolaires)...`);

  const { rows: groupes } = await pool.query("SELECT id_groupe FROM groupe");
  const { rows: matieres } = await pool.query("SELECT id_matiere FROM matiere");
  const { rows: enseignants } = await pool.query("SELECT id_utilisateur FROM utilisateurs WHERE role = 'enseignant'");

  if (groupes.length === 0 || matieres.length === 0 || enseignants.length === 0) {
    console.log("⚠️ Pas assez de données pour générer des cours");
    return;
  }

  let coursCount = 0;
  const currentYear = new Date().getFullYear();

  const creneaux = [
    { debut: "08:00", fin: "10:00" },
    { debut: "10:15", fin: "12:15" },
    { debut: "14:00", fin: "16:00" }
  ];

  const coursBatch = [];

  for (let yearOffset = 0; yearOffset < yearsBack; yearOffset++) {
    const annee = currentYear - yearOffset;
    const anneeScolaireDebut = annee - 1;
    
    console.log(`   📆 Année scolaire ${anneeScolaireDebut}-${annee}...`);

    const moisScolaires = [
      { annee: anneeScolaireDebut, mois: 8 },
      { annee: anneeScolaireDebut, mois: 9 },
      { annee: anneeScolaireDebut, mois: 10 },
      { annee: anneeScolaireDebut, mois: 11 },
      { annee: annee, mois: 0 },
      { annee: annee, mois: 1 },
      { annee: annee, mois: 2 },
      { annee: annee, mois: 3 },
      { annee: annee, mois: 4 },
      { annee: annee, mois: 5 }
    ];

    for (const { annee: a, mois: m } of moisScolaires) {
      const joursParMois = new Date(a, m + 1, 0).getDate();
      
      for (let jour = 1; jour <= joursParMois; jour++) {
        const date = new Date(a, m, jour);
        
        if (!estJourOuvrable(date) || estEnVacances(date)) continue;
        
        const dateStr = date.toISOString().split('T')[0];

        for (const groupe of groupes) {
          for (const creneau of creneaux) {
            const matiere = getRandomElement(matieres);
            const enseignant = getRandomElement(enseignants);

            coursBatch.push([
              matiere.id_matiere,
              enseignant.id_utilisateur,
              groupe.id_groupe,
              dateStr,
              creneau.debut,
              creneau.fin
            ]);
          }
        }
      }
    }
  }

  console.log(`   💾 Insertion de ${coursBatch.length} cours par batch...`);
  const BATCH_SIZE = 1000;
  
  for (let i = 0; i < coursBatch.length; i += BATCH_SIZE) {
    const batch = coursBatch.slice(i, i + BATCH_SIZE);
    
    const values = [];
    const placeholders = [];
    let paramIndex = 1;
    
    for (const row of batch) {
      placeholders.push(`($${paramIndex}, $${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3}, $${paramIndex + 4}, $${paramIndex + 5})`);
      values.push(...row);
      paramIndex += 6;
    }
    
    await pool.query(
      `INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin)
       VALUES ${placeholders.join(', ')}`,
      values
    );
    
    coursCount += batch.length;
    
    if ((i + BATCH_SIZE) % 10000 === 0 || i + BATCH_SIZE >= coursBatch.length) {
      console.log(`      Progression: ${Math.min(i + BATCH_SIZE, coursBatch.length)}/${coursBatch.length} cours`);
    }
  }

  console.log(`✅ ${coursCount} cours créés`);
}

// ============================================================================
// GÉNÉRATION APPELS - Optimisé avec batch
// ============================================================================

async function generateAppels() {
  console.log("📋 Génération des appels pour les cours passés...");

  const { rows: cours } = await pool.query(
    `SELECT id_cours, date_cours 
     FROM cours 
     WHERE date_cours < CURRENT_DATE`
  );

  console.log(`   📊 ${cours.length} cours passés trouvés`);

  const coursAvecAppel = cours.filter(() => Math.random() < 0.9);
  
  const BATCH_SIZE = 1000;
  let appelsCount = 0;

  for (let i = 0; i < coursAvecAppel.length; i += BATCH_SIZE) {
    const batch = coursAvecAppel.slice(i, i + BATCH_SIZE);
    
    const values = [];
    const placeholders = [];
    let paramIndex = 1;
    
    for (const c of batch) {
      placeholders.push(`($${paramIndex}, $${paramIndex + 1}, 'valide')`);
      values.push(c.id_cours, c.date_cours);
      paramIndex += 2;
    }
    
    try {
      await pool.query(
        `INSERT INTO appel (id_cours, date_appel, statut)
         VALUES ${placeholders.join(', ')}
         ON CONFLICT (id_cours) DO NOTHING`,
        values
      );
      appelsCount += batch.length;
    } catch (err) {
      // Fallback: insertion individuelle
      for (const c of batch) {
        try {
          await pool.query(
            `INSERT INTO appel (id_cours, date_appel, statut)
             VALUES ($1, $2, 'valide')
             ON CONFLICT (id_cours) DO NOTHING`,
            [c.id_cours, c.date_cours]
          );
          appelsCount++;
        } catch (e) {}
      }
    }
    
    if ((i + BATCH_SIZE) % 10000 === 0 || i + BATCH_SIZE >= coursAvecAppel.length) {
      console.log(`      Progression: ${Math.min(i + BATCH_SIZE, coursAvecAppel.length)}/${coursAvecAppel.length} appels`);
    }
  }

  console.log(`✅ ${appelsCount} appels créés`);
}

// ============================================================================
// GÉNÉRATION EAPPEL (présences/absences) - Optimisé
// ============================================================================

async function generateEappel() {
  console.log("🚫 Génération des présences/absences (eappel)...");

  const { rows: appels } = await pool.query(
    `SELECT a.id_appel, c.id_groupe
     FROM appel a
     JOIN cours c ON a.id_cours = c.id_cours
     WHERE a.statut = 'valide'`
  );

  const { rows: etudiantsGroupes } = await pool.query(
    `SELECT eg.id_etudiant, eg.id_groupe FROM e_groupe eg`
  );

  const groupeEtudiants = {};
  for (const eg of etudiantsGroupes) {
    if (!groupeEtudiants[eg.id_groupe]) {
      groupeEtudiants[eg.id_groupe] = [];
    }
    groupeEtudiants[eg.id_groupe].push(eg.id_etudiant);
  }

  const presences = ["present", "absent", "retard"];

  const eappelBatch = [];
  
  for (const appel of appels) {
    const etudiants = groupeEtudiants[appel.id_groupe] || [];
    
    for (const idEtudiant of etudiants) {
      // 85% présent, 10% absent, 5% retard
      const rand = Math.random();
      let presence;
      let minutesRetard = null;
      
      if (rand < 0.85) {
        presence = "present";
      } else if (rand < 0.95) {
        presence = "absent";
      } else {
        presence = "retard";
        minutesRetard = Math.floor(Math.random() * 30) + 5; // 5-35 minutes
      }
      
      eappelBatch.push([idEtudiant, appel.id_appel, presence, minutesRetard]);
    }
  }

  console.log(`   📊 ${eappelBatch.length} enregistrements eappel à créer`);

  const BATCH_SIZE = 1000;
  let eappelCount = 0;

  for (let i = 0; i < eappelBatch.length; i += BATCH_SIZE) {
    const batch = eappelBatch.slice(i, i + BATCH_SIZE);
    
    const values = [];
    const placeholders = [];
    let paramIndex = 1;
    
    for (const [idEtudiant, idAppel, presence, minutesRetard] of batch) {
      placeholders.push(`($${paramIndex}, $${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3})`);
      values.push(idEtudiant, idAppel, presence, minutesRetard);
      paramIndex += 4;
    }
    
    try {
      await pool.query(
        `INSERT INTO eappel (id_etudiant, id_appel, presence, minutes_retard)
         VALUES ${placeholders.join(', ')}
         ON CONFLICT (id_etudiant, id_appel) DO NOTHING`,
        values
      );
      eappelCount += batch.length;
    } catch (err) {
      // Fallback: insertion individuelle
      for (const [idEtudiant, idAppel, presence, minutesRetard] of batch) {
        try {
          await pool.query(
            `INSERT INTO eappel (id_etudiant, id_appel, presence, minutes_retard)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (id_etudiant, id_appel) DO NOTHING`,
            [idEtudiant, idAppel, presence, minutesRetard]
          );
          eappelCount++;
        } catch (e) {}
      }
    }
    
    if ((i + BATCH_SIZE) % 50000 === 0 || i + BATCH_SIZE >= eappelBatch.length) {
      console.log(`      Progression: ${Math.min(i + BATCH_SIZE, eappelBatch.length)}/${eappelBatch.length} eappel`);
    }
  }

  console.log(`✅ ${eappelCount} enregistrements eappel créés`);
}

// ============================================================================
// NETTOYAGE DES DONNÉES
// ============================================================================

async function cleanDatabase() {
  console.log("🧹 Nettoyage de la base de données...");
  
  // Ordre respectant les FK (eappel -> appel -> cours -> autres)
  await pool.query("DELETE FROM eappel");
  await pool.query("DELETE FROM appel");
  await pool.query("DELETE FROM cours");
  await pool.query("DELETE FROM e_groupe");
  await pool.query("DELETE FROM etudiants");
  await pool.query("DELETE FROM matiere");
  await pool.query("DELETE FROM groupe");
  await pool.query("DELETE FROM utilisateurs WHERE role IN ('enseignant', 'scolarite')");
  
  console.log("✅ Base de données nettoyée");
}

// ============================================================================
// EXÉCUTION PRINCIPALE
// ============================================================================

async function main() {
  console.log("🚀 Démarrage de la génération de données...\n");
  
  const startTime = Date.now();
  
  try {
    const args = process.argv.slice(2);
    const shouldClean = args.includes("--clean");
    
    if (shouldClean) {
      await cleanDatabase();
      console.log("");
    }
    
    await generateGroupes();
    await generateEtudiants(200);
    await assignEtudiantsToGroupes();
    await generateScolarites();
    await generateEnseignants(30);
    await generateMatieres();
    await generateCours(10);
    await generateAppels();
    await generateEappel();
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`\n🎉 Génération terminée en ${duration}s`);
    
    console.log("\n📊 Statistiques finales:");
    const stats = await pool.query(`
      SELECT 
        (SELECT COUNT(*) FROM groupe) as groupes,
        (SELECT COUNT(*) FROM etudiants) as etudiants,
        (SELECT COUNT(*) FROM utilisateurs WHERE role = 'enseignant') as enseignants,
        (SELECT COUNT(*) FROM utilisateurs WHERE role = 'scolarite') as scolarites,
        (SELECT COUNT(*) FROM matiere) as matieres,
        (SELECT COUNT(*) FROM cours) as cours,
        (SELECT COUNT(*) FROM appel) as appels,
        (SELECT COUNT(*) FROM eappel) as eappel
    `);
    console.table(stats.rows[0]);
    
  } catch (error) {
    console.error("❌ Erreur lors de la génération:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();