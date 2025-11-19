const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  password: 'azerty',
  host: 'localhost',
  port: 5432,
  database: 'projet_tse',
});

async function seedData() {
  const client = await pool.connect();
  try {
    // Seed groupes
    const groupes = [
      { nom_groupe: 'Groupe A', type_groupe: 'promotion', promotion: '2025' },
      { nom_groupe: 'Groupe B', type_groupe: 'promotion', promotion: '2025' },
      { nom_groupe: 'TD1', type_groupe: 'td', promotion: '2025' },
      { nom_groupe: 'TP1', type_groupe: 'tp', promotion: '2025' },
    ];

    for (const groupe of groupes) {
      await client.query(
        `INSERT INTO groupe (nom_groupe, type_groupe, promotion) 
         VALUES ($1, $2, $3)
         ON CONFLICT (nom_groupe) DO NOTHING`,
        [groupe.nom_groupe, groupe.type_groupe, groupe.promotion]
      );
      console.log(`✅ Groupe créé: ${groupe.nom_groupe}`);
    }

    // Seed matières
    const matieres = [
      { nom_cours: 'Introduction aux Probabilités' },
      { nom_cours: 'Mathématiques Avancées' },
      { nom_cours: 'Physique Quantique' },
      { nom_cours: 'Algorithmique' },
      { nom_cours: 'Bases de Données' },
      { nom_cours: 'Développement Web' },
    ];

    for (const matiere of matieres) {
      await client.query(
        `INSERT INTO matiere (nom_cours) 
         VALUES ($1)
         ON CONFLICT (nom_cours) DO NOTHING`,
        [matiere.nom_cours]
      );
      console.log(`✅ Matière créée: ${matiere.nom_cours}`);
    }

    // Seed etudiants dans des groupes
    const etudiantsGroupes = [
      { id_etudiant: 13, id_groupe: 1 },
      { id_etudiant: 14, id_groupe: 1 },
      { id_etudiant: 15, id_groupe: 1 },
      { id_etudiant: 16, id_groupe: 2 },
      { id_etudiant: 17, id_groupe: 2 },
      { id_etudiant: 18, id_groupe: 2 },
    ];

    for (const eg of etudiantsGroupes) {
      await client.query(
        `INSERT INTO e_groupe (id_etudiant, id_groupe) 
         VALUES ($1, $2)
         ON CONFLICT (id_etudiant, id_groupe) DO NOTHING`,
        [eg.id_etudiant, eg.id_groupe]
      );
    }
    console.log(`✅ Étudiants assignés aux groupes`);

    console.log('✅ Seed complète');
  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    client.release();
    await pool.end();
  }
}

seedData().then(() => process.exit(0)).catch(() => process.exit(1));
