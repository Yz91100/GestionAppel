/**
 * Script de génération de données de test
 * Crée automatiquement : groupes, étudiants, enseignants, scolarités, cours, appels, absences
 * Couvre jusqu'à 10 années et 200 étudiants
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
  "Lopez", "Hill", "Scott", "Green", "AdAMS", "Nelson", "Carter", "Roberts"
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

function getRandomDate(startYear = 2014, endYear = 2024) {
  const start = new Date(startYear, 0, 1);
  const end = new Date(endYear, 11, 31);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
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
  
  const etudiants = [];
  const photos = ["photo.png", "chaine.jpg"];

  for (let i = 0; i < count; i++) {
    etudiants.push({
      nom: getRandomElement(NOMS),
      prenom: getRandomElement(PRENOMS_ETUDIANT),
      photo: getRandomElement(photos)
    });
  }

  for (const etudiant of etudiants) {
    await pool.query(
      `INSERT INTO etudiants (nom, prenom, photo)
       VALUES ($1, $2, $3)`,
      [etudiant.nom, etudiant.prenom, etudiant.photo]
    );
  }

  console.log(`✅ ${etudiants.length} étudiants créés`);
}

// ============================================================================
// AFFECTATION ÉTUDIANTS AUX GROUPES
// ============================================================================

async function assignEtudiantsToGroupes() {
  console.log("🔗 Affectation des étudiants aux groupes...");

  // Récupérer tous les groupes
  const { rows: groupes } = await pool.query("SELECT id_groupe, nom_groupe FROM groupe");
  
  // Récupérer tous les étudiants
  const { rows: etudiants } = await pool.query("SELECT id_etudiant FROM etudiants");

  let assignmentCount = 0;
  const etudiantsParGroupe = Math.ceil(etudiants.length / groupes.length);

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
    {
      login: "scola_fise1",
      nom: "Scolarité",
      prenom: "FISE1",
      email: "scola_fise1@example.com",
      promotion: "FISE1"
    },
    {
      login: "scola_fise2",
      nom: "Scolarité",
      prenom: "FISE2",
      email: "scola_fise2@example.com",
      promotion: "FISE2"
    },
    {
      login: "scola_fise3",
      nom: "Scolarité",
      prenom: "FISE3",
      email: "scola_fise3@example.com",
      promotion: "FISE3"
    },
    {
      login: "scola_bachelor",
      nom: "Scolarité",
      prenom: "BACHELOR",
      email: "scola_bachelor@example.com",
      promotion: "BACHELOR"
    }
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

async function generateEnseignants(count = 146) {
  console.log(`👨‍🏫 Génération de ${count} enseignants...`);

  const enseignants = [];
  const hashedPassword = await hashPassword("future");

  for (let i = 0; i < count; i++) {
    const nom = getRandomElement(NOMS);
    const prenom = getRandomElement(PRENOMS_PROF);
    const login = `prof_${i + 1}`;
    const email = `prof${i + 1}@example.com`;

    enseignants.push({ login, nom, prenom, email });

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
// GÉNÉRATION COURS
// ============================================================================

async function generateCours(yearsBack = 10) {
  console.log(`📅 Génération des cours (${yearsBack} années)...`);

  const { rows: groupes } = await pool.query("SELECT id_groupe FROM groupe");
  const { rows: matieres } = await pool.query("SELECT id_matiere FROM matiere");
  const { rows: enseignants } = await pool.query("SELECT id_utilisateur FROM utilisateurs WHERE role = 'enseignant'");

  let coursCount = 0;
  const startDate = new Date();
  startDate.setFullYear(startDate.getFullYear() - yearsBack);

  for (let i = 0; i < 500; i++) { // Créer 500 cours
    const groupe = getRandomElement(groupes);
    const matiere = getRandomElement(matieres);
    const enseignant = getRandomElement(enseignants);
    const date_cours = getRandomDate(startDate.getFullYear(), new Date().getFullYear());
    
    // Générer des horaires valides (heure_fin > heure_debut)
    const heureDebutNum = Math.floor(Math.random() * 6) + 8; // 8h à 13h
    const duree = Math.floor(Math.random() * 3) + 1; // 1h à 3h
    const heure_debut = `${String(heureDebutNum).padStart(2, '0')}:00`;
    const heure_fin = `${String(heureDebutNum + duree).padStart(2, '0')}:00`;

    try {
      await pool.query(
        `INSERT INTO cours (id_matiere, id_enseignant, id_groupe, date_cours, heure_debut, heure_fin)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [matiere.id_matiere, enseignant.id_utilisateur, groupe.id_groupe, date_cours, heure_debut, heure_fin]
      );
      coursCount++;
    } catch (err) {
      // Ignore les erreurs de contrainte
    }
  }

  console.log(`✅ ${coursCount} cours créés`);
}

// ============================================================================
// GÉNÉRATION APPELS ET ABSENCES
// ============================================================================

async function generateAppelsAndAbsences() {
  console.log("📝 Génération des appels et absences...");

  const { rows: cours } = await pool.query("SELECT id_cours FROM cours LIMIT 200");

  let appelCount = 0;
  let presenceCount = 0;

  for (const c of cours) {
    // Créer un appel
    const { rows: appelResult } = await pool.query(
      `INSERT INTO appel (id_cours, date_appel, statut)
       VALUES ($1, NOW(), $2)
       RETURNING id_appel`,
      [c.id_cours, "valide"]
    );

    const idAppel = appelResult[0].id_appel;
    appelCount++;

    // Récupérer les étudiants du groupe du cours
    const { rows: etudiants } = await pool.query(
      `SELECT DISTINCT e.id_etudiant
       FROM etudiants e
       JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
       JOIN cours c ON eg.id_groupe = c.id_groupe
       WHERE c.id_cours = $1`,
      [c.id_cours]
    );

    // Ajouter les présences/absences
    for (const etudiant of etudiants) {
      const rand = Math.random();
      let presence;
      let minutesRetard = null;
      
      if (rand > 0.85) {
        presence = "absent";
      } else if (rand > 0.75) {
        presence = "retard";
        // Générer des minutes de retard (5 à 60 par pas de 5)
        minutesRetard = (Math.floor(Math.random() * 12) + 1) * 5;
      } else {
        presence = "present";
      }

      try {
        await pool.query(
          `INSERT INTO eappel (id_appel, id_etudiant, presence, minutes_retard)
           VALUES ($1, $2, $3, $4)`,
          [idAppel, etudiant.id_etudiant, presence, minutesRetard]
        );
        presenceCount++;
      } catch (err) {
        // Ignore les doublons
      }
    }
  }

  console.log(`✅ ${appelCount} appels créés avec ${presenceCount} présences enregistrées`);
}

// ============================================================================
// FONCTION PRINCIPALE
// ============================================================================

async function main() {
  try {
    console.log("\n🚀 Démarrage de la génération de données...\n");

    await generateGroupes();
    await generateScolarites();
    await generateEnseignants(146);
    await generateMatieres();
    await generateEtudiants(200);
    await assignEtudiantsToGroupes();
    await generateCours(10);
    await generateAppelsAndAbsences();

    console.log("\n✅ Génération de données terminée avec succès !\n");
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Erreur lors de la génération de données:", error.message);
    console.error(error);
    process.exit(1);
  }
}

main();
