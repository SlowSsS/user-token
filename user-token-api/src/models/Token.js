const crypto = require('node:crypto');
const { getDatabase } = require('../config/database');

class Token {
  /**
   * Genera una cadena aleatoria criptográficamente segura para el token
   * @returns {string}
   */
  static generateTokenString() {
    try {
      return crypto.randomBytes(32).toString('hex');
    } catch (error) {
      throw new Error('Error al generar la cadena de token: ' + error.message);
    }
  }

  /**
   * Crea y almacena un nuevo token de sesión para un usuario
   * @param {Object} tokenData
   * @param {number} tokenData.userId
   * @param {number} [tokenData.hoursValid=24]
   * @returns {Object}
   */
  static create({ userId, hoursValid = 24 }) {
    try {
      const db = getDatabase();
      const tokenString = this.generateTokenString();

      // Calcular fecha de expiración
      const expirationDate = new Date(Date.now() + hoursValid * 3600 * 1000);
      const expiresAtIso = expirationDate.toISOString();

      const statement = db.prepare(`
        INSERT INTO tokens (user_id, token, expires_at, created_at)
        VALUES (?, ?, ?, datetime('now'))
      `);

      const result = statement.run(userId, tokenString, expiresAtIso);

      const createdStatement = db.prepare(`
        SELECT id, user_id, token, expires_at, created_at 
        FROM tokens 
        WHERE id = ?
      `);

      return createdStatement.get(Number(result.lastInsertRowid));
    } catch (error) {
      throw new Error('Error al guardar el token de sesión: ' + error.message);
    }
  }

  /**
   * Busca un token válido (no expirado) en la base de datos
   * @param {string} tokenString 
   * @returns {Object|null}
   */
  static findValidToken(tokenString) {
    try {
      if (!tokenString || typeof tokenString !== 'string') {
        return null;
      }

      const db = getDatabase();
      const cleanToken = tokenString.trim();

      const statement = db.prepare(`
        SELECT 
          t.id AS token_id,
          t.token,
          t.expires_at,
          t.created_at AS token_created_at,
          u.id AS user_id,
          u.name AS user_name,
          u.email AS user_email
        FROM tokens t
        INNER JOIN users u ON t.user_id = u.id
        WHERE t.token = ?
      `);

      const tokenRow = statement.get(cleanToken);

      if (!tokenRow) {
        return null;
      }

      // Validar si el token ha expirado
      const expiresAt = new Date(tokenRow.expires_at);
      if (expiresAt < new Date()) {
        // Eliminar token expirado
        this.deleteByToken(cleanToken);
        return null;
      }

      return tokenRow;
    } catch (error) {
      throw new Error('Error al verificar el token: ' + error.message);
    }
  }

  /**
   * Elimina un token de sesión (cierre de sesión)
   * @param {string} tokenString 
   * @returns {boolean}
   */
  static deleteByToken(tokenString) {
    try {
      const db = getDatabase();
      const statement = db.prepare('DELETE FROM tokens WHERE token = ?');
      const result = statement.run(tokenString.trim());
      return result.changes > 0;
    } catch (error) {
      throw new Error('Error al eliminar el token: ' + error.message);
    }
  }

  /**
   * Elimina todos los tokens asociados a un usuario
   * @param {number} userId 
   * @returns {boolean}
   */
  static deleteByUserId(userId) {
    try {
      const db = getDatabase();
      const statement = db.prepare('DELETE FROM tokens WHERE user_id = ?');
      const result = statement.run(userId);
      return result.changes > 0;
    } catch (error) {
      throw new Error('Error al eliminar tokens de usuario: ' + error.message);
    }
  }
}

module.exports = Token;
