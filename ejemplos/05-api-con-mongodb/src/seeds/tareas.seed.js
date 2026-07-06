// ============================================================
// src/seeds/tareas.seed.js — Poblar la DB con datos de prueba
// Correr UNA VEZ: npm run seed
// ============================================================

require("dotenv").config();
const mongoose = require("mongoose");
const Tarea = require("../models/Tarea");

const TAREAS_SEED = [
  { titulo: "Instalar Node.js y npm",           prioridad: "alta",  completada: true,  tags: ["setup"] },
  { titulo: "Crear primer servidor con Express", prioridad: "alta",  completada: true,  tags: ["express", "backend"] },
  { titulo: "Conectar MongoDB con Mongoose",     prioridad: "alta",  completada: false, tags: ["mongodb", "backend"] },
  { titulo: "Hacer CRUD con base de datos",      prioridad: "alta",  completada: false, tags: ["mongodb", "crud"] },
  { titulo: "Aprender queries avanzadas",        prioridad: "media", completada: false, tags: ["mongodb"] },
  { titulo: "Implementar paginación",            prioridad: "media", completada: false, tags: ["backend"] },
  { titulo: "Agregar autenticación JWT",         prioridad: "alta",  completada: false, tags: ["auth", "jwt"] },
  { titulo: "Subida de archivos con Multer",     prioridad: "media", completada: false, tags: ["files"] },
  { titulo: "WebSockets con Socket.io",          prioridad: "baja",  completada: false, tags: ["websockets"] },
  { titulo: "Deploy en Render",                  prioridad: "baja",  completada: false, tags: ["deploy"] },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("🌱 Conectado para seed...");

    // Limpia la colección existente
    await Tarea.deleteMany({});
    console.log("🧹 Colección limpiada");

    // Inserta todos los documentos de una vez
    const insertadas = await Tarea.insertMany(TAREAS_SEED);
    console.log(`✅ ${insertadas.length} tareas insertadas`);

    // Muestra un resumen
    const stats = await Tarea.aggregate([
      { $group: { _id: "$prioridad", cantidad: { $sum: 1 } } },
    ]);
    console.log("\nResumen por prioridad:");
    stats.forEach((s) => console.log(`  ${s._id}: ${s.cantidad}`));

  } catch (err) {
    console.error("❌ Error en seed:", err.message);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("\n✅ Seed completado. Desconectado.");
    process.exit(0);
  }
}

seed();
