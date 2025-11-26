-- ============================================================================
-- SCRIPT DE CRÉATION DE LA BASE DE DONNÉES - GESTION D'APPEL
-- ============================================================================

-- Supprimer les tables si elles existent
DROP TABLE IF EXISTS eappel CASCADE;
DROP TABLE IF EXISTS appel CASCADE;
DROP TABLE IF EXISTS cours CASCADE;
DROP TABLE IF EXISTS e_groupe CASCADE;
DROP TABLE IF EXISTS etudiants CASCADE;
DROP TABLE IF EXISTS groupe CASCADE;
DROP TABLE IF EXISTS matiere CASCADE;
DROP TABLE IF EXISTS utilisateurs CASCADE;

-- ============================================================================
-- TABLES
-- ============================================================================

-- Table : matiere
CREATE TABLE matiere (
    id_matiere SERIAL PRIMARY KEY,
    nom_cours VARCHAR(100) NOT NULL UNIQUE
);

-- Table : groupe
CREATE TABLE groupe (
    id_groupe SERIAL PRIMARY KEY,
    nom_groupe VARCHAR(50) NOT NULL UNIQUE,
    type_groupe VARCHAR(20) CHECK (type_groupe IN ('promotion', 'td', 'tp')),
    promotion VARCHAR(10)
);

-- Table : etudiants
CREATE TABLE etudiants (
    id_etudiant SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    photo VARCHAR(255)
);

-- Table : e_groupe (N-1 avec etudiants ET N-1 avec groupe)
CREATE TABLE e_groupe (
    id_egroupe SERIAL PRIMARY KEY,
    id_etudiant INTEGER NOT NULL,
    id_groupe INTEGER NOT NULL,
    
    FOREIGN KEY (id_etudiant) REFERENCES etudiants(id_etudiant) ON DELETE CASCADE,
    FOREIGN KEY (id_groupe) REFERENCES groupe(id_groupe) ON DELETE CASCADE,
    UNIQUE(id_etudiant, id_groupe)
);

CREATE INDEX idx_e_groupe_etudiant ON e_groupe(id_etudiant);
CREATE INDEX idx_e_groupe_groupe ON e_groupe(id_groupe);

-- Table : utilisateurs
CREATE TABLE utilisateurs (
    id_utilisateur SERIAL PRIMARY KEY,
    login VARCHAR(50) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('scolarite', 'enseignant')),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    reset_token VARCHAR(255),
    reset_token_expiry TIMESTAMP
);

CREATE INDEX idx_utilisateurs_login ON utilisateurs(login);
CREATE INDEX idx_utilisateurs_role ON utilisateurs(role);

-- Table : cours (N-1 avec matiere, utilisateurs, groupe)
CREATE TABLE cours (
    id_cours SERIAL PRIMARY KEY,
    id_matiere INTEGER NOT NULL,
    id_enseignant INTEGER,
    id_salle VARCHAR(10),
    id_groupe INTEGER NOT NULL,
    date_cours DATE NOT NULL,
    heure_debut TIME NOT NULL,
    heure_fin TIME NOT NULL,
    notification_envoyee BOOLEAN DEFAULT FALSE,
    
    FOREIGN KEY (id_matiere) REFERENCES matiere(id_matiere) ON DELETE RESTRICT,
    FOREIGN KEY (id_enseignant) REFERENCES utilisateurs(id_utilisateur) ON DELETE SET NULL,
    FOREIGN KEY (id_groupe) REFERENCES groupe(id_groupe) ON DELETE CASCADE,
    
    CONSTRAINT check_horaires CHECK (heure_fin > heure_debut)
);

CREATE INDEX idx_cours_matiere ON cours(id_matiere);
CREATE INDEX idx_cours_enseignant ON cours(id_enseignant);
CREATE INDEX idx_cours_groupe ON cours(id_groupe);
CREATE INDEX idx_cours_date ON cours(date_cours);

-- Table : appel (1-1 avec cours)
CREATE TABLE appel (
    id_appel SERIAL PRIMARY KEY,
    id_cours INTEGER NOT NULL UNIQUE,
    date_appel TIMESTAMP DEFAULT NOW(),
    statut VARCHAR(20) DEFAULT 'en_cours' CHECK (statut IN ('en_cours', 'valide', 'annule')),
    
    FOREIGN KEY (id_cours) REFERENCES cours(id_cours) ON DELETE CASCADE
);

CREATE INDEX idx_appel_cours ON appel(id_cours);
CREATE INDEX idx_appel_statut ON appel(statut);

