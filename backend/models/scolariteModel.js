const { query } = require('../middleware/connexion_db');

/**
 * US30 - Liste des absents d'un cours donné
 */
async function getAbsentsByCours(idCours) {
  const sql = `
    SELECT 
      e.id_etudiant,
      e.nom,
      e.prenom,
      e.photo,
      m.nom_cours,
      c.date_cours,
      TO_CHAR(c.heure_debut, 'HH24:MI') AS heure_debut,
      TO_CHAR(c.heure_fin, 'HH24:MI') AS heure_fin,
      u.nom as enseignant_nom,
      u.prenom as enseignant_prenom
    FROM eappel ea
    JOIN etudiants e ON ea.id_etudiant = e.id_etudiant
    JOIN appel a ON ea.id_appel = a.id_appel
    JOIN cours c ON a.id_cours = c.id_cours
    JOIN matiere m ON c.id_matiere = m.id_matiere
    LEFT JOIN utilisateurs u ON c.id_enseignant = u.id_utilisateur
    WHERE ea.presence = 'absent' AND c.id_cours = $1
    ORDER BY e.nom, e.prenom
  `;
  const { rows } = await query(sql, [idCours]);
  return rows;
}

/**
 * US31 - Récapitulatif des absences de la semaine
 */
async function getAbsencesWeek(dateDebut, dateFin, idGroupe = null, idEtudiant = null) {
  let sql = `
    SELECT 
      e.id_etudiant,
      e.nom,
      e.prenom,
      m.nom_cours,
      c.date_cours,
      CONCAT(TO_CHAR(c.heure_debut, 'HH24:MI'), ' - ', TO_CHAR(c.heure_fin, 'HH24:MI')) as creneau,
      g.nom_groupe
    FROM eappel ea
    JOIN etudiants e ON ea.id_etudiant = e.id_etudiant
    JOIN appel a ON ea.id_appel = a.id_appel
    JOIN cours c ON a.id_cours = c.id_cours
    JOIN matiere m ON c.id_matiere = m.id_matiere  -- ✅ Ajouté
    LEFT JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
    LEFT JOIN groupe g ON eg.id_groupe = g.id_groupe
    WHERE ea.presence = 'absent' AND c.date_cours BETWEEN $1 AND $2
  `;
  
  const params = [dateDebut, dateFin];
  
  if (idGroupe) {
    sql += ` AND g.id_groupe = $${params.length + 1}`;
    params.push(idGroupe);
  }
  
  if (idEtudiant) {
    sql += ` AND e.id_etudiant = $${params.length + 1}`;
    params.push(idEtudiant);
  }
  
  sql += ` ORDER BY c.date_cours, e.nom`;
  
  const { rows } = await query(sql, params);
  return rows;
}



/**
 * US33 - Historique complet d'un étudiant
 */
async function getHistoriqueEtudiant(idEtudiant) {
  const sql = `
    SELECT 
      c.id_cours,
      m.nom_cours,
      c.date_cours,
      TO_CHAR(c.heure_debut, 'HH24:MI') AS heure_debut,
      TO_CHAR(c.heure_fin, 'HH24:MI') AS heure_fin,
      ea.presence,
      u.nom as enseignant_nom,
      u.prenom as enseignant_prenom,
      a.date_appel
    FROM eappel ea
    JOIN appel a ON ea.id_appel = a.id_appel
    JOIN cours c ON a.id_cours = c.id_cours
    JOIN matiere m ON c.id_matiere = m.id_matiere
    LEFT JOIN utilisateurs u ON c.id_enseignant = u.id_utilisateur
    WHERE ea.id_etudiant = $1
    ORDER BY c.date_cours DESC, heure_debut DESC
  `;
  const { rows } = await query(sql, [idEtudiant]);
  return rows;
}

/**
 * US34 - Filtres dynamiques (SANS DOUBLONS - Filtrage côté backend)
 * Seuls les appels validés sont pris en compte pour la scolarité
 * Filtre par promotion de l'utilisateur scolarité connecté
 */
