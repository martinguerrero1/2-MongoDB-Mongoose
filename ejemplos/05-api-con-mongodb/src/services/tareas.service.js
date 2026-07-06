// ============================================================
// src/services/tareas.service.js — Lógica con MongoDB
//
// Comparación con la Clase 1:
// ANTES (memoria):         AHORA (MongoDB):
// tareas.push(nueva)   →   Tarea.create(datos)
// tareas.find(...)     →   Tarea.find(filtro)
// tareas.findIndex(..) →   Tarea.findByIdAndUpdate(id, ...)
// tareas.splice(...)   →   Tarea.findByIdAndDelete(id)
//
// El controller NO CAMBIA NADA. Solo cambia el service.
// Eso es el poder de la arquitectura en capas.
// ============================================================

const Tarea = require("../models/Tarea");

// ─── Leer ────────────────────────────────────────────────────

async function obtenerTodas({ completada, prioridad, tags, page = 1, limit = 10 } = {}) {
  const filtro = {};

  if (completada !== undefined) {
    filtro.completada = completada === "true" || completada === true;
  }
  if (prioridad) {
    filtro.prioridad = prioridad;
  }
  if (tags) {
    // tags puede ser "historia" o "historia,linux" → array
    const tagsArray = tags.split(",").map((t) => t.trim());
    filtro.tags = { $in: tagsArray };
  }

  const skip = (Number(page) - 1) * Number(limit);

  // Ejecutar query y count en paralelo (más rápido)
  const [tareas, total] = await Promise.all([
    Tarea.find(filtro)
      .sort({ createdAt: -1 })  // más nuevas primero
      .limit(Number(limit))
      .skip(skip),
    Tarea.countDocuments(filtro),
  ]);

  return {
    data: tareas,
    paginacion: {
      total,
      page: Number(page),
      limit: Number(limit),
      paginas: Math.ceil(total / limit),
    },
  };
}

async function obtenerPorId(id) {
  // findById devuelve null si no existe (no tira error)
  // Si el id tiene formato inválido → CastError (lo maneja el controller)
  return Tarea.findById(id);
}

async function obtenerStats() {
  const [total, completadas, porPrioridad] = await Promise.all([
    Tarea.countDocuments(),
    Tarea.countDocuments({ completada: true }),
    Tarea.aggregate([
      { $group: { _id: "$prioridad", cantidad: { $sum: 1 } } },
    ]),
  ]);

  const prioridadMap = porPrioridad.reduce((acc, item) => {
    acc[item._id] = item.cantidad;
    return acc;
  }, {});

  return {
    total,
    completadas,
    pendientes: total - completadas,
    porPrioridad: {
      alta:  prioridadMap.alta  || 0,
      media: prioridadMap.media || 0,
      baja:  prioridadMap.baja  || 0,
    },
  };
}

// ─── Crear ───────────────────────────────────────────────────

async function crear(datos) {
  // Mongoose valida según el Schema antes de ir a la DB
  return Tarea.create(datos);
}

// ─── Actualizar ──────────────────────────────────────────────

async function actualizar(id, datos) {
  return Tarea.findByIdAndUpdate(
    id,
    datos,
    {
      new: true,           // devuelve el documento ACTUALIZADO
      runValidators: true, // ejecuta las validaciones del schema en el update
    }
  );
}

// ─── Eliminar ────────────────────────────────────────────────

async function eliminar(id) {
  return Tarea.findByIdAndDelete(id);
}

module.exports = {
  obtenerTodas,
  obtenerPorId,
  obtenerStats,
  crear,
  actualizar,
  eliminar,
};
