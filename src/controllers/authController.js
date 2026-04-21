const { registerUser, loginUser } = require("../services/authService");
const {
  validateRegisterPayload,
  validateLoginPayload,
} = require("../utils/authValidation");

const register = async (req, res) => {
  const validationError = validateRegisterPayload(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const result = await registerUser(req.body);
  if (result.error) {
    return res.status(409).json({ message: result.error });
  }

  return res.status(201).json(result);
};

const login = async (req, res) => {
  const validationError = validateLoginPayload(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const result = await loginUser(req.body);
  if (result.error) {
    return res.status(401).json({ message: result.error });
  }

  return res.json(result);
};

module.exports = {
  register,
  login,
};
