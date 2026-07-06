# 🍃 Clase 2 — MongoDB + Mongoose: Tu primera base de datos real

> **Módulo 3 · Backend con Node.js** · Miércoles 2 de julio 2026
> Duración: 2 horas · Hoy los datos sobreviven al reinicio del servidor.

---

## 🧒 La pregunta que abre la clase

> *"En la clase anterior, cuando reiniciabas el servidor, ¿qué pasaba con los datos que habías creado?"*

Se perdían. Porque vivían en memoria RAM — una variable en el código.

Hoy solucionamos eso. Los datos van a vivir en una **base de datos real** que persiste aunque el servidor se caiga, se reinicie o explote la computadora.

> "Un servidor sin base de datos es como un restaurante sin cocina. Tomás el pedido, lo anotás en un papel, y cuando se va el mozo... chau pedido."

---

## 🎯 Objetivo de la clase

Al terminar tenés que poder:

1. Explicar qué es MongoDB y cuándo usarlo en vez de SQL.
2. Conectar Node.js a MongoDB con Mongoose.
3. Definir un **Schema** y un **Model**.
4. Hacer el CRUD completo contra la base de datos real.
5. Usar queries con filtros, sort y limit.
6. Entender las relaciones con `populate()`.
7. **Migrar la API de la Clase 1** de memoria a MongoDB.

---

## 🗂️ Estructura del repo

```
backend-clase-02/
├── README.md                      ← Estás acá. Toda la teoría.
├── EJERCICIOS.md                  ← Katas para la clase.
├── SOLUCIONES.md                  ← Mirá después de intentar.
├── tarea/
│   └── TAREA.md                  ← Conectás tu proyecto a MongoDB.
└── ejemplos/
    ├── 01-conectar-mongodb/       ← Conexión básica
    ├── 02-primer-modelo/          ← Schema y Model
    ├── 03-crud-mongoose/          ← Operaciones básicas
    ├── 04-queries-avanzadas/      ← Filtros, sort, limit, populate
    └── 05-api-con-mongodb/        ← La API de tareas migrada a Mongo
```

---

## ⏱️ Agenda (2 horas)

| Tiempo | Bloque | Carpeta |
|---|---|---|
| 0:00 – 0:15 | **Modelo mental** — MongoDB vs SQL, Atlas | (este README) |
| 0:15 – 0:35 | **Conexión y primer modelo** | `01` + `02` |
| 0:35 – 0:55 | **CRUD con Mongoose** | `03-crud-mongoose` |
| 0:55 – 1:00 | Pausa ☕ | |
| 1:00 – 1:25 | **Queries avanzadas** | `04-queries-avanzadas` |
| 1:25 – 1:55 | **Migrar la API a MongoDB** | `05-api-con-mongodb` |
| 1:55 – 2:00 | **Cierre** | ejercicios + tarea |

---

# 📚 TEORÍA

## 1. MongoDB vs SQL — ¿Cuándo uso cada uno?

### La analogía de los documentos

Imaginate que tenés que guardar información de usuarios de una red social. En **SQL** (PostgreSQL, MySQL) lo guardarías así:

```
Tabla USUARIOS:         Tabla POSTS:           Tabla COMENTARIOS:
id | nombre | email     id | user_id | texto    id | post_id | texto
1  | Ada    | ada@...   1  | 1       | "Hola"   1  | 1       | "!"
```

Tres tablas, relaciones con claves foráneas, JOINs para unirlas.

En **MongoDB** (NoSQL) lo guardás como documentos JSON:

```json
{
  "_id": "abc123",
  "nombre": "Ada",
  "email": "ada@...",
  "posts": [
    {
      "texto": "Hola",
      "comentarios": [{ "texto": "!" }]
    }
  ]
}
```

Todo en un documento. Sin JOINs. Leer un usuario = un query = rapidísimo.

### ¿Cuándo MongoDB?

