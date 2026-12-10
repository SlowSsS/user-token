const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const fs = require('node:fs');

let dbInstance = null;

/**
 * Inicializa y devuelve la instancia de la base de datos SQLite.
 * Crea las tablas 'users' y 'tokens' si no existen.
 */
function getDatabase() {
  try {
    if (dbInstance) {
      return dbInstance;
    }

    const dbPath = process.env.DB_PATH || path.resolve(__dirname, '../../database.sqlite');
    const dbDir = path.dirname(dbPath);

    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    const db = new DatabaseSync(dbPath);

    // Habilitar claves foráneas y WAL mode para mejor concurrencia
    db.exec('PRAGMA foreign_keys = ON;');

    // Crear tabla users
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL COLLATE NOCASE,
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Crear tabla tokens
    db.exec(`
      CREATE TABLE IF NOT EXISTS tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        token TEXT UNIQUE NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    // Crear índices
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_tokens_token ON tokens(token);
      CREATE INDEX IF NOT EXISTS idx_tokens_user_id ON tokens(user_id);
    `);

    dbInstance = db;
    return dbInstance;
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error.message);
    throw new Error('No se pudo inicializar la base de datos: ' + error.message);
  }
}

module.exports = {
  getDatabase
};
