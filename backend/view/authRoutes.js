const express = require('express');
const { handleLogin } = require('../controller/authController');

const router = express.Router();

// Login: email + mdp dans le body JSON
router.post('/api/login', handleLogin);

module.exports = router;


