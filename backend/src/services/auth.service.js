const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const prisma = require('../prisma');

/**
 * Register a new user.
 * Returns the created user (without password).
 */
const register = async ({ nom, prenom, email, motDePasse, role }) => {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    const err = new Error('Email déjà utilisé');
    err.statusCode = 409;
    throw err;
  }

  const hash = await bcrypt.hash(motDePasse, 10);

  const user = await prisma.user.create({
    data: {
      nom,
      prenom,
      email,
      motDePasse: hash,
      role: role || 'CORRESPONDANT_INFORMATIQUE',
    },
    select: { id: true, nom: true, prenom: true, email: true, role: true },
  });

  return user;
};

/**
 * Login: verify credentials and return JWT token + user info.
 * Throws with statusCode if credentials are invalid.
 */
const login = async ({ email, motDePasse }) => {
  if (!email || !motDePasse) {
    const err = new Error('Email et mot de passe requis');
    err.statusCode = 400;
    throw err;
  }

  // FIX: was `req.email` (bug) — now correctly uses the email parameter
  const user = await prisma.users.findUnique({ where: { email } });

  if (!user) {
    const err = new Error('Email ou mot de passe incorrect');
    err.statusCode = 401;
    throw err;
  }

  // FIX: was comparing req.body.password vs user.password (wrong field names)
  const isValid = await bcrypt.compare(motDePasse, user.motDePasse);

  if (!isValid) {
    const err = new Error('Email ou mot de passe incorrect');
    err.statusCode = 401;
    throw err;
  }

  // FIX: was using hardcoded SECRET "secret" — now uses process.env.JWT_SECRET
  const token = jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return {
    token,
    user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role },
  };
};

/**
 * Get current authenticated user by id.
 * FIX: was using Sequelize User.findByPk — now uses Prisma correctly
 */
const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, nom: true, prenom: true, email: true, role: true },
  });

  if (!user) {
    const err = new Error('Utilisateur introuvable');
    err.statusCode = 404;
    throw err;
  }

  return user;
};

module.exports = { register, login, getMe };
