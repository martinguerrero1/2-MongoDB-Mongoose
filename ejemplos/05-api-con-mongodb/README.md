# Ejemplo 05 — API REST migrada a MongoDB

## El punto de la clase

Esta es la **misma API de tareas de la Clase 1** pero con MongoDB en vez de memoria.

Comparación de cambios:

| Archivo | Clase 1 | Clase 2 |
|---|---|---|
| `routes/` | ✅ igual | ✅ igual |
| `controllers/` | casi igual | agrega manejo de errores Mongo |
| `services/` | array en memoria | Tarea.find(), Tarea.create()... |
| `models/` | no existía | ⭐ nuevo: Schema + Model |
| `config/db.js` | no existía | ⭐ nuevo: conexión MongoDB |

**Esa es la demostración práctica de por qué se separa en capas.**

## Setup

```bash
cd ejemplos/05-api-con-mongodb
npm install
cp .env.example .env
# Completá MONGODB_URI en .env con tu string de Atlas
npm run seed    # carga 10 tareas de prueba
npm run dev     # levanta el servidor
```

## Endpoints — probá en este orden en Postman

### 1. Health (verificar que DB está conectada)
```
GET http://localhost:3000/health
```
Fijate en el campo `"db": "conectada"`.

### 2. Todas las tareas
```
GET http://localhost:3000/api/tareas
```

### 3. Con filtros y paginación
```
GET http://localhost:3000/api/tareas?prioridad=alta
GET http://localhost:3000/api/tareas?completada=false
GET http://localhost:3000/api/tareas?tags=mongodb
GET http://localhost:3000/api/tareas?page=1&limit=3
GET http://localhost:3000/api/tareas?prioridad=alta&completada=false&page=1&limit=5
```

### 4. Stats
```
GET http://localhost:3000/api/tareas/stats
```

### 5. Una por ID
```
GET http://localhost:3000/api/tareas/EL_ID_QUE_DEVOLVIO_EL_SEED
GET http://localhost:3000/api/tareas/id-invalido          ← 400 CastError
GET http://localhost:3000/api/tareas/64aaaaaaaaaaaaaaaaaaaaaa  ← 404
```

### 6. Crear
```
POST http://localhost:3000/api/tareas
Content-Type: application/json

{ "titulo": "Mi tarea nueva", "prioridad": "alta", "tags": ["test"] }
```

### 7. Crear con errores (validación del Schema)
```
POST http://localhost:3000/api/tareas
Content-Type: application/json

{}                                        ← 400: título requerido
{ "titulo": "AB" }                        ← 400: mínimo 3 caracteres
{ "titulo": "Ok", "prioridad": "urgente"} ← 400: enum inválido
```

### 8. Actualizar
```
PUT http://localhost:3000/api/tareas/:id
Content-Type: application/json

{ "completada": true }
{ "prioridad": "baja", "tags": ["deploy", "prod"] }
```

### 9. Eliminar
```
DELETE http://localhost:3000/api/tareas/:id
```

## Pregunta de cierre para la clase

> "¿Qué archivo tuviste que cambiar para pasar de memoria a MongoDB?"

Respuesta correcta: **solo `tareas.service.js` y agregar `models/Tarea.js` y `config/db.js`**.
Las rutas y el controller quedaron prácticamente iguales.
