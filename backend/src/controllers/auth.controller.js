const authService = require('../services/auth.service');

/**
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
  const { nom, prenom, email, motDePasse, role } = req.body;

  if (!nom || !prenom || !email || !motDePasse) {
    return res.status(400).json({ error: 'Champs obligatoires manquants' });
  }

  try {
    const user = await authService.register({ nom, prenom, email, motDePasse, role });
    res.status(201).json({ message: 'Utilisateur créé', user });
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

/**
 * POST /api/auth/login
 * FIX: no longer calls userController.findByOne(req, res) which caused req/res undefined
 * Now calls authService.login() cleanly
 */
exports.login = async (req, res) => {
  const { email, motDePasse } = req.body;

  try {
    const result = await authService.login({ email, motDePasse });
    res.json(result);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

/**
 * GET /api/auth/me
 * FIX: was using User.findByPk(req.userId) — Sequelize API, not Prisma
 * Now reads from req.user.id set by authenticate middleware
 */
exports.getMe = async (req, res) => {
  try {
    const user = await authService.getMe(req.user.id);
    res.json(user);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};