| MongoDB gana | SQL gana |
|---|---|
| Datos variables o anidados | Datos muy estructurados y relacionados |
| Iterar rápido (startup, MVP) | Transacciones complejas (pagos, bancos) |
| Escalar horizontal | Reportes con agregaciones complejas |
| El schema cambia seguido | El schema es estable |

**Para este módulo usamos MongoDB** porque:
- Es el stack más común en Node.js.
- El setup es rapidísimo (MongoDB Atlas es gratis).
- Los datos de nuestros proyectos (posts, usuarios, tareas) encajan perfecto en documentos.

> 🧒 **Feynman:** "SQL es como una planilla de Excel: todo en columnas fijas, si querés agregar una columna nueva, afecta a toda la tabla. MongoDB es como un cajón de documentos Word: cada documento puede tener su propia estructura."

---

## 2. MongoDB Atlas — La base de datos en la nube (gratis)

No necesitamos instalar MongoDB. Usamos **Atlas**, el servicio cloud de MongoDB que tiene un tier gratuito permanente.

### Setup en clase (5 minutos)

1. Ir a **https://cloud.mongodb.com**
2. Crear cuenta (con Google es más rápido).
3. Crear un **cluster gratuito** (M0, 512MB).
4. En "Database Access" → crear un usuario con password.
5. En "Network Access" → agregar `0.0.0.0/0` (acepta desde cualquier IP, para desarrollo).
6. En "Connect" → "Drivers" → copiar la connection string:

```
mongodb+srv://usuario:password@cluster.mongodb.net/mi-base?retryWrites=true&w=majority
```

Esa string va en el `.env`:

```bash
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/mi-base
```

> ⚠️ **Nunca subas la connection string al repo.** Va en `.env`, que está en `.gitignore`.

---

## 3. Mongoose — El puente entre Node y MongoDB

MongoDB en bruto no tiene schema. Podés meter cualquier cosa. Mongoose le agrega:

- **Schema**: define la estructura y tipos de los documentos.
- **Model**: la clase que usás para hacer queries.
- **Validaciones**: campos requeridos, tipos, rangos, etc.
- **Hooks**: funciones que corren antes/después de guardar, borrar, etc.
- **Populate**: simular JOINs entre colecciones.

```bash
npm install mongoose
```

### Conectar

```js
const mongoose = require("mongoose");

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ MongoDB conectado"))
  .catch((err) => console.error("❌ Error:", err.message));
```

Mongoose mantiene el pool de conexiones solo. No necesitás abrir y cerrar conexiones manualmente.

---

## 4. Schema y Model — El corazón de Mongoose

### Schema: la forma del documento

```js
const { Schema, model } = require("mongoose");

const tareaSchema = new Schema(
  {
    titulo: {
      type: String,
      required: [true, "El título es requerido"],  // mensaje de error propio
      trim: true,                                   // elimina espacios al inicio/fin
      minlength: [3, "Mínimo 3 caracteres"],
      maxlength: [200, "Máximo 200 caracteres"],
    },
    completada: {
      type: Boolean,
      default: false,          // valor por defecto
    },
    prioridad: {
      type: String,
      enum: {
        values: ["alta", "media", "baja"],
        message: "{VALUE} no es una prioridad válida",
      },
      default: "media",
    },
    tags: [String],            // array de strings
  },
  {
    timestamps: true,  // agrega createdAt y updatedAt automáticamente
  }
);
```

### Model: la herramienta para hacer queries

```js
const Tarea = model("Tarea", tareaSchema);
// El nombre "Tarea" → MongoDB crea la colección "tareas" (plural, lowercase)

module.exports = Tarea;
```

> 🧒 **Feynman:** "El Schema es el molde de una galletita. El Model es la máquina que usa ese molde. Cada galletita que sale es un documento en la base de datos."

---

## 5. CRUD con Mongoose

### Crear

```js
// Opción 1: new + save()
const tarea = new Tarea({ titulo: "Aprender Mongoose" });
await tarea.save();

// Opción 2: create() — más corto, hace lo mismo
const tarea = await Tarea.create({ titulo: "Aprender Mongoose" });

console.log(tarea._id); // MongoDB asignó un ID automáticamente
```

