const express = require('express');
const router = express.Router();
const userRoutes = require('./userRoutes');
const authRoutes = require('./authRoutes');
const UserController = require('../controllers/userController');
const AuthController = require('../controllers/authController');
const { sendSuccess } = require('../utils/response');

// Estado del servicio
router.get('/health', (req, res) => {
  try {
    return sendSuccess(res, 'API en funcionamiento correctamente', {
      timestamp: new Date().toISOString(),
      service: 'user-token-api'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message, data: null });
  }
});

// Rutas agrupadas
router.use('/users', userRoutes);
router.use('/auth', authRoutes);

// Alias directos para comodidad del consumidor
router.post('/login', AuthController.login);
router.post('/register', UserController.createUser);

module.exports = router;
