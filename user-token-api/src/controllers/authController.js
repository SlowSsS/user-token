const User = require('../models/User');
const Token = require('../models/Token');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * Controlador de Autenticación
 */
class AuthController {
  /**
   * Iniciar sesión generando y devolviendo un token de sesión
   * POST /api/auth/login o POST /api/login
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body || {};

      if (!email || !password) {
        return sendError(
          res,
          'Se requieren los campos "email" y "password".',
          null,
          400
        );
      }

      // Buscar usuario en la base de datos
      const user = User.findByEmail(email);
      if (!user) {
        return sendError(
          res,
          'Credenciales inválidas. Comprueba el email y la contraseña.',
          null,
          401
        );
      }

      // Verificar la contraseña hasheada
      const isPasswordValid = await User.comparePassword(password, user.password);
      if (!isPasswordValid) {
        return sendError(
          res,
          'Credenciales inválidas. Comprueba el email y la contraseña.',
          null,
          401
        );
      }

      // Generar y almacenar el token de sesión en el modelo Token
      const tokenRecord = Token.create({ userId: user.id, hoursValid: 24 });

      // Responder con el token generado y los datos seguros del usuario
      return sendSuccess(
        res,
        'Inicio de sesión exitoso. Token de sesión generado.',
        {
          token: tokenRecord.token,
          expires_at: tokenRecord.expires_at,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            created_at: user.created_at
          }
        },
        200
      );
    } catch (error) {
      return sendError(
        res,
        'Error durante el inicio de sesión: ' + error.message,
        null,
        500
      );
    }
  }

  /**
   * Cierre de sesión (invalidación del token)
   * POST /api/auth/logout
   */
  static async logout(req, res) {
    try {
      const tokenString = req.sessionToken;
      if (tokenString) {
        Token.deleteByToken(tokenString);
      }

      return sendSuccess(
        res,
        'Sesión cerrada exitosamente.',
        null,
        200
      );
    } catch (error) {
      return sendError(
        res,
        'Error al cerrar la sesión: ' + error.message,
        null,
        500
      );
    }
  }
}

module.exports = AuthController;
