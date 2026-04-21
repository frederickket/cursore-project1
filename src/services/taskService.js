const Task = require("../models/Task");

const listTasks = (userId) =>
  Task.find({ userId }).sort({ createdAt: -1 });

const getTaskById = (id, userId) =>
  Task.findOne({ _id: id, userId });

const addTask = ({ userId, title, description = "", completed = false }) =>
  Task.create({
    userId,
    title: title.trim(),
    description,
    completed,
  });

const updateTask = (id, userId, payload) => {
  const updates = {};
  if (payload.title !== undefined) updates.title = payload.title.trim();
  if (payload.description !== undefined) updates.description = payload.description;
  if (payload.completed !== undefined) updates.completed = payload.completed;
  return Task.findOneAndUpdate({ _id: id, userId }, updates, { new: true });
};

const deleteTask = async (id, userId) => {
  const deleted = await Task.findOneAndDelete({ _id: id, userId });
  return Boolean(deleted);
};

module.exports = {
  listTasks,
  getTaskById,
  addTask,
  updateTask,
  deleteTask,
};
