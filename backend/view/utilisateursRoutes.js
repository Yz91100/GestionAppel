const express = require('express');
const { handleGetUsersAll } = require('../controller/utilisateursController');

const router = express.Router();

// Endpoint MVC (Vue) pour lister tous les utilisateurs
router.get('/api/getUsersAll', handleGetUsersAll);

module.exports = router;


