const TareaModel = require("../model/Tarea");

const TASKS_SERVICES = {
  create: async (titulo) => {
    const newTask = await TareaModel.create(titulo);
    return newTask;
  },
  getAll: async () => {
    return await TareaModel.find({});
  },
};

module.exports = { TASKS_SERVICES };
