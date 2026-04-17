const { createTask } = require("../models/taskModel");

const tasks = [];
let currentId = 1;

const listTasks = () => tasks;

const getTaskById = (id) => tasks.find((task) => task.id === id);

const addTask = ({ title, description = "", completed = false }) => {
  const task = createTask({
    id: currentId++,
    title: title.trim(),
    description,
    completed,
  });

  tasks.push(task);
  return task;
};

const updateTask = (id, payload) => {
  const task = getTaskById(id);
  if (!task) {
    return null;
  }

  if (payload.title !== undefined) {
    task.title = payload.title.trim();
  }

  if (payload.description !== undefined) {
    task.description = payload.description;
  }

  if (payload.completed !== undefined) {
    task.completed = payload.completed;
  }

  task.updatedAt = new Date().toISOString();
  return task;
};

const deleteTask = (id) => {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) {
    return false;
  }

  tasks.splice(index, 1);
  return true;
};

module.exports = {
  listTasks,
  getTaskById,
  addTask,
  updateTask,
  deleteTask,
};
