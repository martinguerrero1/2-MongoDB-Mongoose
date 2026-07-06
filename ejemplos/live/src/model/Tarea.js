const { Schema, model } = require("mongoose");

const tareaSchema = new Schema(
  {
    titulo: {
      type: String,
      require: [true, "El titulo es requerido"],
      trim: true,
      minlength: [3, "Mínimo 3 caracteres"],
      maxlength: [200, "Máximo 200 caracteres"],
    },
    completada: {
      type: Boolean,
      default: false,
    },
    prioridad: {
      type: String,
      enum: {
        values: ["alta", "media", "baja"],
        message: "{VALUE} no es una prioridad válida",
      },
      default: "media",
      tags: [String],
    },
  },
  { timestamps: true },
);

const Tarea = model("Tarea", tareaSchema);

module.exports = Tarea;
