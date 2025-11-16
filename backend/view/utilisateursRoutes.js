const express = require('express');
const {
  afficherUtilisateurs,
  ajouterUtilisateur,
  supprimerUtilisateur,
  modifierMotDePasse,
} = require('../controller/utilisateursController');
const {
  verifierToken,
  verifierRoleScolarite,
  verifierRoleEnseignantOuScolarite,
} = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/getUsersAll:
 *   get:
 *     summary: Récupérer tous les utilisateurs (Scolarité uniquement)
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Utilisateur'
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès refusé - Rôle scolarité requis
 */
router.get('/getUsersAll', verifierToken, verifierRoleScolarite, afficherUtilisateurs);

/**
 * @swagger
 * /api/utilisateurs:
 *   post:
 *     summary: Créer un nouvel utilisateur (Scolarité uniquement)
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateUtilisateur'
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès
 *       400:
 *         description: Champs manquants
 *       403:
 *         description: Accès refusé - Rôle scolarité requis
 */
router.post('/utilisateurs', verifierToken, verifierRoleScolarite, ajouterUtilisateur);

/**
 * @swagger
 * /api/utilisateurs/{id}:
 *   delete:
 *     summary: Supprimer un utilisateur (Scolarité uniquement)
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'utilisateur à supprimer
 *     responses:
 *       200:
 *         description: Utilisateur supprimé avec succès
 *       404:
 *         description: Utilisateur introuvable
 *       403:
 *         description: Accès refusé - Rôle scolarité requis
 */
router.delete('/utilisateurs/:id', verifierToken, verifierRoleScolarite, supprimerUtilisateur);

/**
 * @swagger
 * /api/utilisateurs/{id}/modifier-mdp:
 *   put:
 *     summary: Modifier le mot de passe d'un utilisateur
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l'utilisateur
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [ancien_mdp, nouveau_mdp]
 *             properties:
 *               ancien_mdp:
 *                 type: string
 *                 format: password
 *               nouveau_mdp:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Mot de passe modifié avec succès
 *       400:
 *         description: Paramètres manquants
 *       401:
 *         description: Ancien mot de passe incorrect
 *       403:
 *         description: Accès refusé
 *       404:
 *         description: Utilisateur introuvable
 */
router.put('/utilisateurs/:id/modifier-mdp', verifierToken, verifierRoleEnseignantOuScolarite, modifierMotDePasse);

module.exports = router;