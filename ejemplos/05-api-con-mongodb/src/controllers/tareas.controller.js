// ============================================================
// src/controllers/tareas.controller.js
//
// Casi idéntico al de la Clase 1 con un cambio importante:
// ahora manejamos errores específicos de Mongoose:
//   - ValidationError → 400 (datos inválidos)
//   - CastError       → 400 (id con formato inválido)
// ============================================================

const tareasService = require("../services/tareas.service");

// Helper para detectar y formatear errores de Mongoose
function manejarErrorMongo(err, res) {
  // El ID no tiene el formato correcto de MongoDB ObjectId
  if (err.name === "CastError") {
    return res.status(400).json({
      ok: false,
      error: `ID inválido: "${err.value}" no es un ID válido de MongoDB`,
    });
  }

  // Validación falló (campo requerido, enum, minlength, etc.)
  if (err.name === "ValidationError") {
    const mensajes = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      ok: false,
      error: mensajes.join(", "),
    });
  }

  // Otro error inesperado → null = "no lo manejé, que suba"
  return null;
}

// GET /api/tareas
async function getAll(req, res, next) {
  try {
    const { completada, prioridad, tags, page, limit } = req.query;
    const resultado = await tareasService.obtenerTodas({ completada, prioridad, tags, page, limit });
    res.json({ ok: true, ...resultado });
  } catch (err) {
    next(err);
  }
}

// GET /api/tareas/stats
async function getStats(req, res, next) {
  try {
    const stats = await tareasService.obtenerStats();
    res.json({ ok: true, data: stats });
  } catch (err) {
    next(err);
  }
}

// GET /api/tareas/:id
async function getOne(req, res, next) {
  try {
    const tarea = await tareasService.obtenerPorId(req.params.id);
    if (!tarea) {
      return res.status(404).json({ ok: false, error: "Tarea no encontrada" });
    }
    res.json({ ok: true, data: tarea });
  } catch (err) {
    if (manejarErrorMongo(err, res)) return;
    next(err);
  }
}

// POST /api/tareas
async function create(req, res, next) {
  try {
    const nueva = await tareasService.crear(req.body);
    res.status(201).json({ ok: true, data: nueva });
  } catch (err) {
    // Mongoose ya valida según el Schema → capturamos ValidationError
    if (manejarErrorMongo(err, res)) return;
    next(err);
  }
}

// PUT /api/tareas/:id
async function update(req, res, next) {
  try {
    const actualizada = await tareasService.actualizar(req.params.id, req.body);
    if (!actualizada) {
      return res.status(404).json({ ok: false, error: "Tarea no encontrada" });
    }
    res.json({ ok: true, data: actualizada });
  } catch (err) {
    if (manejarErrorMongo(err, res)) return;
    next(err);
  }
}

// DELETE /api/tareas/:id
async function remove(req, res, next) {
  try {
    const eliminada = await tareasService.eliminar(req.params.id);
    if (!eliminada) {
      return res.status(404).json({ ok: false, error: "Tarea no encontrada" });
    }
    res.json({ ok: true, mensaje: "Tarea eliminada", data: eliminada });
  } catch (err) {
    if (manejarErrorMongo(err, res)) return;
    next(err);
  }
}

module.exports = { getAll, getStats, getOne, create, update, remove };
