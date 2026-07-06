// ============================================================
// src/routes/tareas.routes.js
//
// EXACTAMENTE IGUAL que la Clase 1.
// Migramos de memoria a MongoDB y las rutas NO cambiaron nada.
// Ese es el punto que hay que remarcar en clase.
// ============================================================

const { Router } = require("express");
const ctrl = require("../controllers/tareas.controller");

const router = Router();

router.get("/stats", ctrl.getStats);  // siempre antes de /:id
router.get("/",      ctrl.getAll);
router.get("/:id",   ctrl.getOne);
router.post("/",     ctrl.create);
router.put("/:id",   ctrl.update);
router.delete("/:id", ctrl.remove);

module.exports = router;
