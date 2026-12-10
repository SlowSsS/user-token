const bcrypt = require('bcryptjs');
const { getDatabase } = require('../config/database');

class User {
  /**
   * Hashea una contraseña usando bcrypt
   * @param {string} plainPassword 
   * @returns {Promise<string>}
   */
  static async hashPassword(plainPassword) {
    try {
      const saltRounds = 10;
      return await bcrypt.hash(plainPassword, saltRounds);
    } catch (error) {
      throw new Error('Error al hashear la contraseña: ' + error.message);
    }
  }

  /**
   * Compara una contraseña en texto plano con el hash almacenado
   * @param {string} plainPassword 
   * @param {string} hashedPassword 
   * @returns {Promise<boolean>}
   */
  static async comparePassword(plainPassword, hashedPassword) {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (error) {
      throw new Error('Error al verificar la contraseña: ' + error.message);
    }
  }

  /**
   * Obtiene la lista de los 10 primeros usuarios registrados (excluyendo la contraseña)
   * @returns {Array<Object>}
   */
  static getFirst10() {
    try {
      const db = getDatabase();
      const statement = db.prepare(`
        SELECT id, name, email, created_at, updated_at 
        FROM users 
        ORDER BY id ASC 
        LIMIT 10
      `);
      return statement.all();
    } catch (error) {
      throw new Error('Error al obtener los 10 primeros usuarios: ' + error.message);
    }
  }

  /**
   * Busca un usuario por correo electrónico (incluye hash de contraseña para validación)
   * @param {string} email 
   * @returns {Object|null}
   */
  static findByEmail(email) {
    try {
      const db = getDatabase();
      const statement = db.prepare(`
        SELECT id, name, email, password, created_at, updated_at 
        FROM users 
        WHERE email = ?
      `);
      const user = statement.get(email.trim().toLowerCase());
      return user || null;
    } catch (error) {
      throw new Error('Error al buscar usuario por email: ' + error.message);
    }
  }

  /**
   * Busca un usuario por su ID (sin devolver la contraseña)
   * @param {number} id 
   * @returns {Object|null}
   */
  static findById(id) {
    try {
      const db = getDatabase();
      const statement = db.prepare(`
        SELECT id, name, email, created_at, updated_at 
        FROM users 
        WHERE id = ?
      `);
      const user = statement.get(id);
      return user || null;
    } catch (error) {
      throw new Error('Error al buscar usuario por ID: ' + error.message);
    }
  }

  /**
   * Crea un nuevo usuario hasheando previamente la contraseña
   * @param {Object} userData
   * @param {string} userData.name
   * @param {string} userData.email
   * @param {string} userData.password
   * @returns {Promise<Object>}
   */
  static async create({ name, email, password }) {
    try {
      const db = getDatabase();
      const hashedPassword = await this.hashPassword(password);
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = name.trim();

      const statement = db.prepare(`
        INSERT INTO users (name, email, password, created_at, updated_at) 
        VALUES (?, ?, ?, datetime('now'), datetime('now'))
      `);

      const result = statement.run(cleanName, cleanEmail, hashedPassword);
      const createdUser = this.findById(Number(result.lastInsertRowid));
      return createdUser;
    } catch (error) {
      if (error.message.includes('UNIQUE constraint failed: users.email')) {
        throw new Error('El correo electrónico ya se encuentra registrado.');
      }
      throw new Error('Error al crear el usuario: ' + error.message);
    }
  }

  /**
   * Actualiza el campo 'name' de un usuario por su ID
   * @param {number} id 
   * @param {string} newName 
   * @returns {Object}
   */
  static updateName(id, newName) {
    try {
      const db = getDatabase();
      const cleanName = newName.trim();

      const statement = db.prepare(`
        UPDATE users 
        SET name = ?, updated_at = datetime('now') 
        WHERE id = ?
      `);

      const result = statement.run(cleanName, id);

      if (result.changes === 0) {
        throw new Error('No se encontró ningún usuario con el ID especificado.');
      }

      return this.findById(id);
    } catch (error) {
      throw new Error('Error al actualizar el nombre del usuario: ' + error.message);
    }
  }
}

module.exports = User;
