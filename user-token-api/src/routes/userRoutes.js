const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authenticateToken } = require('../middlewares/authMiddleware');

/**
 * Rutas de Usuarios
 */

// 1. Obtener una lista de los 10 primeros usuarios
router.get('/', UserController.getFirst10Users);

// 2. Crear usuario hasheando la contraseña
router.post('/', UserController.createUser);

// 4. Actualizar el campo name pasándole el token y el nuevo name
router.put('/name', authenticateToken, UserController.updateName);
router.patch('/name', authenticateToken, UserController.updateName);

module.exports = router;
