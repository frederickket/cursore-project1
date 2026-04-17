const validateCreateTaskPayload = (payload) => {
  if (!payload || typeof payload !== "object") {
    return "Payload must be a JSON object.";
  }

  if (typeof payload.title !== "string" || payload.title.trim() === "") {
    return "Task title is required and must be a non-empty string.";
  }

  if (
    payload.description !== undefined &&
    typeof payload.description !== "string"
  ) {
    return "Task description must be a string.";
  }

  if (payload.completed !== undefined && typeof payload.completed !== "boolean") {
    return "Task completed must be a boolean.";
  }

  return null;
};

const validateUpdateTaskPayload = (payload) => {
  if (!payload || typeof payload !== "object") {
    return "Payload must be a JSON object.";
  }

  const hasValidField =
    payload.title !== undefined ||
    payload.description !== undefined ||
    payload.completed !== undefined;

  if (!hasValidField) {
    return "At least one of title, description, or completed must be provided.";
  }

  if (payload.title !== undefined) {
    if (typeof payload.title !== "string" || payload.title.trim() === "") {
      return "Task title must be a non-empty string.";
    }
  }

  if (payload.description !== undefined && typeof payload.description !== "string") {
    return "Task description must be a string.";
  }

  if (payload.completed !== undefined && typeof payload.completed !== "boolean") {
    return "Task completed must be a boolean.";
  }

  return null;
};

module.exports = {
  validateCreateTaskPayload,
  validateUpdateTaskPayload,
};