### Leer

```js
// Todos los documentos
const tareas = await Tarea.find();

// Con filtro
const pendientes = await Tarea.find({ completada: false });

// Uno por ID
const tarea = await Tarea.findById("64abc123...");

// Uno con filtro
const primera = await Tarea.findOne({ prioridad: "alta" });
```

### Actualizar

```js
// findByIdAndUpdate devuelve el documento ACTUALIZADO (con { new: true })
const actualizada = await Tarea.findByIdAndUpdate(
  "64abc123...",
  { completada: true },
  { new: true, runValidators: true }  // new: devuelve el nuevo, runValidators: valida
);

// Actualizar varios a la vez
await Tarea.updateMany({ completada: false }, { prioridad: "baja" });
```

### Eliminar

```js
// Eliminar por ID
const eliminada = await Tarea.findByIdAndDelete("64abc123...");

// Eliminar con filtro
await Tarea.deleteMany({ completada: true });
```

> 🚨 **Error #1 de principiantes:** olvidar el `await`. Sin `await`, la operación no se ejecuta todavía y la variable tiene una Promise, no el resultado.

---

## 6. Queries avanzadas — Filtros, sort, limit

### Operadores de comparación

```js
// Mayor/menor que
await Tarea.find({ edad: { $gt: 18 } });        // >  18
await Tarea.find({ precio: { $lte: 1000 } });   // <= 1000
await Tarea.find({ stock: { $gte: 1, $lt: 50 }}); // entre 1 y 50

// En un array de valores
await Tarea.find({ prioridad: { $in: ["alta", "media"] } });

// Que NO sean ciertos valores
await Tarea.find({ prioridad: { $nin: ["baja"] } });

// Que el campo exista
await Tarea.find({ tags: { $exists: true } });
```

### Búsqueda de texto (regex)

```js
// Buscar "node" en el título (insensible a mayúsculas)
await Tarea.find({ titulo: { $regex: "node", $options: "i" } });

// Forma más limpia con RegExp
await Tarea.find({ titulo: /node/i });
```

### Ordenar, limitar, saltar (paginación)

```js
const pagina = 2;
const porPagina = 10;

const tareas = await Tarea
  .find({ completada: false })
  .sort({ createdAt: -1 })        // -1 = descendente (más nuevo primero)
  .limit(porPagina)               // máximo 10 resultados
  .skip((pagina - 1) * porPagina) // saltar los de la página anterior
  .select("titulo prioridad -_id"); // solo estos campos, sin _id
```

### Contar documentos

```js
const total = await Tarea.countDocuments({ completada: false });
```

---

## 7. Relaciones con `populate()`

MongoDB no tiene JOINs, pero Mongoose tiene `populate()` que los simula:

```js
// Schema de Post que referencia a Usuario
const postSchema = new Schema({
  titulo: String,
  contenido: String,
  autor: {
    type: Schema.Types.ObjectId,  // guarda solo el ID
    ref: "Usuario",               // Mongoose sabe de qué colección es
    required: true,
  },
});

// Al hacer query, populate reemplaza el ID con el documento completo
const post = await Post
  .findById("64abc...")
  .populate("autor", "nombre email"); // trae solo nombre y email del usuario
```

```json
// Sin populate:        // Con populate:
{                       {
  "titulo": "...",        "titulo": "...",
  "autor": "64abc..."     "autor": {
}                           "nombre": "Ada",
                            "email": "ada@..."
                          }
                        }
```

> 💡 **Cuándo embeber vs referenciar:**
> - **Embeber** (poner adentro del documento): cuando los datos se leen juntos siempre y no son demasiados. Ej: comentarios dentro del post.
> - **Referenciar** (guardar solo el ID): cuando el documento referenciado se reutiliza en muchos lugares o puede crecer mucho. Ej: el autor del post.

