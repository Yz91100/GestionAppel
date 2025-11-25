const scolariteModel = require('../models/scolariteModel');

// US30
async function handleGetAbsentsByCours(req, res, next) {
  try {
    const { idCours } = req.params;
    const absents = await scolariteModel.getAbsentsByCours(idCours);
    res.json({ success: true, data: absents });
  } catch (error) {
    next(error);
  }
}

// US31
async function handleGetAbsencesWeek(req, res, next) {
  try {
    const { dateDebut, dateFin, idGroupe, idEtudiant } = req.query;
    const absences = await scolariteModel.getAbsencesWeek(
      dateDebut,
      dateFin,
      idGroupe,
      idEtudiant
    );
    res.json({ success: true, data: absences });
  } catch (error) {
    next(error);
  }
}

// US34
async function handleGetAbsencesFiltered(req, res, next) {
  try {
    const filters = req.query;
    // Récupérer la promotion de l'utilisateur scolarité connecté
    const userPromotion = req.user?.promotion || null;
    const absences = await scolariteModel.getAbsencesFiltered(filters, userPromotion);
    res.json({ success: true, data: absences });
  } catch (error) {
    next(error);
  }
}

// US33 - Recherche
async function handleSearchEtudiants(req, res, next) {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Minimum 2 caractères requis' });
    }
    // Récupérer la promotion de l'utilisateur scolarité connecté
    const userPromotion = req.user?.promotion || null;
    const etudiants = await scolariteModel.searchEtudiants(q, userPromotion);
    res.json({ success: true, data: etudiants });
  } catch (error) {
    next(error);
  }
}

// US33
async function handleGetHistoriqueEtudiant(req, res, next) {
  try {
    const { idEtudiant } = req.params;
    // Récupérer la promotion de l'utilisateur scolarité connecté
    const userPromotion = req.user?.promotion || null;
    const historique = await scolariteModel.getHistoriqueEtudiant(idEtudiant, userPromotion);
    
    if (historique === null) {
      return res.status(403).json({ 
        error: "Accès refusé : cet étudiant n'appartient pas à votre promotion." 
      });
    }
    
    res.json({ success: true, data: historique });
  } catch (error) {
    next(error);
  }
}

// US35 - Détails appel
async function handleGetAppelDetails(req, res, next) {
  try {
    const { idAppel } = req.params;
    const appel = await scolariteModel.getAppelDetails(idAppel);
    // 🚨 Vérification du statut
    
    if (!appel || appel.statut !== 'valide') {
      return res.status(403).json({
        error: "Accès refusé : l'appel n'est pas validé."
      });
    }
    res.json({ success: true, data: appel });
  } catch (error) {
    next(error);
  }
}

// US35 - Corriger appel
async function handleUpdateAppel(req, res, next) {
  try {
    const { idAppel } = req.params;
    const { presences } = req.body;
    
    if (!presences || !Array.isArray(presences)) {
      return res.status(400).json({ error: 'Données invalides' });
    }
    // 🔎 Vérifier si l'appel est validé avant de le modifier
    const appel = await scolariteModel.getAppelDetails(idAppel);

    if (!appel || appel.statut !== 'valide') {
      return res.status(403).json({
        error: "Modification impossible : l'appel n'est pas validé."
    });
  }
    await scolariteModel.updateAppel(idAppel, presences);
    res.json({ success: true, message: 'Appel corrigé avec succès' });
  } catch (error) {
    next(error);
  }
}

// Listes pour filtres
async function handleGetGroupes(req, res, next) {
  try {
    // Récupérer la promotion de l'utilisateur scolarité connecté
    const userPromotion = req.user?.promotion || null;
    const groupes = await scolariteModel.getAllGroupes(userPromotion);
    res.json({ success: true, data: groupes });
  } catch (error) {
    next(error);
  }
}

async function handleGetEnseignants(req, res, next) {
  try {
    const enseignants = await scolariteModel.getAllEnseignants();
    res.json({ success: true, data: enseignants });
  } catch (error) {
    next(error);
  }
}

async function handleGetCours(req, res, next) {
  try {
    console.log(`📚 GET /api/scolarite/cours appelé`);
    const cours = await scolariteModel.getAllCours();
    console.log(`✅ ${cours.length} cours retournés`);
    res.json({ success: true, data: cours });
  } catch (error) {
    console.error(`❌ Erreur GET /api/scolarite/cours:`, error.message);
    next(error);
  }
}

// US1 & US2 - Créer un nouvel appel
async function handleCreateAppel(req, res, next) {
  try {
    const { idCours } = req.params;
    const { presences } = req.body;
    
    if (!idCours || !presences || !Array.isArray(presences)) {
      return res.status(400).json({ error: 'Données invalides' });
    }
    
    // Vérifier que les presences ont les bons champs
    const invalid = presences.some(p => !p.id_etudiant || !p.presence);
    if (invalid) {
      return res.status(400).json({ error: 'Format de presence invalide' });
    }
    
    const result = await scolariteModel.createAppel(idCours, presences);
    console.log(`📝 Appel créé: Cours=${idCours}, ID appel=${result.id_appel}`);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

// Récupérer les étudiants d'un cours
async function handleGetEtudiantsByCours(req, res, next) {
  try {
    const { idCours } = req.params;
    const etudiants = await scolariteModel.getEtudiantsByCours(idCours);
    res.json({ success: true, data: etudiants });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  handleGetAbsentsByCours,
  handleGetAbsencesWeek,
  handleGetHistoriqueEtudiant,
  handleGetAbsencesFiltered,
  handleSearchEtudiants,
  handleGetAppelDetails,
  handleUpdateAppel,
  handleGetGroupes,
  handleGetEnseignants,
  handleGetCours,
  handleCreateAppel,
  handleGetEtudiantsByCours,
};