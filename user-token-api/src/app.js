const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes');
const { sendError, sendSuccess } = require('./utils/response');

const app = express();

try {
  // Middlewares globales
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Ruta raíz informativa
  app.get('/', (req, res) => {
    try {
      return sendSuccess(res, 'Bienvenido a la API de Usuarios y Tokens', {
        version: '1.0.0',
        endpoints: [
          { method: 'GET', path: '/api/users', description: 'Obtener los 10 primeros usuarios' },
          { method: 'POST', path: '/api/users', description: 'Crear usuario hasheando contraseña' },
          { method: 'POST', path: '/api/login', description: 'Iniciar sesión y generar token' },
          { method: 'PUT', path: '/api/users/name', description: 'Actualizar nombre con token' }
        ]
      });
    } catch (err) {
      return sendError(res, err.message, null, 500);
    }
  });

  // Montar rutas de la API bajo el prefijo /api
  app.use('/api', apiRoutes);

  // Manejador para rutas no encontradas (404) con formato unificado
  app.use((req, res) => {
    try {
      return sendError(
        res,
        `La ruta ${req.method} ${req.originalUrl} no fue encontrada en este servidor.`,
        null,
        404
      );
    } catch (err) {
      return res.status(500).json({ success: false, message: err.message, data: null });
    }
  });

  // Manejador global de errores inesperados (500) con formato unificado
  app.use((err, req, res, next) => {
    try {
      console.error('Error no controlado:', err);
      return sendError(
        res,
        'Ocurrió un error inesperado en el servidor: ' + (err.message || 'Error desconocido'),
        null,
        500
      );
    } catch (fatalError) {
      return res.status(500).json({
        success: false,
        message: 'Error crítico en el servidor.',
        data: null
      });
    }
  });
} catch (startupError) {
  console.error('Error al configurar la aplicación Express:', startupError);
}

module.exports = app;
