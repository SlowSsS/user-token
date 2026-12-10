/**
 * Utilidades para estandarizar las respuestas de la API
 * Formato unificado: { success, message, data }
 */

const formatResponse = (success, message, data = null) => {
  return {
    success: Boolean(success),
    message: String(message),
    data: data !== undefined ? data : null
  };
};

const sendSuccess = (res, message, data = null, statusCode = 200) => {
  try {
    return res.status(statusCode).json(formatResponse(true, message, data));
  } catch (error) {
    return res.status(500).json(formatResponse(false, 'Error al enviar respuesta de éxito: ' + error.message, null));
  }
};

const sendError = (res, message, data = null, statusCode = 500) => {
  try {
    return res.status(statusCode).json(formatResponse(false, message, data));
  } catch (error) {
    return res.status(500).json(formatResponse(false, 'Error interno del servidor: ' + error.message, null));
  }
};

module.exports = {
  formatResponse,
  sendSuccess,
  sendError
};
