const express = require("express");
const { createTask, getAllTasks } = require("../controller/task.controller");

const router = express.Router();

router.get("/", getAllTasks);

router.post("/", createTask);

module.exports = router;
