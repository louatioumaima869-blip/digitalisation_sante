const prisma = require('../config/db');
const depService = require('./dependance.service');

// ─────────────────────────────
// GET ALL MODULES
// ─────────────────────────────
const getAllModules = async (filters = {}) => {
  return prisma.module.findMany({
    where: {
      ...(filters.logicielId && { logicielId: filters.logicielId })
    },
    include: {
      logiciel: true,
      dependances: true
    }
  });
};

// ─────────────────────────────
// CREATE MODULE (ANTI DUPLICATION)
// ─────────────────────────────
const createModule = async (data) => {
  if (!data.codeModule) {
    throw { status: 400, message: "codeModule obligatoire" };
  }

  const exists = await prisma.module.findFirst({
    where: {
      codeModule: data.codeModule,
      logicielId: data.logicielId
    }
  });

  if (exists) {
    throw { status: 400, message: "Module déjà existant pour ce logiciel" };
  }

  return prisma.module.create({ data });
};

// ─────────────────────────────
// DELETE MODULE (DEPENDENCY SAFE)
// ─────────────────────────────
const deleteModule = async (id) => {
  const dependance = await prisma.dependance.findFirst({
    where: {
      OR: [
        { sourceId: id },
        { targetId: id }
      ]
    }
  });

  if (dependance) {
    throw {
      status: 400,
      message: "Suppression bloquée: module utilisé dans des dépendances"
    };
  }

  return prisma.module.delete({
    where: { id }
  });
};

module.exports = {
  getAllModules,
  createModule,
  deleteModule
};