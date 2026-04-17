const createTask = ({ id, title, description = "", completed = false }) => ({
  id,
  title,
  description,
  completed,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

module.exports = {
  createTask,
};
