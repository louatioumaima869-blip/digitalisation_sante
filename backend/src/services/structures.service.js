// backend/src/services/structure.service.js
const prisma = require('../prisma');
async function getAll(type) {
  return prisma.structure.findMany({ where: { actif: true, ...(type ? { type } : {}) }, include: { _count: { select: { projets: true, conduites: true } } }, orderBy: [{ type: 'asc' }, { nom: 'asc' }] });
}
async function getById(id) {
  const s = await prisma.structure.findUnique({ where: { id }, include: { conduites: { include: { service: true } }, projets: { include: { programme: { select: { annee: true } } } } } });
  if (!s) throw { status: 404, message: 'Structure introuvable' };
  return s;
}
module.exports = { getAll, getById };
