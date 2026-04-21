const validateRegisterPayload = (payload) => {
  if (!payload || typeof payload !== "object") {
    return "Payload must be a JSON object.";
  }

  if (typeof payload.name !== "string" || payload.name.trim().length < 2) {
    return "Name is required and must be at least 2 characters.";
  }

  if (typeof payload.email !== "string" || !payload.email.includes("@")) {
    return "Email is required and must be valid.";
  }

  if (typeof payload.password !== "string" || payload.password.length < 6) {
    return "Password is required and must be at least 6 characters.";
  }

  return null;
};

const validateLoginPayload = (payload) => {
  if (!payload || typeof payload !== "object") {
    return "Payload must be a JSON object.";
  }

  if (typeof payload.email !== "string" || payload.email.trim() === "") {
    return "Email is required.";
  }

  if (typeof payload.password !== "string" || payload.password === "") {
    return "Password is required.";
  }

  return null;
};

module.exports = {
  validateRegisterPayload,
  validateLoginPayload,
};
