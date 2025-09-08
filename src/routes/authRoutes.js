const express = require('express');
const { register, login, protectedResource, logout } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Rutas públicas (no requieren autenticación)
router.post('/register', register);
router.post('/login', login);

// Rutas protegidas (requieren autenticación)
router.get('/protected-resource', authMiddleware, protectedResource);
router.post('/logout', authMiddleware, logout);

module.exports = router;