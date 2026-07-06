// ============================================================
// src/index.js — Punto de entrada
//
// DIFERENCIA clave vs Clase 1:
// Primero conectamos MongoDB, DESPUÉS levantamos el servidor.
// Si la DB falla, el server ni arranca. Tiene sentido.
// ============================================================

require("dotenv").config();
const app = require("./app");
const conectarDB = require("./config/db");

const PORT = process.env.PORT || 3000;

async function iniciar() {
  // 1. Conectar DB
  await conectarDB();

  // 2. Recién después levantar el servidor
  app.listen(PORT, () => {
    console.log(`\n🚀 Servidor en http://localhost:${PORT}`);
    console.log(`📌 Entorno: ${process.env.NODE_ENV || "development"}`);
    console.log("\n📋 Endpoints:");
    console.log(`   GET    /health`);
    console.log(`   GET    /api/tareas`);
    console.log(`   GET    /api/tareas?completada=false&prioridad=alta&page=1&limit=5`);
    console.log(`   GET    /api/tareas/stats`);
    console.log(`   GET    /api/tareas/:id`);
    console.log(`   POST   /api/tareas`);
    console.log(`   PUT    /api/tareas/:id`);
    console.log(`   DELETE /api/tareas/:id`);
    console.log("\n💡 Poblá la DB con: npm run seed");
  });
}

iniciar();
