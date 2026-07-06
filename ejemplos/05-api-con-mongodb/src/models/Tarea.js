// ============================================================
// src/models/Tarea.js — Schema y Model de Tarea
//
// DIFERENCIA CLAVE con la Clase 1:
// Antes: let tareas = [] → se pierde al reiniciar
// Ahora: Tarea.create()  → persiste en MongoDB para siempre
// ============================================================

const { Schema, model } = require("mongoose");

const tareaSchema = new Schema(
  {
    titulo: {
      type: String,
      required: [true, "El título es requerido"],
      trim: true,
      minlength: [3, "El título debe tener al menos 3 caracteres"],
      maxlength: [200, "El título no puede superar 200 caracteres"],
    },
    completada: {
      type: Boolean,
      default: false,
    },
    prioridad: {
      type: String,
      enum: {
        values: ["alta", "media", "baja"],
        message: "La prioridad debe ser: alta, media o baja",
      },
      default: "media",
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,   // agrega createdAt y updatedAt
    versionKey: false,  // elimina __v
  }
);

// Método de instancia: formatea la tarea para la respuesta
tareaSchema.methods.toJSON = function () {
  const obj = this.toObject();
  obj.id = obj._id;  // renombrar _id a id (más amigable para el frontend)
  delete obj._id;
  return obj;
};

module.exports = model("Tarea", tareaSchema);
// Mongoose crea la colección "tareas" en MongoDB automáticamente
