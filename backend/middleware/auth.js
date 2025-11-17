const jwt = require('jsonwebtoken');

function verifierToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    console.log('❌ Token manquant dans Authorization header');
    return res.status(401).json({ error: 'Token manquant.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(`✅ Token vérifié pour utilisateur: ${decoded.login}`);
    req.user = decoded; // contient sub (id_utilisateur), login, role
    next();
  } catch (error) {
    console.log(`❌ Erreur JWT: ${error.message}`);
    res.status(401).json({ error: 'Token invalide.' });
  }
}

function verifierRoleEnseignant(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Token non vérifié.' });
  }

  if (req.user.role !== 'enseignant') {
    return res.status(403).json({ error: 'Accès refusé. Rôle enseignant requis.' });
  }

  next();
}

function verifierRoleScolarite(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Token non vérifié.' });
  }

  if (req.user.role !== 'scolarite') {
    return res.status(403).json({ error: 'Accès refusé. Rôle scolarité requis.' });
  }

  next();
}

function verifierRoleEnseignantOuScolarite(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Token non vérifié.' });
  }

  if (req.user.role !== 'enseignant' && req.user.role !== 'scolarite') {
    return res.status(403).json({ error: 'Accès refusé. Rôle enseignant ou scolarité requis.' });
  }

  next();
}

module.exports = {
  verifierToken,
  verifierRoleEnseignant,
  verifierRoleScolarite,
  verifierRoleEnseignantOuScolarite,
};
