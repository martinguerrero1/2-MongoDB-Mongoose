# 🥋 Ejercicios — Clase 2

> Timebox visible. Intentalo solo. Si no sale, lo resolvemos en vivo.
> Lo que no podés explicar, no cuenta.

---

## 🥋 Ejercicio 1 — Agregar búsqueda por texto (20 min)

**En el ejemplo `05-api-con-mongodb`**, agregá un endpoint de búsqueda:

```
GET /api/tareas/buscar?q=mongodb
GET /api/tareas/buscar?q=deploy
```

Tiene que buscar en el campo `titulo` usando regex insensible a mayúsculas.

### Pasos

1. En `tareas.routes.js`: agregar `router.get("/buscar", ctrl.buscar)` — **antes** de `/:id`.
2. En `tareas.controller.js`: agregar la función `buscar`.
3. En `tareas.service.js`: agregar la función `buscarPorTexto(texto)`.

### Respuesta esperada

```json
{
  "ok": true,
  "total": 2,
  "query": "mongodb",
  "data": [...]
}
```

Si no viene el param `?q=`, devolvé `400` con mensaje claro.

### Criterios ✅

- [ ] `GET /api/tareas/buscar?q=node` devuelve tareas que tienen "node" en el título.
- [ ] La búsqueda es insensible a mayúsculas ("Node" y "node" dan el mismo resultado).
- [ ] Sin `?q=` → `400 Bad Request`.
- [ ] La ruta `/buscar` no choca con `/:id`.

---

## 🥋 Ejercicio 2 — Modelo de Producto con populate (25 min)

Creá dos modelos relacionados en el **ejemplo `04-queries-avanzadas`** (o uno nuevo):

### Schema `Categoria`

```js
{
  nombre: String (requerido, único),
  descripcion: String,
  icono: String (default: "📦")
}
```

### Schema `Producto`

```js
{
  nombre: String (requerido),
  precio: Number (requerido, min: 0),
  stock: Number (default: 0),
  categoria: ObjectId → ref "Categoria" (requerido),
  activo: Boolean (default: true)
}
```

### Luego

1. Crear 3 categorías y 6 productos (2 por categoría).
2. Hacer un `find()` de todos los productos con `.populate("categoria", "nombre icono")`.
3. Hacer un `find()` que traiga solo productos de una categoría específica — pero usando el **nombre** de la categoría, no su ID.

### Pista para el punto 3

```js
// Primero buscás la categoría por nombre
const cat = await Categoria.findOne({ nombre: "Tech" });
// Después filtrás productos por su ID
const productos = await Producto.find({ categoria: cat._id });
```

### Criterios ✅

- [ ] Ambos Schemas definidos con validaciones.
- [ ] Populate muestra `nombre` e `icono` de la categoría, no el ObjectId.
- [ ] La búsqueda por nombre de categoría funciona en 2 queries.
- [ ] Podés explicar por qué populate no es un JOIN real de SQL.

---

## 🥋 Ejercicio 3 — Paginación en tu propio proyecto (30 min)

Abrí el repo que entregaste en la **tarea de la Clase 1** y:

1. **Agregá `timestamps: true`** a todos los Schemas si no lo tienen.
2. **Implementá paginación** en el `GET /` de al menos un recurso:
   - Query params: `?page=1&limit=10`
   - La respuesta incluye `{ data, paginacion: { total, page, limit, paginas } }`.
3. **Agregá un Script de seed** `src/seeds/[recurso].seed.js` que inserte al menos 15 documentos.
4. **Corré el seed** y verificá en MongoDB Atlas (pestaña "Browse Collections") que los datos están.

### Criterios ✅

- [ ] `npm run seed` inserta 15+ documentos sin error.
- [ ] `GET /api/[recurso]?page=2&limit=5` devuelve los documentos correctos.
- [ ] La respuesta incluye `paginacion.total` y `paginacion.paginas`.
- [ ] Los datos se ven en MongoDB Atlas en el browser.

> 🗣️ **Defendé tu código:** mostrá tu cluster de Atlas en clase y navegá la colección.

---

## 🏁 Cierre

1. Actualizá la colección de Postman con los nuevos endpoints.
2. Mirá [`SOLUCIONES.md`](./SOLUCIONES.md) solo después de intentar.
3. Llevate la [`tarea/TAREA.md`](./tarea/TAREA.md).
