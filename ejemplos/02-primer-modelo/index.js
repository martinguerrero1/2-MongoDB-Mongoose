// ============================================================
// index.js — Schema y Model de Mongoose
// Mostramos TODAS las opciones que vas a usar en el módulo
// npm install → node index.js
// ============================================================

require("dotenv").config();
const mongoose = require("mongoose");
const { Schema, model } = mongoose;

// ─────────────────────────────────────────────────────────────
// 1. SCHEMA — La forma del documento
// ─────────────────────────────────────────────────────────────
//
// Cada campo tiene: type y opciones de validación.
// Mongoose valida ANTES de ir a la DB.

const productoSchema = new Schema(
  {
    // String con validaciones
    nombre: {
      type: String,
      required: [true, "El nombre es requerido"],
      trim: true,                          // elimina espacios sobrantes
      minlength: [2, "Mínimo 2 caracteres"],
      maxlength: [100, "Máximo 100 caracteres"],
    },

    // Number con rango
    precio: {
      type: Number,
      required: [true, "El precio es requerido"],
      min: [0, "El precio no puede ser negativo"],
    },

    // Enum: solo ciertos valores permitidos
    categoria: {
      type: String,
      required: true,
      enum: {
        values: ["tech", "hogar", "ropa", "alimentos"],
        message: "'{VALUE}' no es una categoría válida",
      },
    },

    // Boolean con default
    disponible: {
      type: Boolean,
      default: true,
    },

    // Array de strings
    tags: {
      type: [String],
      default: [],
    },

    // Number con default
    stock: {
      type: Number,
      default: 0,
      min: [0, "El stock no puede ser negativo"],
    },

    // Campo con índice único (como un UNIQUE en SQL)
    sku: {
      type: String,
      unique: true,
      sparse: true,  // permite que varios documentos no tengan este campo
    },
  },
  {
    // ─── Opciones del Schema ──────────────────────────────
    timestamps: true,   // agrega createdAt y updatedAt automáticamente
    versionKey: false,  // elimina el campo __v (versión) que Mongoose agrega
  }
);

// ─────────────────────────────────────────────────────────────
// 2. MÉTODOS PERSONALIZADOS (opcionales, pero útiles)
// ─────────────────────────────────────────────────────────────

// Método de instancia: se llama sobre un documento específico
productoSchema.methods.formatearPrecio = function () {
  return `$${this.precio.toLocaleString("es-AR")}`;
};

// Método estático: se llama sobre el Model
productoSchema.statics.porCategoria = function (cat) {
  return this.find({ categoria: cat, disponible: true });
};

// ─────────────────────────────────────────────────────────────
// 3. MODEL — La herramienta para hacer queries
// ─────────────────────────────────────────────────────────────
//
// El nombre "Producto" → MongoDB crea colección "productos"
// (Mongoose lo pluraliza y lo pone en lowercase automáticamente)

const Producto = model("Producto", productoSchema);

// ─────────────────────────────────────────────────────────────
// 4. DEMO: crear, validar, usar métodos
// ─────────────────────────────────────────────────────────────

async function demo() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("✅ Conectado\n");

  // Limpiar colección de demos previas
  await Producto.deleteMany({});

  // ── Crear productos ──────────────────────────────────────
  console.log("📦 Creando productos...");

  const mate = await Producto.create({
    nombre: "Mate de calabaza",
    precio: 3500,
    categoria: "hogar",
    tags: ["bebida", "argentina", "artesanal"],
    stock: 12,
    sku: "MATE-001",
  });

  const teclado = await Producto.create({
    nombre: "Teclado mecánico",
    precio: 45000,
    categoria: "tech",
    tags: ["periférico", "gaming"],
    stock: 5,
    sku: "TECLADO-MECA-01",
  });

  console.log("✅ Mate:", mate.nombre, "→", mate.formatearPrecio());
  console.log("✅ Teclado:", teclado.nombre, "→", teclado.formatearPrecio());
  console.log("   Creado en:", mate.createdAt); // gracias a timestamps: true

  // ── Probar validaciones ──────────────────────────────────
  console.log("\n🧪 Probando validaciones...");

  try {
    await Producto.create({ nombre: "X" }); // falta precio, categoria
  } catch (err) {
    if (err.name === "ValidationError") {
      const msgs = Object.values(err.errors).map((e) => e.message);
      console.log("❌ ValidationError atrapado:");
      msgs.forEach((m) => console.log("   -", m));
    }
  }

  try {
    await Producto.create({
      nombre: "Monitor",
      precio: -100,    // precio negativo
      categoria: "tech",
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      console.log("❌ Precio negativo:", Object.values(err.errors)[0].message);
    }
  }

  // ── Método estático ──────────────────────────────────────
  console.log("\n📋 Productos de la categoría 'hogar':");
  const hogar = await Producto.porCategoria("hogar");
  hogar.forEach((p) => console.log("  -", p.nombre));

  // Limpieza
  await Producto.deleteMany({});
  await mongoose.disconnect();
  console.log("\n✅ Demo completa. Desconectado.");
}

demo().catch(console.error);
