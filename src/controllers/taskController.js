const {
  listTasks,
  getTaskById,
  addTask,
  updateTask,
  deleteTask,
} = require("../services/taskService");
const {
  validateCreateTaskPayload,
  validateUpdateTaskPayload,
} = require("../utils/taskValidation");

const getAllTasks = async (req, res) => {
  try {
    const tasks = await listTasks(req.user.id);
    return res.json(tasks);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const getTask = async (req, res) => {
  try {
    const task = await getTaskById(req.params.id, req.user.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.json(task);
  } catch (err) {
    return res.status(400).json({ message: "Invalid task id." });
  }
};

const createTask = async (req, res) => {
  const validationError = validateCreateTaskPayload(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const task = await addTask({
      ...req.body,
      userId: req.user.id,
    });
    return res.status(201).json(task);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const editTask = async (req, res) => {
  const validationError = validateUpdateTaskPayload(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const task = await updateTask(req.params.id, req.user.id, req.body);
    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.json(task);
  } catch (err) {
    return res.status(400).json({ message: "Invalid task id." });
  }
};

const removeTask = async (req, res) => {
  try {
    const deleted = await deleteTask(req.params.id, req.user.id);

    if (!deleted) {
      return res.status(404).json({ message: "Task not found." });
    }

    return res.status(204).send();
  } catch (err) {
    return res.status(400).json({ message: "Invalid task id." });
  }
};

module.exports = {
  getAllTasks,
  getTask,
  createTask,
  editTask,
  removeTask,
};
