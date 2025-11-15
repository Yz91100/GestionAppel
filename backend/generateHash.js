const bcrypt = require('bcrypt');

// Remplacez 'password123' par votre mot de passe souhaité
const password = 'password123';

bcrypt.hash(password, 10, (err, hash) => {
  if (err) {
    console.error('Erreur:', err);
    process.exit(1);
  }
  console.log('Hash bcrypt du mot de passe:', hash);
  console.log('\nUtilisez ce hash dans votre INSERT SQL');
});
