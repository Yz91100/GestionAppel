# Diagramme de Cas d'Usage UML - Système de Gestion de Présence

Ce document décrit les cas d'usage du système de gestion de présence pour les différents acteurs.

## Format PlantUML

Le fichier `use-case-diagram.puml` contient le diagramme au format PlantUML. Pour le visualiser :

1. **En ligne** : Utilisez [PlantUML Web Server](http://www.plantuml.com/plantuml/uml/)
2. **Localement** : Installez PlantUML et utilisez un plugin pour votre éditeur
3. **VS Code** : Installez l'extension "PlantUML"

## Format Mermaid (Alternative)

Vous pouvez également visualiser le diagramme ci-dessous avec un visualiseur Mermaid :

```mermaid
graph TB
    subgraph "Acteurs"
        E[Enseignant]
        S[Scolarité]
    end
    
    subgraph "Authentification"
        UC1[Se connecter]
        UC2[Demander réinitialisation mot de passe]
        UC3[Réinitialiser mot de passe]
        UC4[Changer mot de passe]
        UC24[Demander modification mot de passe à la scolarité]
    end
    
    subgraph "Gestion des Appels"
        UC5[Voir mes cours]
        UC6[Sélectionner mode d'appel]
        UC7[Faire l'appel mode liste]
        UC8[Faire l'appel mode profil]
        UC9[Enregistrer présences/absences]
    end
    
    subgraph "Gestion des Absences"
        UC10[Voir liste absents d'un cours]
        UC11[Voir récapitulatif semaine]
        UC12[Voir historique étudiant]
        UC13[Rechercher un étudiant]
        UC14[Filtrer les absences]
        UC15[Voir détails d'un appel]
        UC16[Corriger un appel]
    end
    
    subgraph "Gestion des Utilisateurs"
        UC17[Voir tous les utilisateurs]
        UC18[Créer un utilisateur]
        UC19[Supprimer un utilisateur]
        UC20[Modifier mot de passe utilisateur]
    end
    
    subgraph "Consultation"
        UC21[Voir liste des étudiants]
        UC22[Voir détails d'un étudiant]
    end
    
    E --> UC1
    E --> UC2
    E --> UC3
    E --> UC4
    E --> UC24
    E --> UC5
    E --> UC6
    E --> UC7
    E --> UC8
    E --> UC9
    
    S --> UC1
    S --> UC2
    S --> UC3
    S --> UC4
    S --> UC10
    S --> UC11
    S --> UC12
    S --> UC13
    S --> UC14
    S --> UC15
    S --> UC16
    S --> UC17
    S --> UC18
    S --> UC19
    S --> UC20
    S --> UC21
    S --> UC22
    
    UC6 --> UC7
    UC6 --> UC8
    UC7 --> UC9
    UC8 --> UC9
    UC15 --> UC16
    UC24 --> UC20
```

## Description des Cas d'Usage

### Authentification

- **Se connecter** : Seuls les Enseignants et la Scolarité peuvent se connecter au système
- **Demander réinitialisation mot de passe** : Permet de demander un email de réinitialisation (disponible pour Enseignant et Scolarité)
- **Réinitialiser mot de passe** : Réinitialisation via token reçu par email (disponible pour Enseignant et Scolarité)
- **Changer mot de passe** : Changement de mot de passe pour utilisateur authentifié
- **Demander modification mot de passe à la scolarité** : L'enseignant peut demander à la scolarité de modifier son mot de passe en cas d'oubli

### Gestion des Appels (Enseignant)

- **Voir mes cours** : Liste des cours assignés à l'enseignant
- **Sélectionner mode d'appel** : Choix entre mode liste ou mode profil/trombinoscope
- **Faire l'appel (mode liste)** : Appel avec liste des étudiants pour un cours donné
- **Faire l'appel (mode profil)** : Appel avec photos des étudiants (trombinoscope) pour un cours donné
- **Enregistrer les présences/absences** : Sauvegarde des présences, absences et retards des étudiants pour le cours

### Gestion des Absences (Scolarité)

- **Voir liste des absents d'un cours** : Liste des étudiants absents pour un cours spécifique (US30)
- **Voir récapitulatif semaine** : Récapitulatif des absences sur une période (US31)
- **Voir historique étudiant** : Historique complet des absences d'un étudiant (US33)
- **Rechercher un étudiant** : Recherche d'étudiants par nom/prénom (US33)
- **Filtrer les absences** : Filtrage des absences selon différents critères (groupe, enseignant, dates, cours, etc.) pour vérifier et analyser les données (US34)
- **Voir détails d'un appel** : Détails complets d'un appel effectué par un enseignant (US35)
- **Corriger un appel** : Correction des erreurs dans les appels déjà effectués (ex: retard inattendu alors que le professeur a validé l'absence comme définitive) (US35)

### Gestion des Utilisateurs (Scolarité uniquement)

- **Voir tous les utilisateurs** : Liste de tous les utilisateurs du système
- **Créer un utilisateur** : Ajout d'un nouvel utilisateur (enseignant, étudiant, scolarité)
- **Supprimer un utilisateur** : Suppression d'un utilisateur
- **Modifier mot de passe utilisateur** : Modification du mot de passe d'un utilisateur

### Consultation

- **Voir liste des étudiants** : Liste de tous les étudiants du système
- **Voir détails d'un étudiant** : Informations détaillées d'un étudiant

## Permissions par Rôle

### Enseignant
- Authentification (connexion au système)
- **Gestion du mot de passe** :
  - Demander réinitialisation de mot de passe (via email)
  - Réinitialiser son mot de passe (via token reçu par email)
  - Changer son mot de passe (quand connecté)
  - Demander à la scolarité de modifier son mot de passe (en cas d'oubli)
- Voir ses cours assignés
- Faire l'appel de présence pour ses cours (enregistrer les absences des étudiants)
- Choisir entre mode liste ou mode profil/trombinoscope pour l'appel
- Enregistrer les présences, absences et retards

### Scolarité (Administration de l'école)
- Authentification (connexion au système)
- **Gestion du mot de passe** :
  - Demander réinitialisation de mot de passe (via email)
  - Réinitialiser son mot de passe (via token reçu par email)
  - Changer son mot de passe (quand connecté)
- **Vérification des absences** : Consulter et analyser les absences selon différents filtres (groupe, enseignant, dates, cours, etc.)
- **Correction des appels** : Corriger les erreurs dans les appels déjà effectués par les enseignants (ex: cas où un retard inattendu survient alors que le professeur a validé l'absence)
- **Gestion des utilisateurs** :
  - Gestion complète des utilisateurs (création, suppression, modification)
  - Modifier le mot de passe d'un utilisateur (notamment pour répondre aux demandes des enseignants en cas d'oubli)
- Consultation de tous les appels et statistiques
- Accès à toutes les fonctionnalités de consultation et de rapport

**Note importante** : Les étudiants ne peuvent pas se connecter au système. Seuls les Enseignants et la Scolarité ont accès à l'application.

