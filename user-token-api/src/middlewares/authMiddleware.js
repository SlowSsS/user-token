const Token = require('../models/Token');
const { sendError } = require('../utils/response');

/**
 * Middleware para validar el token de sesión.
 * Permite recibir el token en:
 * - Header Authorization: Bearer <token>
 * - Header 'token' o 'x-access-token'
 * - Body: req.body.token
 * - Query: req.query.token
 */
const authenticateToken = (req, res, next) => {
  try {
    let token = null;

    // 1. Extraer desde cabecera Authorization (Bearer <token> o <token>)
    if (req.headers.authorization) {
      const parts = req.headers.authorization.split(' ');
      if (parts.length === 2 && /^Bearer$/i.test(parts[0])) {
        token = parts[1];
      } else {
        token = req.headers.authorization;
      }
    }

    // 2. Extraer desde cabeceras alternativas
    if (!token && req.headers['token']) {
      token = req.headers['token'];
    }
    if (!token && req.headers['x-access-token']) {
      token = req.headers['x-access-token'];
    }

    // 3. Extraer desde el cuerpo de la petición (req.body.token)
    if (!token && req.body && req.body.token) {
      token = req.body.token;
    }

    // 4. Extraer desde la query string (req.query.token)
    if (!token && req.query && req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return sendError(
        res,
        'Acceso denegado: Se requiere un token de sesión en la cabecera (Authorization/token) o en el cuerpo.',
        null,
        401
      );
    }

    const tokenData = Token.findValidToken(token);

    if (!tokenData) {
      return sendError(
        res,
        'Token inválido o expirado. Por favor, inicia sesión nuevamente.',
        null,
        401
      );
    }

    // Inyectar datos en la petición para uso en controladores
    req.user = {
      id: tokenData.user_id,
      name: tokenData.user_name,
      email: tokenData.user_email
    };
    req.sessionToken = tokenData.token;

    next();
  } catch (error) {
    return sendError(
      res,
      'Error durante la autenticación del token: ' + error.message,
      null,
      500
    );
  }
};

module.exports = {
  authenticateToken
};
