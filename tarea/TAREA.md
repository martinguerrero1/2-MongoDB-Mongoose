# 🏠 Tarea — Clase 2

> **Entrega:** antes de la Clase 3 (lunes próximo).
> Mismo repo del proyecto + link al commit en el canal.

---

## 🎯 Qué hacés esta semana

Conectás tu proyecto a **MongoDB real**. A partir de ahora los datos persisten.

---

## ✅ Lo que tiene que tener

### 1. MongoDB Atlas configurado

- Cluster M0 (gratuito) creado.
- Usuario y contraseña creados.
- IP `0.0.0.0/0` en Network Access.
- `MONGODB_URI` en `.env` (que NO va al repo).
- `.env.example` con `MONGODB_URI=` (vacío, SÍ va al repo).

### 2. Módulo de conexión

Archivo `src/config/db.js` con la función `conectarDB()`.
El `src/index.js` llama a `conectarDB()` **antes** de levantar el servidor.
Si la conexión falla → `process.exit(1)`.

### 3. Modelos Mongoose para tus recursos

Al menos **2 modelos** con sus Schemas completos. Cada Schema tiene:

- Tipos correctos (`String`, `Number`, `Boolean`, `Date`).
- Validaciones: `required`, `trim`, `minlength`, `enum` donde corresponda.
- `{ timestamps: true, versionKey: false }` en las opciones.
- Al menos un campo con `default`.

Según tu proyecto:

| Proyecto | Modelos |
|---|---|
| 🌐 Red Social | `Usuario` (nombre, email, bio, avatar, rol) + `Post` (titulo, contenido, likes, autor → ref Usuario) |
| 🛒 E-commerce | `Producto` (nombre, precio, stock, categoria → ref Categoria, imagenes) + `Categoria` (nombre, descripcion) |
| 📋 SaaS Proyectos | `Proyecto` (nombre, descripcion, color, propietario → ref Usuario) + `Tarea` (titulo, estado, prioridad, proyecto → ref Proyecto) |

### 4. Services migrados a Mongoose

Reemplazás los arrays en memoria por operaciones de Mongoose.
El controller y las rutas no deberían cambiar (o casi nada).

### 5. Script de seed

`src/seeds/[nombre].seed.js` que:
- Limpia la colección con `deleteMany({})`.
- Inserta al menos **15 documentos** con `insertMany()`.
- Tiene el script `"seed": "node src/seeds/..."` en `package.json`.

### 6. Paginación en al menos un GET

El `GET /api/[recurso]` soporta `?page=1&limit=10`.
La respuesta incluye `{ data, paginacion: { total, page, limit, paginas } }`.

### 7. Al menos una relación con populate

Si tenés dos modelos relacionados (autor → usuario, tarea → proyecto), el endpoint que devuelve el recurso hace `.populate()` para traer los datos del relacionado.

---

## 🏆 Puntos extra

- **Búsqueda por texto** `GET /api/[recurso]/buscar?q=termino` con `$regex`.
- **Filtros por query params** (por categoría, por estado, por prioridad, etc.).
- **Stats endpoint** con aggregation (`countDocuments`, `aggregate`).
- **Índice** en un campo que se usa para filtrar seguido (ej: `email` en Usuario).

---

## 🔍 Cómo verificar que todo anda

```bash
# 1. Clonar limpio y probar desde cero
git clone tu-repo
npm install
cp .env.example .env
# Completar MONGODB_URI en .env

# 2. Cargar datos
npm run seed

# 3. Levantar
npm run dev

# 4. Probar en Postman
GET /health              → db: "conectada"
GET /api/[recurso]       → lista con paginación
POST /api/[recurso]      → crea y persiste (reiniciá el server y verificá)
```

**La prueba clave del día:** creá un recurso, reiniciá el servidor (`Ctrl+C` → `npm run dev`) y hacé `GET /api/[recurso]`. Si sigue estando → la persistencia funciona.

---

## 🗣️ En la Clase 3

Cada alumno muestra en Atlas (la UI web de MongoDB):
- La colección con los datos del seed.
- Un documento que creó desde Postman.
- La estructura del documento (campos, tipos, `_id`, `createdAt`).

Preguntas del "defendé tu código":
- *"¿Por qué `{ new: true }` en el update?"*
- *"¿Qué diferencia hay entre `null` y `CastError` en un findById?"*
- *"Mostrá el documento en Atlas y explicá qué es el `_id`."*
