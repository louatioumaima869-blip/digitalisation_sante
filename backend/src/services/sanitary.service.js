const prisma = require('../config/db');

// ─────────────────────────────
// GET ALL ENTITIES
// ─────────────────────────────
const getAllEntities = async (filters = {}) => {
  return prisma.sanitaryEntity.findMany({
    where: {
      ...(filters.type && { type: filters.type }),
      ...(filters.statut && { statut: filters.statut }),
      ...(filters.gouvernorat && { gouvernorat: filters.gouvernorat })
    },
    include: {
      parent: true
    },
    orderBy: [
      { type: 'asc' },
      { libelle: 'asc' }
    ]
  });
};

// ─────────────────────────────
// GET BY ID
// ─────────────────────────────
const getEntityById = async (id) => {
  const entity = await prisma.sanitaryEntity.findUnique({
    where: { id },
    include: { parent: true }
  });

  if (!entity) {
    throw { status: 404, message: "Structure sanitaire introuvable" };
  }

  return entity;
};

// ─────────────────────────────
// GET CHILDREN
// ─────────────────────────────
const getChildren = async (parentId) => {
  return prisma.sanitaryEntity.findMany({
    where: { parentId },
    include: { parent: true },
    orderBy: { libelle: 'asc' }
  });
};

// ─────────────────────────────
// CREATE ENTITY
// ─────────────────────────────
const createEntity = async (data) => {
  const exists = await prisma.sanitaryEntity.findFirst({
    where: { codeStructure: data.codeStructure }
  });

  if (exists) {
    throw { status: 400, message: "Code structure déjà existe" };
  }

  if (data.parentId) {
    const parent = await prisma.sanitaryEntity.findUnique({
      where: { id: data.parentId }
    });

    if (!parent) {
      throw { status: 400, message: "Structure parente introuvable" };
    }
  }

  return prisma.sanitaryEntity.create({ data });
};

// ─────────────────────────────
// UPDATE ENTITY
// ─────────────────────────────
const updateEntity = async (id, data) => {
  const exist = await prisma.sanitaryEntity.findUnique({ where: { id } });

  if (!exist) {
    throw { status: 404, message: "Structure introuvable" };
  }

  return prisma.sanitaryEntity.update({
    where: { id },
    data
  });
};

// ─────────────────────────────
// DELETE ENTITY (SAFE)
// ─────────────────────────────
const deleteEntity = async (id) => {
  const children = await prisma.sanitaryEntity.findFirst({
    where: { parentId: id }
  });

  if (children) {
    throw {
      status: 400,
      message: "Suppression bloquée: dépendances enfants existantes"
    };
  }

  return prisma.sanitaryEntity.delete({
    where: { id }
  });
};

// ─────────────────────────────
// TOGGLE STATUS
// ─────────────────────────────
const toggleStatut = async (id) => {
  const entity = await prisma.sanitaryEntity.findUnique({ where: { id } });

  if (!entity) {
    throw { status: 404, message: "Structure introuvable" };
  }

  return prisma.sanitaryEntity.update({
    where: { id },
    data: {
      statut: entity.statut === "couvert" ? "non_couvert" : "couvert"
    }
  });
};

// ─────────────────────────────
// ICS CALCULATION
// ─────────────────────────────
const calculateICS = async () => {
  const total = await prisma.sanitaryEntity.count({
    where: { type: { not: "ministere" } }
  });

  const couvertes = await prisma.sanitaryEntity.count({
    where: {
      statut: "couvert",
      type: { not: "ministere" }
    }
  });

  const ics = total > 0 ? (couvertes / total) * 100 : 0;

  const byType = await prisma.sanitaryEntity.groupBy({
    by: ["type"],
    _count: true,
    where: { type: { not: "ministere" } }
  });

  const byGouvernorat = await prisma.sanitaryEntity.groupBy({
    by: ["gouvernorat"],
    _count: true,
    where: {
      gouvernorat: { not: "" },
      type: { not: "ministere" }
    }
  });

  return {
    ics,
    total,
    couvertes,
    nonCouvertes: total - couvertes,
    byType,
    byGouvernorat,
    label: "ICS = (couvertes / total) × 100"
  };
};

module.exports = {
  getAllEntities,
  getEntityById,
  getChildren,
  createEntity,
  updateEntity,
  deleteEntity,
  calculateICS,
  toggleStatut
};