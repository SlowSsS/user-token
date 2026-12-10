const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * Rutas de Autenticación
 */

// 3. Iniciar sesión generando y devolviendo un token de sesión
router.post('/login', AuthController.login);

// Cierre de sesión (opcional pero recomendado)
router.post('/logout', authenticateToken, AuthController.logout);

module.exports = router;