-- Table : eappel (N-1 avec etudiants ET N-1 avec appel)
CREATE TABLE eappel (
    id_eappel SERIAL PRIMARY KEY,
    id_etudiant INTEGER NOT NULL,
    id_appel INTEGER NOT NULL,
    presence VARCHAR(10) NOT NULL CHECK (presence IN ('present', 'absent', 'retard')),
    
    FOREIGN KEY (id_etudiant) REFERENCES etudiants(id_etudiant) ON DELETE CASCADE,
    FOREIGN KEY (id_appel) REFERENCES appel(id_appel) ON DELETE CASCADE,
    
    UNIQUE(id_etudiant, id_appel)
);

CREATE INDEX idx_eappel_etudiant ON eappel(id_etudiant);
CREATE INDEX idx_eappel_appel ON eappel(id_appel);
CREATE INDEX idx_eappel_presence ON eappel(presence);

-- ============================================================================
-- VUES
-- ============================================================================

CREATE OR REPLACE VIEW v_cours_details AS
SELECT 
    c.id_cours,
    m.nom_cours AS matiere,
    c.date_cours,
    c.heure_debut,
    c.heure_fin,
    c.id_salle AS salle,
    g.nom_groupe AS groupe,
    u.nom AS enseignant_nom,
    u.prenom AS enseignant_prenom,
    CONCAT(u.nom, ' ', u.prenom) AS enseignant_complet
FROM cours c
LEFT JOIN matiere m ON c.id_matiere = m.id_matiere
LEFT JOIN groupe g ON c.id_groupe = g.id_groupe
LEFT JOIN utilisateurs u ON c.id_enseignant = u.id_utilisateur;

CREATE OR REPLACE VIEW v_statistiques_presence AS
SELECT 
    e.id_etudiant,
    e.nom,
    e.prenom,
    COUNT(ea.id_eappel) AS total_appels,
    SUM(CASE WHEN ea.presence = 'present' THEN 1 ELSE 0 END) AS presents,
    SUM(CASE WHEN ea.presence = 'absent' THEN 1 ELSE 0 END) AS absents,
    SUM(CASE WHEN ea.presence = 'retard' THEN 1 ELSE 0 END) AS retards,
    ROUND(
        (SUM(CASE WHEN ea.presence = 'present' THEN 1 ELSE 0 END)::DECIMAL / 
         NULLIF(COUNT(ea.id_eappel), 0)) * 100, 2
    ) AS taux_presence
FROM etudiants e
LEFT JOIN eappel ea ON e.id_etudiant = ea.id_etudiant
GROUP BY e.id_etudiant, e.nom, e.prenom;

CREATE OR REPLACE VIEW v_etudiants_groupes AS
SELECT 
    e.id_etudiant,
    e.nom,
    e.prenom,
    g.id_groupe,
    g.nom_groupe,
    g.type_groupe,
    g.promotion
FROM etudiants e
INNER JOIN e_groupe eg ON e.id_etudiant = eg.id_etudiant
INNER JOIN groupe g ON eg.id_groupe = g.id_groupe
ORDER BY g.nom_groupe, e.nom, e.prenom;

-- ============================================================================
-- FONCTIONS
-- ============================================================================

CREATE OR REPLACE FUNCTION get_taux_presence_etudiant(p_id_etudiant INTEGER)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    v_taux DECIMAL(5,2);
BEGIN
    SELECT 
        ROUND(
            (SUM(CASE WHEN ea.presence = 'present' THEN 1 ELSE 0 END)::DECIMAL / 
             NULLIF(COUNT(ea.id_eappel), 0)) * 100, 2
        ) INTO v_taux
    FROM eappel ea
    WHERE ea.id_etudiant = p_id_etudiant;
    
    RETURN COALESCE(v_taux, 0);
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_nombre_etudiants_groupe(p_id_groupe INTEGER)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM e_groupe
    WHERE id_groupe = p_id_groupe;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

ALTER TABLE eappel ADD COLUMN IF NOT EXISTS minutes_retard INTEGER;

ALTER TABLE appel DROP CONSTRAINT IF EXISTS appel_statut_check;
ALTER TABLE appel ADD CONSTRAINT appel_statut_check CHECK (statut IN ('en_cours', 'valide', 'annule', 'expire'));
ALTER TABLE utilisateurs ADD COLUMN IF NOT EXISTS promotion VARCHAR(10);
SELECT 'Base de donnees creee avec succes !' AS message;