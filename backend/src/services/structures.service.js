const prisma = require('../prisma');

const TYPES_VALIDES = ['HR', 'HC', 'EPS', 'Autre'];

const getAll = async () =>
  prisma.structure.findMany({
    include: { services: true },
    orderBy: { nom: 'asc' },
  });

const getOne = async (id) => {
  const structure = await prisma.structure.findUnique({
    where: { id },
    include: { services: true, projets: { include: { budget: true } } },
  });
  if (!structure) {
    const err = new Error('Structure introuvable');
    err.statusCode = 404;
    throw err;
  }
  return structure;
};

const create = async ({ nom, type, region }) => {
  if (!TYPES_VALIDES.includes(type)) {
    const err = new Error(`Type invalide. Valeurs acceptées : ${TYPES_VALIDES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }
  return prisma.structure.create({ data: { nom, type, region } });
};

const update = async (id, { nom, type, region }) => {
  const exists = await prisma.structure.findUnique({ where: { id } });
  if (!exists) {
    const err = new Error('Structure introuvable');
    err.statusCode = 404;
    throw err;
  }
  return prisma.structure.update({ where: { id }, data: { nom, type, region } });
};

const createService = async (structureId, { nom, code, nombre }) => {
  const exists = await prisma.structure.findUnique({ where: { id: structureId } });
  if (!exists) {
    const err = new Error('Structure introuvable');
    err.statusCode = 404;
    throw err;
  }
  return prisma.service.create({
    data: { nom, code, nombre: nombre ? parseInt(nombre) : null, structureId },
  });
};

const removeService = async (serviceId) => {
  const exists = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!exists) {
    const err = new Error('Service introuvable');
    err.statusCode = 404;
    throw err;
  }
  await prisma.service.delete({ where: { id: serviceId } });
};

module.exports = { getAll, getOne, create, update, createService, removeService };
