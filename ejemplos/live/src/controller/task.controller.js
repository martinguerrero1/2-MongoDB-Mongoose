const { TASKS_SERVICES } = require("../services/tarea.service");

const createTask = async (req, res) => {
  try {
    const newTask = await TASKS_SERVICES.create(req.body);

    res.status(201).json({
      ok: true,
      status: 201,
      data: newTask,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      status: 500,
      message: error.message || "Internal server error",
    });
  }
};

const getAllTasks = async (req, res) => {
  try {
    const tasks = await TASKS_SERVICES.getAll();

    res.status(200).json({
      ok: true,
      status: 200,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      status: 500,
      message: error.message || "Internal server error",
    });
  }
};

module.exports = { createTask, getAllTasks };
