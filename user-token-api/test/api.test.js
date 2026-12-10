/**
 * Script de prueba automatizado para verificar todos los requerimientos de la API
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// Usar una base de datos temporal en memoria o archivo temporal para pruebas
const testDbPath = path.resolve(__dirname, 'test.sqlite');
if (fs.existsSync(testDbPath)) {
  fs.unlinkSync(testDbPath);
}
process.env.DB_PATH = testDbPath;
process.env.PORT = '3001';

const app = require('../src/app');
const { getDatabase } = require('../src/config/database');
const User = require('../src/models/User');

function request(options, body = null) {
  return new Promise((resolve, reject) => {
    try {
      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            resolve({ status: res.statusCode, data: parsed, headers: res.headers });
          } catch (e) {
            resolve({ status: res.statusCode, raw: data, headers: res.headers });
          }
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      if (body) {
        req.write(JSON.stringify(body));
      }
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

async function runTests() {
  console.log('--- Iniciando Pruebas de la API ---');
  getDatabase();

  const server = app.listen(3001);

  try {
    // 1. Crear múltiples usuarios (más de 10 para probar el límite de 10)
    console.log('\n[TEST 1] Crear usuarios con contraseña hasheada');
    for (let i = 1; i <= 12; i++) {
      const res = await request(
        {
          hostname: 'localhost',
          port: 3001,
          path: '/api/users',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        },
        {
          name: `Usuario ${i}`,
          email: `user${i}@example.com`,
          password: `secretPass${i}`
        }
      );

      if (i === 1) {
        console.log('Respuesta creación usuario 1:', JSON.stringify(res.data, null, 2));
        if (!res.data.success || !res.data.data.id || res.data.data.password) {
          throw new Error('Fallo al crear usuario o la contraseña fue expuesta.');
        }
      }
    }
    console.log('✅ 12 usuarios creados correctamente. Contraseñas hasheadas en base de datos.');

    // Verificar en BD que la contraseña esté hasheada y no en texto plano
    const dbUser = User.findByEmail('user1@example.com');
    if (!dbUser.password.startsWith('$2a$') && !dbUser.password.startsWith('$2b$')) {
      throw new Error('La contraseña no está hasheada con bcrypt!');
    }
    console.log('✅ Contraseña en base de datos verificada con hash bcrypt:', dbUser.password);

    // 2. Obtener los 10 primeros usuarios
    console.log('\n[TEST 2] Obtener lista de los 10 primeros usuarios');
    const listRes = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/api/users',
      method: 'GET'
    });
    console.log('Cantidad de usuarios devueltos:', listRes.data.data.length);
    if (!listRes.data.success || listRes.data.data.length !== 10) {
      throw new Error(`Se esperaban exactamente 10 usuarios, se recibieron: ${listRes.data.data.length}`);
    }
    console.log('✅ Lista de 10 primeros usuarios obtenida correctamente con formato unificado.');

    // 3. Iniciar sesión generando y devolviendo un token
    console.log('\n[TEST 3] Iniciar sesión generando y devolviendo token');
    const loginRes = await request(
      {
        hostname: 'localhost',
        port: 3001,
        path: '/api/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        email: 'user1@example.com',
        password: 'secretPass1'
      }
    );
    console.log('Respuesta de login:', JSON.stringify(loginRes.data, null, 2));
    if (!loginRes.data.success || !loginRes.data.data.token) {
      throw new Error('Fallo al iniciar sesión o generar token.');
    }
    const sessionToken = loginRes.data.data.token;
    console.log('✅ Inicio de sesión exitoso. Token recibido:', sessionToken);

    // 4. Actualizar el campo name pasando el token en el Header Authorization
    console.log('\n[TEST 4A] Actualizar campo name con token en Header');
    const updateHeaderRes = await request(
      {
        hostname: 'localhost',
        port: 3001,
        path: '/api/users/name',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`
        }
      },
      {
        name: 'Usuario 1 Nombre Actualizado'
      }
    );
    console.log('Respuesta actualización (Header):', JSON.stringify(updateHeaderRes.data, null, 2));
    if (
      !updateHeaderRes.data.success ||
      updateHeaderRes.data.data.name !== 'Usuario 1 Nombre Actualizado'
    ) {
      throw new Error('Fallo al actualizar nombre por Header.');
    }
    console.log('✅ Nombre actualizado correctamente vía Header Authorization.');

    // 4B. Actualizar el campo name pasando el token en el body
    console.log('\n[TEST 4B] Actualizar campo name con token en el Body');
    const updateBodyRes = await request(
      {
        hostname: 'localhost',
        port: 3001,
        path: '/api/users/name',
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        token: sessionToken,
        name: 'Usuario 1 Nombre Final'
      }
    );
    console.log('Respuesta actualización (Body):', JSON.stringify(updateBodyRes.data, null, 2));
    if (
      !updateBodyRes.data.success ||
      updateBodyRes.data.data.name !== 'Usuario 1 Nombre Final'
    ) {
      throw new Error('Fallo al actualizar nombre por Body.');
    }
    console.log('✅ Nombre actualizado correctamente pasando el token en el body.');

    // 5. Verificar respuestas de error estandarizadas
    console.log('\n[TEST 5] Verificar respuestas de error unificadas (try/catch & validación)');
    const badLoginRes = await request(
      {
        hostname: 'localhost',
        port: 3001,
        path: '/api/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      },
      {
        email: 'user1@example.com',
        password: 'contraseñaIncorrecta'
      }
    );
    console.log('Respuesta credenciales incorrectas:', JSON.stringify(badLoginRes.data, null, 2));
    if (badLoginRes.data.success !== false || !badLoginRes.data.message) {
      throw new Error('Fallo en formato de error unificado en login.');
    }

    const notFoundRes = await request({
      hostname: 'localhost',
      port: 3001,
      path: '/api/ruta-inexistente',
      method: 'GET'
    });
    console.log('Respuesta 404:', JSON.stringify(notFoundRes.data, null, 2));
    if (notFoundRes.data.success !== false) {
      throw new Error('Fallo en formato 404 unificado.');
    }

    console.log('\n🎉 ¡TODAS LAS PRUEBAS PASARON EXITOSAMENTE!');
  } finally {
    server.close();
    if (fs.existsSync(testDbPath)) {
      try {
        fs.unlinkSync(testDbPath);
      } catch (e) {}
    }
  }
}

runTests().catch((err) => {
  console.error('❌ Error durante la ejecución de las pruebas:', err);
  process.exit(1);
});