---

## 8. Manejo de errores de Mongoose

```js
// Los errores de validación tienen una estructura especial
try {
  const tarea = await Tarea.create({ titulo: "" }); // viola minlength
} catch (err) {
  if (err.name === "ValidationError") {
    // err.errors es un objeto con los campos que fallaron
    const mensajes = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: mensajes.join(", ") });
  }
  // Error de ID inválido (el string no es un ObjectId válido)
  if (err.name === "CastError") {
    return res.status(400).json({ error: "ID inválido" });
  }
  next(err); // error inesperado → al handler global
}
```

---

## 9. Variables de entorno: configuración completa

```bash
# .env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/clase02
```

```bash
# .env.example (va al repo, SIN valores)
PORT=
NODE_ENV=
MONGODB_URI=
```

```js
// src/config/db.js
const mongoose = require("mongoose");

async function conectarDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB conectado:", mongoose.connection.host);
  } catch (err) {
    console.error("❌ Error conectando a MongoDB:", err.message);
    process.exit(1); // si no hay DB, no tiene sentido seguir
  }
}

module.exports = conectarDB;
```

```js
// src/index.js
require("dotenv").config();
const app = require("./app");
const conectarDB = require("./config/db");

const PORT = process.env.PORT || 3000;

// Primero conectar la DB, DESPUÉS levantar el servidor
conectarDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Servidor en http://localhost:${PORT}`);
  });
});
```

---

## 10. Script de seed — Poblar la DB con datos de prueba

```js
// src/seeds/tareas.seed.js
require("dotenv").config();
const mongoose = require("mongoose");
const Tarea = require("../models/Tarea");

const DATOS = [
  { titulo: "Aprender MongoDB", prioridad: "alta" },
  { titulo: "Hacer el CRUD", prioridad: "alta" },
  { titulo: "Probar con Postman", prioridad: "media", completada: true },
  { titulo: "Subir al repo", prioridad: "baja" },
  { titulo: "Conectar el frontend", prioridad: "media" },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("🌱 Conectado para seed...");

  await Tarea.deleteMany(); // limpia la colección
  const insertadas = await Tarea.insertMany(DATOS);

  console.log(`✅ ${insertadas.length} tareas insertadas`);
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Error en seed:", err);
  process.exit(1);
});
```

```json
// package.json
{
  "scripts": {
    "dev": "nodemon src/index.js",
    "start": "node src/index.js",
    "seed": "node src/seeds/tareas.seed.js"
  }
}
```

Correr una vez para tener datos: `npm run seed`.

---

## 📎 Documentación oficial

| Herramienta | Link | Cuándo usarla |
|---|---|---|
| Mongoose docs | https://mongoosejs.com/docs/ | Schema, Model, queries, validaciones |
| MongoDB Atlas | https://cloud.mongodb.com | Crear cluster, ver datos |
| MongoDB Query Operators | https://www.mongodb.com/docs/manual/reference/operator/query/ | `$gt`, `$in`, `$regex`, etc. |
| MongoDB Compass | https://www.mongodb.com/products/compass | GUI para ver la DB local (opcional) |

---

## ✅ Checklist de salida

- [ ] Tengo mi cluster en MongoDB Atlas creado.
- [ ] Sé qué es un Schema y un Model en Mongoose.
- [ ] Sé hacer create, find, findById, findByIdAndUpdate, findByIdAndDelete.
- [ ] Entiendo `{ new: true }` en los updates.
- [ ] Sé filtrar con `$gt`, `$in`, `$regex`.
- [ ] Sé paginar con `.limit()`, `.skip()`, `.sort()`.
- [ ] Sé usar `populate()` para relaciones.
- [ ] Sé manejar errores `ValidationError` y `CastError`.
- [ ] Tengo mi API migrada de memoria a MongoDB.
- [ ] El `.env` NO está en el repo.

➡️ **Siguiente paso:** abrí `ejemplos/01-conectar-mongodb/` y arrancamos.
