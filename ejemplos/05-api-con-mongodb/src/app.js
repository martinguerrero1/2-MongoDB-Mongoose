// ============================================================
// src/app.js — Igual que Clase 1, no cambió nada acá.
// ============================================================

const express = require("express");
const morgan  = require("morgan");
const tareasRouter = require("./routes/tareas.routes");

const app = express();

app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (req, res) => {
  const mongoose = require("mongoose");
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "conectada" : "desconectada",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/tareas", tareasRouter);

app.use((req, res) => {
  res.status(404).json({ error: `Ruta ${req.method} ${req.url} no encontrada` });
});

app.use((err, req, res, next) => {
  console.error("❌", err.message);
  res.status(err.status || 500).json({
    error: err.message || "Error interno",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

module.exports = app;
