# API REST de Usuarios y Tokens (Express + SQLite)

API desarrollada en Node.js y Express con base de datos SQLite integrada. Implementa los modelos de **User** y **Token**, cumpliendo con los estándares de control de errores mediante bloques `try/catch` en todas las funciones y un formato de respuesta unificado.

---

## 📋 Características y Funcionalidades

1. **Obtener lista de los 10 primeros usuarios**: `GET /api/users` (Devuelve máximo 10 registros ordenados por ID ascendente, excluyendo contraseñas).
2. **Crear usuario hasheando la contraseña**: `POST /api/users` (Hashea la contraseña con `bcryptjs` antes de persistirla en la base de datos).
3. **Iniciar sesión generando y devolviendo un token**: `POST /api/login` (Genera un token de sesión seguro de 64 caracteres hex y lo almacena con fecha de expiración).
4. **Actualizar el campo `name` pasándole el token y el nuevo `name`**: `PUT /api/users/name` (Soporta recibir el token tanto por cabecera `Authorization: Bearer <token>` o por el cuerpo `{ "token": "...", "name": "..." }`).

---

## 🛡️ Requisitos Técnicos Cumplidos

- **Estructura unificada de respuesta**:
  ```json
  {
    "success": true,
    "message": "Mensaje descriptivo del resultado de la operación",
    "data": { ... }
  }
  ```
- **Control de excepciones**: Todas las funciones (controladores, modelos, middleware y utilidades) hacen uso estricto de `try/catch`.
- **Colección de Postman**: Se incluye el archivo `postman_collection.json` listo para importar.

---

## 📁 Estructura del Proyecto

```text
user-token-api/
├── package.json               # Dependencias y scripts
├── .env                       # Variables de entorno locales
├── .env.example               # Plantilla de variables de entorno
├── database.sqlite            # Base de datos SQLite (se genera automáticamente)
├── postman_collection.json    # Colección lista para importar en Postman
├── README.md                  # Documentación
├── src/
│   ├── config/
│   │   └── database.js        # Inicialización de SQLite y esquemas de tablas
│   ├── models/
│   │   ├── User.js            # Modelo User (CRUD, hashing y queries con try/catch)
│   │   └── Token.js           # Modelo Token (creación, validación y expiración con try/catch)
│   ├── utils/
│   │   └── response.js        # Formateador unificado de respuestas { success, message, data }
│   ├── middlewares/
│   │   └── authMiddleware.js  # Middleware de autenticación y validación de tokens
│   ├── controllers/
│   │   ├── userController.js  # Controladores para usuarios
│   │   └── authController.js  # Controladores para login y autenticación
│   ├── routes/
│   │   ├── userRoutes.js      # Rutas de usuarios
│   │   ├── authRoutes.js      # Rutas de autenticación
│   │   └── index.js           # Agregador de rutas de la API
│   ├── app.js                 # Configuración de Express y middlewares
│   └── server.js              # Arranque del servidor HTTP
└── test/
    └── api.test.js            # Suite de pruebas automatizadas
```

---

## 🚀 Instalación y Puesta en Marcha

### 1. Clonar o acceder a la carpeta del proyecto
```bash
cd "C:\Users\SLWin\.gemini\antigravity\scratch\user-token-api"
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Iniciar el servidor
```bash
npm start
```
El servidor quedará escuchando en `http://localhost:3000`.

### 4. Ejecutar pruebas automatizadas
```bash
npm test
```

---

## 📡 Endpoints de la API

### 1. Crear Usuario
- **Método**: `POST`
- **URL**: `http://localhost:3000/api/users`
- **Body (JSON)**:
  ```json
  {
    "name": "Carlos Santana",
    "email": "carlos@example.com",
    "password": "ClaveSegura123!"
  }
  ```
- **Respuesta (201 Created)**:
  ```json
  {
    "success": true,
    "message": "Usuario creado exitosamente con contraseña hasheada.",
    "data": {
      "id": 1,
      "name": "Carlos Santana",
      "email": "carlos@example.com",
      "created_at": "2026-10-07 00:45:00",
      "updated_at": "2026-10-07 00:45:00"
    }
  }
  ```

---

### 2. Iniciar Sesión (Obtener Token)
- **Método**: `POST`
- **URL**: `http://localhost:3000/api/login` (o `/api/auth/login`)
- **Body (JSON)**:
  ```json
  {
    "email": "carlos@example.com",
    "password": "ClaveSegura123!"
  }
  ```
- **Respuesta (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Inicio de sesión exitoso. Token de sesión generado.",
    "data": {
      "token": "65d411969a2f13b9c7ccb82b41207b7ae0d4fbff6fd864d659d64abe588b9102",
      "expires_at": "2026-10-08T00:45:00.000Z",
      "user": {
        "id": 1,
        "name": "Carlos Santana",
        "email": "carlos@example.com",
        "created_at": "2026-10-07 00:45:00"
      }
    }
  }
  ```

---

### 3. Obtener los 10 Primeros Usuarios
- **Método**: `GET`
- **URL**: `http://localhost:3000/api/users`
- **Respuesta (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Lista de los 10 primeros usuarios obtenida con éxito.",
    "data": [
      {
        "id": 1,
        "name": "Carlos Santana",
        "email": "carlos@example.com",
        "created_at": "2026-10-07 00:45:00",
        "updated_at": "2026-10-07 00:45:00"
      }
    ]
  }
  ```

---

### 4. Actualizar Campo `name` con Token
- **Método**: `PUT`
- **URL**: `http://localhost:3000/api/users/name`

**Opción A: Pasando el token en la cabecera:**
- **Headers**: `Authorization: Bearer <tu_token>`
- **Body (JSON)**:
  ```json
  {
    "name": "Carlos Santana Renombrado"
  }
  ```

**Opción B: Pasando el token en el cuerpo:**
- **Body (JSON)**:
  ```json
  {
    "token": "65d411969a2f13b9c7ccb82b41207b7ae0d4fbff6fd864d659d64abe588b9102",
    "name": "Carlos Santana Renombrado"
  }
  ```

- **Respuesta (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Campo \"name\" actualizado exitosamente.",
    "data": {
      "id": 1,
      "name": "Carlos Santana Renombrado",
      "email": "carlos@example.com",
      "created_at": "2026-10-07 00:45:00",
      "updated_at": "2026-10-07 00:46:00"
    }
  }
  ```

---

## 📮 Uso con Postman

1. Abre **Postman**.
2. Haz clic en **Import** (arriba a la izquierda).
3. Selecciona el archivo `postman_collection.json` ubicado en la raíz del proyecto.
4. Al ejecutar la petición **"2. Iniciar Sesión"**, el token de sesión se guarda automáticamente en la variable `{{token}}` de la colección para que las siguientes peticiones funcionen de inmediato sin tener que copiar y pegar manualmente.
