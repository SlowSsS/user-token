require('dotenv').config();
const app = require('./app');
const { getDatabase } = require('./config/database');

const PORT = process.env.PORT || 3000;

function startServer() {
  try {
    // Inicializar base de datos y tablas
    getDatabase();
    console.log('✅ Base de datos SQLite inicializada correctamente.');

    app.listen(PORT, () => {
      console.log(`🚀 Servidor ejecutándose en el puerto http://localhost:${PORT}`);
      console.log(`📡 Endpoints disponibles en http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Error fatal al iniciar el servidor:', error.message);
    process.exit(1);
  }
}

startServer();
