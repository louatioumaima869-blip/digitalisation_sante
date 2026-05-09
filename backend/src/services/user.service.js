const bcrypt = require('bcryptjs');
const prisma = require('../prisma');

const ROLES_VALIDES = [
  'CORRESPONDANT_INFORMATIQUE',
  'DECIDEUR',
  'ADMINISTRATEUR_CENTRAL',
  'COORDINATEUR_REGIONAL',
  'RESPONSABLE_MISSION',
  'CHEF_DE_PROJET',
  'GESTIONNAIRE_DE_PROGRAMME',
  'GESTIONNAIRE_FIANACIERE',
];

/**
 * Get all users (admin only).
 */
const getAll = async () => {
  return prisma.user.findMany({
    select: { id: true, nom: true, prenom: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
};

/**
 * Create a new user (admin only).
 */
const create = async ({ nom, prenom, email, motDePasse, role }) => {
  if (!ROLES_VALIDES.includes(role)) {
    const err = new Error(`Rôle invalide. Valeurs : ${ROLES_VALIDES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    const err = new Error('Email déjà utilisé');
    err.statusCode = 409;
    throw err;
  }

  const hash = await bcrypt.hash(motDePasse, 10);

  return prisma.user.create({
    data: { nom, prenom, email, motDePasse: hash, role },
    select: { id: true, nom: true, prenom: true, email: true, role: true, createdAt: true },
  });
};

/**
 * Update a user's nom, prenom, role (admin only).
 */
const update = async (id, { nom, prenom, role }) => {
  return prisma.user.update({
    where: { id },
    data: { nom, prenom, role },
    select: { id: true, nom: true, prenom: true, email: true, role: true },
  });
};

/**
 * Delete a user (admin only).
 * Throws if trying to delete own account.
 */
const remove = async (targetId, requesterId) => {
  if (targetId === requesterId) {
    const err = new Error('Impossible de supprimer votre propre compte');
    err.statusCode = 400;
    throw err;
  }

  await prisma.user.delete({ where: { id: targetId } });
};

/**
 * Find a single user by email.
 * FIX: was using req.email (bug) — now takes plain email string
 */
const findByEmail = async (email) => {
  return prisma.user.findUnique({ where: { email } });
};

module.exports = { getAll, create, update, remove, findByEmail };
