const jwt = require('jsonwebtoken');


/**
 * Middleware: verify JWT token from Authorization header
 * Attaches decoded payload to req.user
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant ou invalide' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Token expiré ou invalide' });
  }
};

/**
 * Middleware: check that req.user.role is in the allowed list
 * Usage: authorize('DECIDEUR', 'ADMINISTRATEUR_CENTRAL')
 */
const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Accès refusé : rôle insuffisant' });
  }
  next();
};

module.exports = { authenticate, authorize };