async function getAbsencesFiltered(filters = {}, userPromotion = null) {
  const { idGroupe, idEnseignant, idMatiere, dateDebut, dateFin } = filters;
  
  let sql = `
    SELECT 
      e.id_etudiant,
      e.nom,
      e.prenom,
      e.photo,
      c.id_cours,
      m.nom_cours,
      c.date_cours,
      TO_CHAR(c.heure_debut, 'HH24:MI') AS heure_debut,
      TO_CHAR(c.heure_fin, 'HH24:MI') AS heure_fin,
      g.nom_groupe,
      u.nom as enseignant_nom,
      u.prenom as enseignant_prenom,
      a.id_appel,
      ea.presence,
      ea.minutes_retard
    FROM eappel ea
    JOIN etudiants e ON ea.id_etudiant = e.id_etudiant
    JOIN appel a ON ea.id_appel = a.id_appel
    JOIN cours c ON a.id_cours = c.id_cours
    JOIN matiere m ON c.id_matiere = m.id_matiere
    JOIN groupe g ON c.id_groupe = g.id_groupe
    LEFT JOIN utilisateurs u ON c.id_enseignant = u.id_utilisateur
    WHERE ea.presence IN ('absent', 'retard') AND a.statut = 'valide'
  `;
  
  const params = [];
  
  // Filtre par promotion de la scolarité connectée
  if (userPromotion) {
    sql += ` AND g.promotion = $${params.length + 1}`;
    params.push(userPromotion);
  }
  
  if (idGroupe) {
    sql += ` AND c.id_groupe = $${params.length + 1}`;
    params.push(idGroupe);
  }
  
  if (idEnseignant) {
    sql += ` AND c.id_enseignant = $${params.length + 1}`;
    params.push(idEnseignant);
  }

  if (idMatiere) {
    sql += ` AND m.id_matiere = $${params.length + 1}`;
    params.push(idMatiere);
  }
  
  if (dateDebut && dateFin) {
    sql += ` AND c.date_cours BETWEEN $${params.length + 1} AND $${params.length + 2}`;
    params.push(dateDebut, dateFin);
  }
  
  sql += ` ORDER BY c.date_cours DESC, e.nom, e.prenom`;
  
  const { rows } = await query(sql, params);
  return rows;
}



/**
 * US33 - Recherche étudiant (filtrée par promotion)
 */
async function searchEtudiants(searchTerm, userPromotion = null) {
  let sql = `
    SELECT 
      e.id_etudiant,
      e.nom,
      e.prenom,
      e.photo,
      STRING_AGG(DISTINCT g.nom_groupe, ', ' ORDER BY g.nom_groupe) as groupes,
      COUNT(DISTINCT CASE WHEN ea.presence = 'absent' THEN ea.id_eappel END) as nb_absences_total
    FROM etudiants e
    LEFT JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
    LEFT JOIN groupe g ON eg.id_groupe = g.id_groupe
    LEFT JOIN eappel ea ON e.id_etudiant = ea.id_etudiant
    WHERE (LOWER(e.nom) LIKE LOWER($1) OR LOWER(e.prenom) LIKE LOWER($1))
  `;
  
  const params = [`%${searchTerm}%`];
  
  // Filtre par promotion de la scolarité connectée
  if (userPromotion) {
    sql += ` AND g.promotion = $2`;
    params.push(userPromotion);
  }
  
  sql += `
    GROUP BY e.id_etudiant, e.nom, e.prenom, e.photo
    ORDER BY e.nom, e.prenom
  `;
  
  const { rows } = await query(sql, params);
  return rows;
}

/**
 * US33 - Historique complet d'un étudiant (avec vérification promotion)
 */
async function getHistoriqueEtudiant(idEtudiant, userPromotion = null) {
  // D'abord vérifier que l'étudiant appartient à la promotion de la scolarité
  if (userPromotion) {
    const checkSql = `
      SELECT 1 FROM etudiants e
      JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
      JOIN groupe g ON eg.id_groupe = g.id_groupe
      WHERE e.id_etudiant = $1 AND g.promotion = $2
      LIMIT 1
    `;
    const { rows: checkRows } = await query(checkSql, [idEtudiant, userPromotion]);
    if (checkRows.length === 0) {
      return null; // Étudiant non autorisé pour cette scolarité
    }
  }
  
  const sql = `
    SELECT 
      c.id_cours,
      m.nom_cours,
      c.date_cours,
      TO_CHAR(c.heure_debut, 'HH24:MI') AS heure_debut,
      TO_CHAR(c.heure_fin, 'HH24:MI') AS heure_fin,
      ea.presence,
      ea.minutes_retard,
      u.nom as enseignant_nom,
      u.prenom as enseignant_prenom,
      a.date_appel
    FROM eappel ea
    JOIN appel a ON ea.id_appel = a.id_appel
    JOIN cours c ON a.id_cours = c.id_cours
    JOIN matiere m ON c.id_matiere = m.id_matiere
    LEFT JOIN utilisateurs u ON c.id_enseignant = u.id_utilisateur
    WHERE ea.id_etudiant = $1
    ORDER BY c.date_cours DESC, heure_debut DESC
  `;
  const { rows } = await query(sql, [idEtudiant]);
  return rows;
}

