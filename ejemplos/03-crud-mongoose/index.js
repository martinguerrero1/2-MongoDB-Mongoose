// ============================================================
// index.js — CRUD completo con Mongoose
// Demostramos todas las operaciones básicas con comentarios.
// npm install → node index.js
// ============================================================

require("dotenv").config();
const mongoose = require("mongoose");
const { Schema, model } = mongoose;

// ─── Schema simple para la demo ──────────────────────────────
const tareaSchema = new Schema(
  {
    titulo: { type: String, required: true, trim: true },
    completada: { type: Boolean, default: false },
    prioridad: {
      type: String,
      enum: ["alta", "media", "baja"],
      default: "media",
    },
  },
  { timestamps: true, versionKey: false }
);

const Tarea = model("Tarea", tareaSchema);

// ─────────────────────────────────────────────────────────────
// CRUD en acción
// ─────────────────────────────────────────────────────────────

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("✅ Conectado a MongoDB\n");

  // Limpiamos antes de empezar
  await Tarea.deleteMany({});
  console.log("🧹 Colección limpiada\n");

  // ── C: CREATE ─────────────────────────────────────────────
  console.log("━━━ CREATE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // create() acepta un objeto o un array
  const [t1, t2, t3] = await Tarea.create([
    { titulo: "Instalar Node.js",     prioridad: "alta" },
    { titulo: "Aprender Mongoose",    prioridad: "alta" },
    { titulo: "Hacer el primer CRUD", prioridad: "media" },
  ]);

  console.log("Creadas:", t1.titulo, "|", t2.titulo, "|", t3.titulo);
  console.log("IDs asignados por Mongo:");
  console.log("  t1._id:", t1._id);
  console.log("  t2._id:", t2._id);

  // Crear una más con new + save()
  const t4 = new Tarea({ titulo: "Subir al repo", prioridad: "baja" });
  await t4.save();
  console.log("  t4 guardada con save():", t4.titulo);

  // ── R: READ ───────────────────────────────────────────────
  console.log("\n━━━ READ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // find() → todas
  const todas = await Tarea.find();
  console.log("Todas:", todas.length, "tareas");

  // find() con filtro
  const altas = await Tarea.find({ prioridad: "alta" });
  console.log("Prioridad alta:", altas.map((t) => t.titulo).join(", "));

  // findById() → una por ID
  const una = await Tarea.findById(t1._id);
  console.log("findById:", una.titulo);

  // findOne() → primera que matchea
  const primera = await Tarea.findOne({ prioridad: "alta" });
  console.log("findOne (alta):", primera.titulo);

  // select() → elegir campos (+ incluye, - excluye)
  const soloTitulos = await Tarea.find({}, "titulo -_id");
  console.log(
    "Solo títulos:",
    soloTitulos.map((t) => t.titulo)
  );

  // ── U: UPDATE ─────────────────────────────────────────────
  console.log("\n━━━ UPDATE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // findByIdAndUpdate → { new: true } devuelve el doc ACTUALIZADO
  const actualizada = await Tarea.findByIdAndUpdate(
    t1._id,
    { completada: true },
    { new: true, runValidators: true }
  );
  console.log("Actualizada:", actualizada.titulo, "→ completada:", actualizada.completada);

  // Sin { new: true } devuelve el doc ANTES de actualizar
  const vieja = await Tarea.findByIdAndUpdate(t2._id, { completada: true });
  console.log("Sin { new: true } → devuelve la vieja:", vieja.completada, "(todavía false)");

  // updateMany → actualiza varios a la vez
  const resultado = await Tarea.updateMany(
    { prioridad: "baja" },
    { completada: true }
  );
  console.log("updateMany modificó:", resultado.modifiedCount, "documentos");

  // ── D: DELETE ─────────────────────────────────────────────
  console.log("\n━━━ DELETE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // findByIdAndDelete → elimina y devuelve el doc eliminado
  const eliminada = await Tarea.findByIdAndDelete(t4._id);
  console.log("Eliminada:", eliminada.titulo);

  // deleteMany → elimina varios a la vez
  const del = await Tarea.deleteMany({ completada: true });
  console.log("deleteMany eliminó:", del.deletedCount, "documentos");

  // Verificar estado final
  const restantes = await Tarea.countDocuments();
  console.log("Quedan en la DB:", restantes, "tareas");

  // ── ERRORES COMUNES ───────────────────────────────────────
  console.log("\n━━━ ERRORES COMUNES ━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // Error 1: ID que no existe → devuelve null (NO tira error)
  const noExiste = await Tarea.findById("64aaaaaaaaaaaaaaaaaaaaa1");
  console.log("findById con ID inexistente:", noExiste); // null

  // Error 2: ID con formato inválido → CastError
  try {
    await Tarea.findById("no-es-un-id-valido");
  } catch (err) {
    console.log("CastError:", err.name, "→", err.message.slice(0, 60));
  }

  // Error 3: ValidationError
  try {
    await Tarea.create({ titulo: "" }); // viola required + minlength
  } catch (err) {
    if (err.name === "ValidationError") {
      console.log("ValidationError:", Object.keys(err.errors).join(", "));
    }
  }

  await mongoose.disconnect();
  console.log("\n✅ Demo CRUD completa.");
}

main().catch(console.error);
