const prisma = require('../prisma');

const getAll = async () =>
  prisma.programme.findMany({
    include: { projets: { include: { structure: true, budget: true } } },
    orderBy: { annee: 'desc' },
  });

const getOne = async (id) => {
  const prog = await prisma.programme.findUnique({
    where: { id },
    include: {
      projets: {
        include: {
          structure: true, budget: true, axe: true,
          proposition: { select: { id: true, titre: true } },
          dependancesParent: { include: { projetEnfant: true } },
        },
      },
    },
  });
  if (!prog) { const err = new Error('Programme introuvable'); err.statusCode = 404; throw err; }
  return prog;
};

const create = async ({ annee, nom }) =>
  prisma.programme.create({ data: { annee, nom, statut: 'EN_PREPARATION' } });

const valider = async (id) =>
  prisma.programme.update({ where: { id }, data: { statut: 'VALIDE' } });

const setBudget = async (id, { montantPropose, montantValide }) => {
  if (montantValide > montantPropose) {
    const err = new Error('Le montant validé ne peut pas dépasser le montant proposé');
    err.statusCode = 400; throw err;
  }
  return prisma.programme.update({ where: { id }, data: { montantPropose, montantValide, montantDisponible: montantValide } });
};

const getBesoinsDisponibles = async () => {
  const avecProjets = await prisma.projet.findMany({
    where: { propositionId: { not: null } },
    select: { propositionId: true },
    distinct: ['propositionId'],
  });
  const dejaAffectes = avecProjets.map((p) => p.propositionId);
  return prisma.proposition.findMany({
    where: { statut: 'APPROUVE', id: { notIn: dejaAffectes } },
    include: { arbitrage: { include: { axe: { select: { id: true, nom: true } } } } },
    orderBy: { dateCreation: 'desc' },
  });
};

const getReliquats = async (programmeId) =>
  prisma.projet.findMany({
    where: { programmeId, statut: { notIn: ['TERMINE', 'CLOTURE', 'REPORTE', 'ABANDONNE'] } },
    include: { structure: true, budget: true },
  });

const importerBesoins = async (programmeId, items) => {
  const programme = await prisma.programme.findUnique({ where: { id: programmeId } });
  if (!programme) { const err = new Error('Programme introuvable'); err.statusCode = 404; throw err; }
  if (programme.statut !== 'EN_PREPARATION') {
    const err = new Error("Impossible d'ajouter des projets après validation du programme");
    err.statusCode = 403; throw err;
  }

  const projetsCreés = [];
  for (const { propositionId, structureId } of items) {
    const proposition = await prisma.proposition.findUnique({ where: { id: propositionId }, include: { arbitrage: true } });
    if (!proposition || proposition.statut !== 'APPROUVE') continue;
    if (!proposition.arbitrage?.axeId) continue;
    const structure = await prisma.structure.findUnique({ where: { id: parseInt(structureId) } });
    if (!structure) continue;

    const [cab, acq, dep] = await Promise.all([
      prisma.projet.create({ data: { programmeId, propositionId, structureId: structure.id, typeProjet: 'CABLAGE',     statut: 'EN_PREPARATION',    axeId: proposition.arbitrage.axeId } }),
      prisma.projet.create({ data: { programmeId, propositionId, structureId: structure.id, typeProjet: 'ACQUISITION',  statut: 'EN_PREPARATION',    axeId: proposition.arbitrage.axeId } }),
      prisma.projet.create({ data: { programmeId, propositionId, structureId: structure.id, typeProjet: 'DEPLOIEMENT',  statut: 'EN_ATTENTE_PREREQUIS', axeId: proposition.arbitrage.axeId } }),
    ]);
    await prisma.dependanceProjet.create({ data: { projetEnfantId: dep.id, projetParentId: cab.id, typeDependance: 'CONTRAIGNANT' } });
    projetsCreés.push(cab, acq, dep);
  }
  return projetsCreés;
};

const report = async (ancienId, projetIds) => {
  const ancienProgramme = await prisma.programme.findUnique({ where: { id: ancienId } });
  if (!ancienProgramme) { const err = new Error('Programme introuvable'); err.statusCode = 404; throw err; }

  const nouveauProgramme = await prisma.programme.create({
    data: { annee: ancienProgramme.annee + 1, nom: `Programme ${ancienProgramme.annee + 1}`, statut: 'EN_PREPARATION' },
  });

  const reports = [];
  for (const projetId of projetIds) {
    const existingReport = await prisma.report.findFirst({ where: { projetId, nouveauProgrammeId: nouveauProgramme.id } });
    if (existingReport) continue;
    const projet = await prisma.projet.findUnique({ where: { id: projetId } });
    if (!projet || ['CLOTURE', 'TERMINE'].includes(projet.statut)) continue;

    const nouveauProjet = await prisma.projet.create({
      data: { programmeId: nouveauProgramme.id, propositionId: projet.propositionId, structureId: projet.structureId, typeProjet: projet.typeProjet, statut: 'EN_PREPARATION', axeId: projet.axeId, application: projet.application },
    });
    await prisma.projet.update({ where: { id: projetId }, data: { statut: 'REPORTE' } });
    const r = await prisma.report.create({
      data: { ancienProgrammeId: ancienId, nouveauProgrammeId: nouveauProgramme.id, projetId: nouveauProjet.id, statut: 'REPORTE' },
    });
    reports.push(r);
  }
  return { reports, nouveauProgramme };
};

module.exports = { getAll, getOne, create, valider, setBudget, getBesoinsDisponibles, getReliquats, importerBesoins, report };
