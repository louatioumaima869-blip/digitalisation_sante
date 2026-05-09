const prisma = require('../config/db');

// ─────────────────────────────
// GET ALL LOGICIELS
// ─────────────────────────────
const getAllLogiciels = async (filters = {}) => {
  return prisma.logiciel.findMany({
    where: {
      ...(filters.statut && { statut: filters.statut }),
      ...(filters.typeLogiciel && { typeLogiciel: filters.typeLogiciel })
    },
    include: { modules: true },
    orderBy: { createdAt: 'desc' }
  });
};

// ─────────────────────────────
// GET BY ID
// ─────────────────────────────
const getLogicielById = async (id) => {
  const logiciel = await prisma.logiciel.findUnique({
    where: { id },
    include: { modules: true }
  });

  if (!logiciel) {
    throw { status: 404, message: "Logiciel introuvable" };
  }

  return logiciel;
};

// ─────────────────────────────
// CREATE LOGICIEL
// ─────────────────────────────
const createLogiciel = async (data) => {
  const exists = await prisma.logiciel.findUnique({
    where: { codeLogiciel: data.codeLogiciel }
  });

  if (exists) {
    throw { status: 400, message: "Code logiciel existe déjà" };
  }

  return prisma.logiciel.create({ data });
};

// ─────────────────────────────
// UPDATE LOGICIEL
// ─────────────────────────────
const updateLogiciel = async (id, data) => {
  const exist = await prisma.logiciel.findUnique({ where: { id } });

  if (!exist) {
    throw { status: 404, message: "Logiciel introuvable" };
  }

  return prisma.logiciel.update({
    where: { id },
    data
  });
};

// ─────────────────────────────
// DELETE LOGICIEL
// ─────────────────────────────
const deleteLogiciel = async (id) => {
  const exist = await prisma.logiciel.findUnique({ where: { id } });

  if (!exist) {
    throw { status: 404, message: "Logiciel introuvable" };
  }

  return prisma.logiciel.delete({ where: { id } });
};

// ─────────────────────────────
// STATS
// ─────────────────────────────
const getLogicielStats = async () => {
  const total = await prisma.logiciel.count();

  const actifs = await prisma.logiciel.count({
    where: { statut: "actif" }
  });

  const byType = await prisma.logiciel.groupBy({
    by: ["typeLogiciel"],
    _count: true
  });

  return {
    total,
    actifs,
    inactifs: total - actifs,
    byType
  };
};

// ─────────────────────────────
// ADD MODULE TO LOGICIEL
// ─────────────────────────────
const addModuleToLogiciel = async (logicielId, data) => {
  if (!data.codeModule) {
    throw { status: 400, message: "codeModule obligatoire" };
  }

  const logiciel = await prisma.logiciel.findUnique({
    where: { id: logicielId }
  });

  if (!logiciel) {
    throw { status: 404, message: "Logiciel introuvable" };
  }

  const exists = await prisma.module.findFirst({
    where: {
      codeModule: data.codeModule,
      logicielId: logicielId
    }
  });

  if (exists) {
    throw { status: 400, message: "Module déjà existant dans ce logiciel" };
  }

  return prisma.module.create({
    data: {
      ...data,
      logicielId
    }
  });
};

module.exports = {
  getAllLogiciels,
  getLogicielById,
  createLogiciel,
  updateLogiciel,
  deleteLogiciel,
  getLogicielStats,
  addModuleToLogiciel
};