// ============================================================
// src/config/db.js — Módulo de conexión a MongoDB
// Centraliza toda la lógica de conexión.
// Se importa UNA VEZ desde index.js.
// ============================================================

const mongoose = require("mongoose");

async function conectarDB() {
  try {
    const conexion = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB conectado: ${conexion.connection.host}`);
  } catch (err) {
    console.error("❌ Error al conectar a MongoDB:", err.message);
    // Si no hay DB no tiene sentido levantar el servidor
    process.exit(1);
  }
}

// Eventos de Mongoose (útiles para debugging)
mongoose.connection.on("disconnected", () => {
  console.warn("⚠️  MongoDB desconectado");
});

mongoose.connection.on("error", (err) => {
  console.error("❌ Error de MongoDB:", err.message);
});

module.exports = conectarDB;
