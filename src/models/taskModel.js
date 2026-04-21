const createTask = ({ id, userId, title, description = "", completed = false }) => ({
  id,
  userId,
  title,
  description,
  completed,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

module.exports = {
  createTask,
};
