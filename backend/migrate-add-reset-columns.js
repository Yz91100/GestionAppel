const { query } = require('./middleware/connexion_db');

async function addResetColumns() {
  try {
    console.log('🔄 Ajout des colonnes reset_token et reset_token_expiry...');
    
    // Ajouter reset_token
    await query(
      `ALTER TABLE utilisateurs 
       ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255);`
    );
    console.log('✅ Colonne reset_token ajoutée');

    // Ajouter reset_token_expiry
    await query(
      `ALTER TABLE utilisateurs 
       ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP;`
    );
    console.log('✅ Colonne reset_token_expiry ajoutée');

    console.log('✅ Migrations terminées avec succès!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error.message);
    process.exit(1);
  }
}

addResetColumns();
