const roleMiddleware = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Non authentifie' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      message: 'Acces refuse. Role requis: ' + roles.join(' ou ') + '. Votre role: ' + req.user.role
    });
  }
  next();
};

module.exports = { roleMiddleware };
