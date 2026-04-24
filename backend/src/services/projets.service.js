// ═══════════════════════════════════════════
// projetService
// ═══════════════════════════════════════════
const prisma = require('../prisma');

const getAll = async (filters = {}) => {
  const where = {};
  if (filters.programmeId) where.programmeId = parseInt(filters.programmeId);
  if (filters.statut)      where.statut       = filters.statut;
  if (filters.typeProjet)  where.typeProjet    = filters.typeProjet;
  return prisma.projet.findMany({
    where,
    include: {
      structure: true, budget: true, axe: true,
      proposition: { select: { id: true, titre: true } },
      dependancesParent: { include: { projetEnfant: { select: { id: true, typeProjet: true, statut: true } } } },
      dependancesEnfant: { include: { projetParent: { select: { id: true, typeProjet: true, statut: true } } } },
    },
    orderBy: { dateCreation: 'desc' },
  });
};

const getOne = async (id) => {
  const projet = await prisma.projet.findUnique({
    where: { id },
    include: {
      structure: true, budget: true, axe: true,
      dependancesParent: { include: { projetEnfant: true } },
      dependancesEnfant: { include: { projetParent: true } },
    },
  });
  if (!projet) { const err = new Error('Projet introuvable'); err.statusCode = 404; throw err; }
  return projet;
};

const changeStatut = async (id, statut) => {
  const projet = await prisma.projet.findUnique({
    where: { id },
    include: { dependancesEnfant: { include: { projetParent: true }, where: { typeDependance: 'CONTRAIGNANT' } } },
  });
  if (!projet) { const err = new Error('Projet introuvable'); err.statusCode = 404; throw err; }

  if (statut === 'EN_COURS' && projet.dependancesEnfant.length > 0) {
    for (const dep of projet.dependancesEnfant) {
      const parent = dep.projetParent;
      if (!['TERMINE', 'CLOTURE'].includes(parent.statut)) {
        const err = new Error(`Action Impossible : Le prérequis "${parent.typeProjet}" (ID: ${parent.id}) n'est pas encore finalisé.`);
        err.statusCode = 423;
        err.extra = { projetParentId: parent.id, projetParentStatut: parent.statut };
        throw err;
      }
    }
  }

  if (projet.statut === 'TERMINE' && statut !== 'TERMINE') {
    const enfantsEnCours = await prisma.dependanceProjet.findMany({ where: { projetParentId: id }, include: { projetEnfant: true } });
    const affected = enfantsEnCours.filter((d) => d.projetEnfant.statut === 'EN_COURS');
    if (affected.length > 0) {
      await prisma.projet.update({ where: { id }, data: { statut } });
      return { warning: `Alerte : La réouverture rend instable ${affected.length} projet(s) enfant(s) en cours.`, affected: affected.map((d) => ({ id: d.projetEnfant.id, type: d.projetEnfant.typeProjet })) };
    }
  }

  return prisma.projet.update({ where: { id }, data: { statut } });
};

const setBudget = async (projetId, { montantPropose, montantValide }) => {
  if (montantValide !== undefined && montantPropose !== undefined && montantValide > montantPropose) {
    const err = new Error('Montant disponible doit être ≤ montant validé'); err.statusCode = 400; throw err;
  }
  return prisma.budget.upsert({
    where: { projetId },
    update: { montantPropose, montantValide, montantDisponible: montantValide },
    create: { projetId, montantPropose, montantValide, montantDisponible: montantValide },
  });
};

const addDependance = async (projetEnfantId, { projetParentId, typeDependance }) => {
  async function hasCircularDep(enfantId, parentId) {
    const parents = await prisma.dependanceProjet.findMany({ where: { projetEnfantId: parentId } });
    for (const p of parents) {
      if (p.projetParentId === enfantId) return true;
      if (await hasCircularDep(enfantId, p.projetParentId)) return true;
    }
    return false;
  }

  if (await hasCircularDep(projetEnfantId, projetParentId)) {
    const err = new Error('Dépendance circulaire détectée'); err.statusCode = 400; throw err;
  }

  const enfant = await prisma.projet.findUnique({ where: { id: projetEnfantId }, include: { programme: true } });
  const parent = await prisma.projet.findUnique({ where: { id: projetParentId }, include: { programme: true } });

  let warning = null;
  if (enfant.programme.annee !== parent.programme.annee) {
    warning = `Attention : le prérequis appartient à l'exercice ${parent.programme.annee}`;
  }

  const dep = await prisma.dependanceProjet.create({ data: { projetEnfantId, projetParentId, typeDependance: typeDependance || 'CONTRAIGNANT' } });
  await prisma.projet.update({ where: { id: projetEnfantId }, data: { statut: 'EN_ATTENTE_PREREQUIS' } });
  return { dependance: dep, warning };
};

module.exports = { getAll, getOne, changeStatut, setBudget, addDependance };
