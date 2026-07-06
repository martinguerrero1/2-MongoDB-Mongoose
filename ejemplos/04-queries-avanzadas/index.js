// ============================================================
// index.js — Queries avanzadas: filtros, sort, limit, populate
// npm install → node index.js
// ============================================================

require("dotenv").config();
const mongoose = require("mongoose");
const { Schema, model } = mongoose;

// ─── Schemas para la demo (usuarios + posts) ─────────────────

const usuarioSchema = new Schema(
  {
    nombre: String,
    email: { type: String, unique: true },
    rol: { type: String, enum: ["admin", "user"], default: "user" },
    activo: { type: Boolean, default: true },
    edad: Number,
  },
  { timestamps: true, versionKey: false }
);

const postSchema = new Schema(
  {
    titulo: String,
    contenido: String,
    likes: { type: Number, default: 0 },
    tags: [String],
    autor: {
      type: Schema.Types.ObjectId,  // referencia a otro documento
      ref: "Usuario",               // nombre del model al que apunta
      required: true,
    },
  },
  { timestamps: true, versionKey: false }
);

const Usuario = model("Usuario", usuarioSchema);
const Post    = model("Post", postSchema);

// ─────────────────────────────────────────────────────────────
async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("✅ Conectado\n");

  // Limpiar
  await Usuario.deleteMany({});
  await Post.deleteMany({});

  // ── Seed de datos ─────────────────────────────────────────
  const [ada, linus, grace] = await Usuario.create([
    { nombre: "Ada Lovelace",   email: "ada@code.com",   rol: "admin", edad: 36 },
    { nombre: "Linus Torvalds", email: "linus@linux.com", rol: "user", edad: 54 },
    { nombre: "Grace Hopper",   email: "grace@navy.com",  rol: "user", edad: 85, activo: false },
  ]);

  await Post.create([
    { titulo: "Primer algoritmo",    contenido: "...", likes: 120, tags: ["historia", "algoritmos"], autor: ada._id },
    { titulo: "Linux kernel 6.0",    contenido: "...", likes: 850, tags: ["linux", "kernel"],        autor: linus._id },
    { titulo: "El primer compilador",contenido: "...", likes: 230, tags: ["historia", "compilador"], autor: grace._id },
    { titulo: "JavaScript en 1995",  contenido: "...", likes: 45,  tags: ["historia", "js"],         autor: ada._id },
    { titulo: "Git 2.0",             contenido: "...", likes: 310, tags: ["git", "linux"],            autor: linus._id },
  ]);

  console.log("🌱 Seed completado: 3 usuarios, 5 posts\n");

  // ── FILTROS CON OPERADORES ───────────────────────────────
  console.log("━━━ OPERADORES DE COMPARACIÓN ━━━━━━━━━━━━━━━━━━");

  const mayorDe40 = await Usuario.find({ edad: { $gt: 40 } }, "nombre edad");
  console.log("Mayores de 40:", mayorDe40.map((u) => `${u.nombre} (${u.edad})`));

  const populares = await Post.find({ likes: { $gte: 200 } }, "titulo likes");
  console.log("Posts con 200+ likes:", populares.map((p) => `${p.titulo} (${p.likes})`));

  // $in: está en este array de valores
  const admins = await Usuario.find({ rol: { $in: ["admin"] } }, "nombre rol");
  console.log("Admins:", admins.map((u) => u.nombre));

  // Múltiples condiciones (AND implícito)
  const activosMayores = await Usuario.find({ activo: true, edad: { $gt: 40 } }, "nombre");
  console.log("Activos mayores de 40:", activosMayores.map((u) => u.nombre));

  // ── BÚSQUEDA DE TEXTO ───────────────────────────────────
  console.log("\n━━━ BÚSQUEDA CON REGEX ━━━━━━━━━━━━━━━━━━━━━━━━");

  // Buscar "historia" en los tags
  const historia = await Post.find({ tags: "historia" }, "titulo tags");
  console.log('Posts con tag "historia":', historia.map((p) => p.titulo));

  // Buscar "linux" en el título (insensible a mayúsculas)
  const linux = await Post.find({ titulo: /linux/i }, "titulo");
  console.log('Títulos con "linux":', linux.map((p) => p.titulo));

  // ── SORT, LIMIT, SKIP ───────────────────────────────────
  console.log("\n━━━ SORT / LIMIT / SKIP (PAGINACIÓN) ━━━━━━━━━━");

  // Top 3 más populares
  const top3 = await Post
    .find()
    .sort({ likes: -1 })   // -1 = descendente
    .limit(3)
    .select("titulo likes -_id");

  console.log("Top 3 posts:");
  top3.forEach((p, i) => console.log(`  ${i + 1}. ${p.titulo} (${p.likes} likes)`));

  // Paginación: página 1 y página 2 de 2 items
  const porPagina = 2;

  const pagina1 = await Post.find().sort({ createdAt: 1 }).limit(porPagina).skip(0);
  const pagina2 = await Post.find().sort({ createdAt: 1 }).limit(porPagina).skip(porPagina);

  console.log("\nPaginación (2 por página):");
  console.log("  Página 1:", pagina1.map((p) => p.titulo));
  console.log("  Página 2:", pagina2.map((p) => p.titulo));

  // Total para calcular páginas en el frontend
  const total = await Post.countDocuments();
  console.log(`  Total: ${total} posts → ${Math.ceil(total / porPagina)} páginas`);

  // ── POPULATE ────────────────────────────────────────────
  console.log("\n━━━ POPULATE (relaciones) ━━━━━━━━━━━━━━━━━━━━━");

  // Sin populate → autor es solo un ObjectId
  const sinPop = await Post.findOne({ titulo: /linux kernel/i });
  console.log("Sin populate, autor es:", sinPop.autor); // ObjectId crudo

  // Con populate → autor es el documento completo (o campos seleccionados)
  const conPop = await Post
    .findOne({ titulo: /linux kernel/i })
    .populate("autor", "nombre email -_id"); // solo nombre y email

  console.log("Con populate, autor es:", conPop.autor);

  // Populate en un array de resultados
  const todosConAutor = await Post
    .find()
    .populate("autor", "nombre rol")
    .sort({ likes: -1 })
    .select("titulo likes autor");

  console.log("\nPosts con sus autores:");
  todosConAutor.forEach((p) =>
    console.log(`  "${p.titulo}" por ${p.autor?.nombre} (${p.autor?.rol})`)
  );

  // ── AGGREGATION básico ───────────────────────────────────
  console.log("\n━━━ AGGREGATION (estadísticas) ━━━━━━━━━━━━━━━━");

  // Likes totales y promedio
  const stats = await Post.aggregate([
    {
      $group: {
        _id: null,                            // sin agrupación
        totalLikes: { $sum: "$likes" },
        promedioLikes: { $avg: "$likes" },
        maxLikes: { $max: "$likes" },
      },
    },
  ]);
  console.log("Estadísticas de likes:", stats[0]);

  // Posts por autor
  const porAutor = await Post.aggregate([
    { $group: { _id: "$autor", cantidadPosts: { $sum: 1 } } },
    { $lookup: { from: "usuarios", localField: "_id", foreignField: "_id", as: "usuario" } },
    { $unwind: "$usuario" },
    { $project: { nombre: "$usuario.nombre", cantidadPosts: 1, _id: 0 } },
  ]);
  console.log("Posts por autor:", porAutor);

  await mongoose.disconnect();
  console.log("\n✅ Demo de queries completa.");
}

main().catch(console.error);
