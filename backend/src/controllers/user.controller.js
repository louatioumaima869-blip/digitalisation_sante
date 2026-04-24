const userService = require('../services/user.service');

/**
 * GET /api/users
 */
exports.getAll = async (req, res) => {
  try {
    const users = await userService.getAll();
    res.json(users);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

/**
 * POST /api/users
 */
exports.create = async (req, res) => {
  const { nom, prenom, email, motDePasse, role } = req.body;

  if (!nom || !prenom || !email || !motDePasse || !role) {
    return res.status(400).json({ error: 'Tous les champs sont obligatoires' });
  }

  try {
    const user = await userService.create({ nom, prenom, email, motDePasse, role });
    res.status(201).json(user);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

/**
 * PUT /api/users/:id
 */
exports.update = async (req, res) => {
  const id = parseInt(req.params.id);
  const { nom, prenom, role } = req.body;

  try {
    const user = await userService.update(id, { nom, prenom, role });
    res.json(user);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

/**
 * DELETE /api/users/:id
 */
exports.remove = async (req, res) => {
  const targetId    = parseInt(req.params.id);
  const requesterId = req.user.id;

  try {
    await userService.remove(targetId, requesterId);
    res.json({ message: 'Utilisateur supprimé' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};
