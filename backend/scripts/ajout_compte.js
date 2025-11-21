const bcrypt = require('bcrypt');
const { getClient } = require('../middleware/connexion_db');

async function run() {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const comptes = [
      { login: 'test1234', role: 'enseignant', nom: 'Test', prenom: 'Enseignant', email: 'test1234@local', password: 'password' },
      { login: 'scolarite', role: 'scolarite', nom: 'Admin', prenom: 'Scolarite', email: 'scolarite@local', password: 'password' }
    ];

    for (const c of comptes) {
      const exists = await client.query('SELECT id_utilisateur FROM utilisateurs WHERE login = $1', [c.login]);
      if (exists.rows.length > 0) {
        console.log(`Compte ${c.login} déjà présent (id=${exists.rows[0].id_utilisateur})`);
        continue;
      }

      const hash = await bcrypt.hash(c.password, 10);
      const res = await client.query(
        'INSERT INTO utilisateurs (login, mot_de_passe, role, nom, prenom, email) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id_utilisateur',
        [c.login, hash, c.role, c.nom, c.prenom, c.email]
      );
      console.log(`Compte créé: ${c.login} (id=${res.rows[0].id_utilisateur})`);
    }

    await client.query('COMMIT');
    console.log('✅ Script ajout_compte terminé');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Erreur ajout_compte:', err.message || err);
  } finally {
    client.release();
    process.exit(0);
  }
}

run();