/**
 * US35 - Récupérer un appel pour édition
 */
async function getAppelDetails(idAppel) {
  const sql = `
    SELECT 
      a.id_appel,
      a.id_cours,
      a.date_appel,
      a.statut,
      m.nom_cours,
      c.date_cours,
      TO_CHAR(c.heure_debut, 'HH24:MI') AS heure_debut,
      TO_CHAR(c.heure_fin, 'HH24:MI') AS heure_fin,
      json_agg(
        json_build_object(
          'id_etudiant', e.id_etudiant,
          'nom', e.nom,
          'prenom', e.prenom,
          'photo', e.photo,
          'presence', ea.presence,
          'minutes_retard', ea.minutes_retard
        ) ORDER BY e.nom, e.prenom
      ) as etudiants
    FROM appel a
    JOIN cours c ON a.id_cours = c.id_cours
    JOIN matiere m ON c.id_matiere = m.id_matiere
    LEFT JOIN eappel ea ON a.id_appel = ea.id_appel
    LEFT JOIN etudiants e ON ea.id_etudiant = e.id_etudiant
    WHERE a.id_appel = $1
    GROUP BY a.id_appel, c.id_cours, m.nom_cours, c.date_cours, c.heure_debut, c.heure_fin
  `;
  const { rows } = await query(sql, [idAppel]);
  return rows[0];
}



/**
 * US35 - Corriger un appel
 */
