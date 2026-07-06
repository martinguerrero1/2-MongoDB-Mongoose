// ============================================================
// conectar.js — Primera conexión a MongoDB con Mongoose
// npm install → node conectar.js
// ============================================================
//
// ANTES DE CORRER:
//   1. Crear cluster en https://cloud.mongodb.com (M0 gratis)
//   2. Copiar la connection string en .env como MONGODB_URI
//   3. npm install
//   4. node conectar.js

require("dotenv").config();
const mongoose = require("mongoose");

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ Falta MONGODB_URI en el archivo .env");
  process.exit(1);
}

async function main() {
  console.log("🔌 Intentando conectar a MongoDB...");

  try {
    // connect() devuelve una Promise → usamos await
    await mongoose.connect(MONGODB_URI);

    // Si llegamos acá, la conexión fue exitosa
    const { host, port, name } = mongoose.connection;
    console.log("✅ Conectado exitosamente!");
    console.log("   Host:", host);
    console.log("   Puerto:", port || "27017 (default)");
    console.log("   Base de datos:", name);

    // ─── Probamos escribir algo ──────────────────────────────

    // Definimos un Schema inline solo para la demo
    const PruebaSchema = new mongoose.Schema({
      mensaje: String,
      creadoEn: { type: Date, default: Date.now },
    });

    // Si el modelo ya existe (por si se re-corre), lo reutilizamos
    const Prueba =
      mongoose.models.Prueba || mongoose.model("Prueba", PruebaSchema);

    // Creamos un documento
    const doc = await Prueba.create({ mensaje: "Hola desde Mongoose! 🍃" });
    console.log("\n📄 Documento creado:");
    console.log("   ID:", doc._id);
    console.log("   Mensaje:", doc.mensaje);
    console.log("   Creado:", doc.creadoEn);

    // Lo leemos de vuelta
    const leido = await Prueba.findById(doc._id);
    console.log("\n🔍 Leído desde la DB:", leido.mensaje);

    // Lo borramos (para no ensuciar)
    await Prueba.findByIdAndDelete(doc._id);
    console.log("🗑️  Documento eliminado (limpieza)");
  } catch (err) {
    console.error("❌ Error:", err.message);
    console.error("\n💡 Verificá:");
    console.error("   - Que MONGODB_URI esté correcto en .env");
    console.error(
      "   - Que tu IP esté en la whitelist de Atlas (Network Access)",
    );
    console.error("   - Que el usuario y contraseña sean correctos");
  } finally {
    // Siempre cerramos la conexión al terminar
    await mongoose.disconnect();
    console.log("\n🔌 Conexión cerrada");
  }
}

main();
