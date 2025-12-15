# Aplicación de Gestión de Tareas

## Características Implementadas

### ✅ Completamente Funcional:
- Autenticación de usuarios (login/logout)
- Creación de tareas con título
- Captura de fotos desde la cámara
- Obtención de ubicación GPS
- Listado de todas las tareas
- Eliminación de tareas
- Backend Node.js con Express
- API REST documentada

### 🔧 Parcialmente Implementado (Para v2):
- Almacenamiento de imágenes en servidor *(las fotos se capturan pero no persisten)*
- Autenticación JWT completa *(simulada para demo)*

## Estructura del Proyecto
TodoApp/
├── backend/ # Servidor Node.js (API REST)
│ ├── server.js # Servidor principal
│ └── package.json # Dependencias del backend
├── app/ # App móvil (Expo/React Native)
│ ├── _layout.tsx # Layout principal
│ └── index.tsx # Pantalla inicial
├── services/ # Servicios API
│ └── api.ts # Conexión al backend
├── components/ # Componentes reutilizables
└── package.json # Dependencias del frontend


## Instalación y Ejecución

### Backend:
```bash
cd backend
npm install
npm run dev
# Servidor disponible en: http://localhost:5000


API Endpoints

Método	Endpoint	Descripción
GET	/api/tareas	Obtener todas las tareas
POST	/api/tareas	Crear nueva tarea
DELETE	/api/tareas/:id	Eliminar tarea
Tecnologías Utilizadas
Frontend:
React Native / Expo

TypeScript

AsyncStorage

Expo Camera & Location

Backend:
Node.js

Express.js

CORS

Multer (configurado para futuras imágenes)

Notas del Desarrollo
Imágenes: La aplicación captura fotos correctamente. Para persistirlas en el servidor, se necesita configurar almacenamiento en la nube (S3, Firebase Storage, etc.).

Autenticación: El flujo de login/logout funciona. En producción, implementar JWT con refresh tokens.

Escalabilidad: La arquitectura está preparada para añadir base de datos (MongoDB/PostgreSQL).

