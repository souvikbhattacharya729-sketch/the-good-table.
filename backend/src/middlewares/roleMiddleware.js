/**
 * Role-based access control middleware.
 * Rejects authenticated users whose role is not in the allowed list.
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. Requires role: ${allowedRoles.join(' or ')}.`,
      });
    }
    next();
  };
};

module.exports = { authorizeRoles };
