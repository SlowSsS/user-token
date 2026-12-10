const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * Controlador de usuarios
 */
class UserController {
  /**
   * Obtener una lista de los 10 primeros usuarios
   * GET /api/users
   */
  static async getFirst10Users(req, res) {
    try {
      const users = User.getFirst10();
      return sendSuccess(
        res,
        'Lista de los 10 primeros usuarios obtenida con éxito.',
        users,
        200
      );
    } catch (error) {
      return sendError(
        res,
        'Error al obtener los usuarios: ' + error.message,
        null,
        500
      );
    }
  }

  /**
   * Crear usuario hasheando la contraseña
   * POST /api/users
   */
  static async createUser(req, res) {
    try {
      const { name, email, password } = req.body || {};

      // Validaciones básicas de entrada
      if (!name || typeof name !== 'string' || !name.trim()) {
        return sendError(res, 'El campo "name" es obligatorio.', null, 400);
      }

      if (!email || typeof email !== 'string' || !email.trim()) {
        return sendError(res, 'El campo "email" es obligatorio.', null, 400);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return sendError(res, 'El formato de correo electrónico no es válido.', null, 400);
      }

      if (!password || typeof password !== 'string' || password.length < 4) {
        return sendError(
          res,
          'El campo "password" es obligatorio y debe tener al menos 4 caracteres.',
          null,
          400
        );
      }

      const existingUser = User.findByEmail(email);
      if (existingUser) {
        return sendError(
          res,
          'El correo electrónico ya se encuentra registrado.',
          null,
          409
        );
      }

      const newUser = await User.create({ name, email, password });

      return sendSuccess(
        res,
        'Usuario creado exitosamente con contraseña hasheada.',
        newUser,
        201
      );
    } catch (error) {
      return sendError(
        res,
        'Error al registrar el usuario: ' + error.message,
        null,
        500
      );
    }
  }

  /**
   * Actualizar el campo name pasándole el token y el nuevo name
   * PUT /api/users/name
   */
  static async updateName(req, res) {
    try {
      const { name, newName } = req.body || {};
      const targetName = name || newName;

      if (!targetName || typeof targetName !== 'string' || !targetName.trim()) {
        return sendError(
          res,
          'Debes proporcionar un nuevo valor válido en el campo "name".',
          null,
          400
        );
      }

      // El usuario autenticado viene inyectado desde el middleware
      const userId = req.user.id;
      const updatedUser = User.updateName(userId, targetName);

      return sendSuccess(
        res,
        'Campo "name" actualizado exitosamente.',
        updatedUser,
        200
      );
    } catch (error) {
      return sendError(
        res,
        'Error al actualizar el nombre del usuario: ' + error.message,
        null,
        500
      );
    }
  }
}

module.exports = UserController;
