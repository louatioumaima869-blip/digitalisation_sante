const prisma = require('../config/db');

// ➕ CREATE DEPENDANCE MODULE
const createDependance = async (sourceId, targetId, type = "FINISH_TO_START") => {
  if (sourceId === targetId) {
    throw { status: 400, message: "Auto-dépendance interdite" };
  }

  const [source, target] = await Promise.all([
    prisma.module.findUnique({ where: { id: sourceId } }),
    prisma.module.findUnique({ where: { id: targetId } })
  ]);

  if (!source || !target) {
    throw { status: 404, message: "Module introuvable" };
  }

  if (source.logicielId !== target.logicielId) {
    throw { status: 400, message: "Modules doivent appartenir au même logiciel" };
  }

  const exists = await prisma.dependance.findFirst({
    where: {
      type: "MODULE",
      sourceId,
      targetId
    }
  });

  if (exists) {
    throw { status: 400, message: "Dépendance existe déjà" };
  }

  return prisma.dependance.create({
    data: {
      type: "MODULE",
      sourceId,
      targetId
    }
  });
};

// 🔍 GET DEPENDANCES BY MODULE
const getDependances = async (moduleId) => {
  return prisma.dependance.findMany({
    where: {
      type: "MODULE",
      OR: [
        { sourceId: moduleId },
        { targetId: moduleId }
      ]
    }
  });
};

// ❌ CHECK DEPENDENCIES
const checkDependencies = async (id) => {
  return prisma.dependance.findFirst({
    where: {
      OR: [
        { sourceId: id },
        { targetId: id }
      ]
    }
  });
};

// 🗑️ SAFE DELETE MODULE
const safeDeleteModule = async (id) => {
  const dep = await checkDependencies(id);

  if (dep) {
    throw { status: 400, message: "Suppression bloquée: dépendances existantes" };
  }

  return prisma.module.delete({ where: { id } });
};

module.exports = {
  createDependance,
  getDependances,
  safeDeleteModule
};const prisma = require('../config/db');

// ➕ CREATE DEPENDANCE MODULE
const createDependance = async (sourceId, targetId, type = "FINISH_TO_START") => {
  if (sourceId === targetId) {
    throw { status: 400, message: "Auto-dépendance interdite" };
  }

  const [source, target] = await Promise.all([
    prisma.module.findUnique({ where: { id: sourceId } }),
    prisma.module.findUnique({ where: { id: targetId } })
  ]);

  if (!source || !target) {
    throw { status: 404, message: "Module introuvable" };
  }

  if (source.logicielId !== target.logicielId) {
    throw { status: 400, message: "Modules doivent appartenir au même logiciel" };
  }

  const exists = await prisma.dependance.findFirst({
    where: {
      type: "MODULE",
      sourceId,
      targetId
    }
  });

  if (exists) {
    throw { status: 400, message: "Dépendance existe déjà" };
  }

  return prisma.dependance.create({
    data: {
      type: "MODULE",
      sourceId,
      targetId
    }
  });
};

// 🔍 GET DEPENDANCES BY MODULE
const getDependances = async (moduleId) => {
  return prisma.dependance.findMany({
    where: {
      type: "MODULE",
      OR: [
        { sourceId: moduleId },
        { targetId: moduleId }
      ]
    }
  });
};

// ❌ CHECK DEPENDENCIES
const checkDependencies = async (id) => {
  return prisma.dependance.findFirst({
    where: {
      OR: [
        { sourceId: id },
        { targetId: id }
      ]
    }
  });
};

// 🗑️ SAFE DELETE MODULE
const safeDeleteModule = async (id) => {
  const dep = await checkDependencies(id);

  if (dep) {
    throw { status: 400, message: "Suppression bloquée: dépendances existantes" };
  }

  return prisma.module.delete({ where: { id } });
};

module.exports = {
  createDependance,
  getDependances,
  safeDeleteModule
};