async function updateAppel(idAppel, presences) {
  const { getClient } = require('../middleware/connexion_db');
  const client = await getClient();
  
  try {
    await client.query('BEGIN');
    
    // Supprimer les anciennes présences
    await client.query('DELETE FROM eappel WHERE id_appel = $1', [idAppel]);
    
    // Réinsérer les nouvelles présences
    for (const p of presences) {
      const minutesRetard = p.presence === 'retard' ? (p.minutes_retard || null) : null;
      await client.query(
        'INSERT INTO eappel (id_appel, id_etudiant, presence, minutes_retard) VALUES ($1, $2, $3, $4)',
        [idAppel, p.id_etudiant, p.presence, minutesRetard]
      );
    }
    
    // Mettre à jour la date de modification
    await client.query(
      'UPDATE appel SET date_appel = NOW() WHERE id_appel = $1',
      [idAppel]
    );
    
    await client.query('COMMIT');
    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Listes pour filtres
 */
async function getAllGroupes(userPromotion = null) {
  let sql = 'SELECT * FROM groupe';
  const params = [];
  
  if (userPromotion) {
    sql += ' WHERE promotion = $1';
    params.push(userPromotion);
  }
  
  sql += ' ORDER BY nom_groupe';
  
  const { rows } = await query(sql, params);
  return rows;
}

async function getAllEnseignants() {
  const sql = `
    SELECT id_utilisateur, nom, prenom 
    FROM utilisateurs 
    WHERE role = 'enseignant' 
    ORDER BY nom, prenom
  `;
  const { rows } = await query(sql);
  return rows;
}

async function getAllCours() {
  const sql = `
    SELECT DISTINCT m.id_matiere, m.nom_cours
    FROM cours c
    JOIN matiere m ON c.id_matiere = m.id_matiere
    ORDER BY m.nom_cours
  `;
  const { rows } = await query(sql);
  return rows;
}


/**
 * wissal- Créer un nouvel appel avec présences/absences
 */
async function createAppel(idCours, presences) {
  const { getClient } = require('../middleware/connexion_db');
  const client = await getClient();
  
  try {
    console.log(`📝 Début création appel - Cours: ${idCours}, Presences: ${presences.length}`);
    await client.query('BEGIN');
    
    // 1. Récupérer les infos du cours
    console.log(`🔍 Recherche du cours ${idCours}...`);
    const coursResult = await client.query(
      'SELECT id_enseignant, date_cours FROM cours WHERE id_cours = $1',
      [idCours]
    );
    
    if (coursResult.rows.length === 0) {
      throw new Error('Cours non trouvé');
    }
    
    const { id_enseignant } = coursResult.rows[0];
    console.log(`✅ Cours trouvé - Enseignant: ${id_enseignant}`);
    
    // 2. Créer une nouvelle entrée appel
    console.log(`➕ Création appel...`);
    const appelResult = await client.query(
      `INSERT INTO appel (id_cours, date_appel) 
       VALUES ($1, NOW()) 
       RETURNING id_appel`,
      [idCours]
    );
    
    const idAppel = appelResult.rows[0].id_appel;
    console.log(`✅ Appel créé avec ID: ${idAppel}`);
    
    // 3. Insérer les présences/absences pour chaque étudiant
    console.log(`📚 Insertion de ${presences.length} présences...`);
    let nbPresents = 0;
    let nbAbsents = 0;
    let nbRetards = 0;
    
    // Mapping des valeurs du frontend vers la BD
    const mapPresence = (value) => {
      if (value === 'P') return 'present';
      if (value === 'A') return 'absent';
      if (value === 'R') return 'retard';
      return value; // fallback
    };
    
    // Valider les valeurs autorisées avant insertion pour éviter les erreurs de contrainte
    const allowedValues = new Set(['present', 'absent', 'retard']);
    for (const p of presences) {
      const mapped = mapPresence(p.presence);
      if (!allowedValues.has(mapped)) {
        throw new Error(`Valeur de presence invalide pour l\'étudiant ${p.id_etudiant} : ${p.presence} -> ${mapped}`);
      }
    }
    
    for (const p of presences) {
      const presenceValue = mapPresence(p.presence);
      const minutesRetard = presenceValue === 'retard' ? (p.minutes_retard || null) : null;
      console.log(`  - Etudiant ${p.id_etudiant}: ${p.presence} → ${presenceValue}${minutesRetard ? ` (${minutesRetard} min)` : ''}`);
      await client.query(
        `INSERT INTO eappel (id_appel, id_etudiant, presence, minutes_retard) 
         VALUES ($1, $2, $3, $4)`,
        [idAppel, p.id_etudiant, presenceValue, minutesRetard]
      );
      if (p.presence === 'P') nbPresents++;
      else if (p.presence === 'A') nbAbsents++;
      else if (p.presence === 'R') nbRetards++;
    }
    
    await client.query('COMMIT');
    
    console.log(`✅ Appel créé avec succès: ID=${idAppel}, Cours=${idCours}, Présents=${nbPresents}, Absents=${nbAbsents}, Retards=${nbRetards}`);
    return { 
      id_appel: idAppel, 
      message: 'Appel enregistré avec succès',
      presents: nbPresents,
      absents: nbAbsents,
      retards: nbRetards
    };
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Erreur création appel:', error.message);
    console.error('❌ Stack trace:', error.stack);
    // Si la contrainte de vérification de la colonne presence échoue, renvoyer une erreur plus lisible
    if (error && error.code === '23514') {
      throw new Error('Valeur de presence non autorisée par la base de données. Détails: ' + (error.detail || error.message));
    }
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Récupérer les étudiants d'un cours/groupe pour la prise d'appel
 */
async function getEtudiantsByCours(idCours) {
  // Récupérer l'id_groupe du cours puis les étudiants liés à ce groupe
  try {
    const resCours = await query('SELECT id_groupe FROM cours WHERE id_cours = $1', [idCours]);
    if (resCours.rows.length === 0) {
      // Si le cours n'existe pas, renvoyer tableau vide
      console.log(`⚠️ Cours ${idCours} introuvable`);
      return [];
    }
    const idGroupe = resCours.rows[0].id_groupe;
    if (!idGroupe) {
      // Si aucun groupe associé, retourner tous les étudiants (fallback)
      const all = await query(`SELECT id_etudiant, nom, prenom, photo FROM etudiants ORDER BY nom, prenom`);
      return all.rows;
    }

    const sql = `
      SELECT e.id_etudiant, e.nom, e.prenom, e.photo
      FROM etudiants e
      JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
      WHERE eg.id_groupe = $1
      ORDER BY e.nom, e.prenom
    `;
    const { rows } = await query(sql, [idGroupe]);
    console.log(`📚 Étudiants récupérés pour cours ${idCours} (groupe ${idGroupe}): ${rows.length} étudiants`);
    return rows;
  } catch (error) {
    console.error('Erreur getEtudiantsByCours :', error.message);
    throw error;
  }
}

module.exports = {
  getAbsentsByCours,
  getAbsencesWeek,
  getHistoriqueEtudiant,
  getAbsencesFiltered,
  searchEtudiants,
  getAppelDetails,
  updateAppel,
  getAllGroupes,
  getAllEnseignants,
  getAllCours,
  createAppel,
  getEtudiantsByCours,
};