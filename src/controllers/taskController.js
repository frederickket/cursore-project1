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

const getAllTasks = (_req, res) => {
  res.json(listTasks());
};

const getTask = (req, res) => {
  const id = Number(req.params.id);
  const task = getTaskById(id);

  if (!task) {
    return res.status(404).json({ message: "Task not found." });
  }

  return res.json(task);
};

const createTask = (req, res) => {
  const validationError = validateCreateTaskPayload(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const task = addTask(req.body);
  return res.status(201).json(task);
};

const editTask = (req, res) => {
  const id = Number(req.params.id);
  const validationError = validateUpdateTaskPayload(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const task = updateTask(id, req.body);
  if (!task) {
    return res.status(404).json({ message: "Task not found." });
  }

  return res.json(task);
};

const removeTask = (req, res) => {
  const id = Number(req.params.id);
  const deleted = deleteTask(id);

  if (!deleted) {
    return res.status(404).json({ message: "Task not found." });
  }

  return res.status(204).send();
};

module.exports = {
  getAllTasks,
  getTask,
  createTask,
  editTask,
  removeTask,
};
