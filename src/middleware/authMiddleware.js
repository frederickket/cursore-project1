const { verifyToken } = require("../services/authService");

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Authentication required." });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }

  req.user = {
    id: decoded.id,
    email: decoded.email,
  };

  return next();
};

module.exports = {
  requireAuth,
};
