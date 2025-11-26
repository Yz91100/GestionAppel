#!/bin/sh

echo "=== DÉMARRAGE DU BACKEND ==="

# Attendre que PostgreSQL soit prêt
echo "Attente de PostgreSQL..."
sleep 5

# Vérifier si les données existent déjà (compte le nombre d'utilisateurs)
echo "Vérification de la base de données..."

# Utiliser un script inline qui ne log que le nombre
USERS_COUNT=$(node -e "
const { pool } = require('./middleware/connexion_db');
pool.query('SELECT COUNT(*) as count FROM utilisateurs')
  .then(r => { 
    process.stdout.write(r.rows[0].count.toString()); 
    pool.end();
  })
  .catch(e => { 
    process.stdout.write('0'); 
    pool.end();
  });
" 2>&1 | tail -1)

echo "Nombre d'utilisateurs existants: $USERS_COUNT"

# Si 0 utilisateurs, générer les données
if [ "$USERS_COUNT" = "0" ]; then
  echo ""
  echo "=== PREMIÈRE INITIALISATION - Génération des données ==="
  echo "(Cela peut prendre plusieurs minutes...)"
  echo ""
  
  # Générer les données de base
  node scripts/generateData.js
  
  echo ""
  echo "=== Création des cours de test ==="
  node scripts/createCours.js
  
  echo ""
  echo "=== Données initialisées avec succès ==="
else
  echo "Base de données déjà initialisée ($USERS_COUNT utilisateurs), skip génération."
fi

echo ""
echo "=== Démarrage du serveur Express ==="

# Démarrer le serveur avec npm start
exec npm start
