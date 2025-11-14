const express = require('express');
const { handleLogin } = require('../controller/authController');

const router = express.Router();

router.post('/login', handleLogin);

module.exports = router;
