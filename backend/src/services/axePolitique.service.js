const prisma = require('../prisma');

const getAll = async () =>
  prisma.axePolitique.findMany({
    include: { planifications: true, kpis: true },
    orderBy: { priorite: 'asc' },
  });

const getOne = async (id) => {
  const axe = await prisma.axePolitique.findUnique({
    where: { id },
    include: { planifications: true, kpis: true, projets: true },
  });
  if (!axe) { const err = new Error('Axe politique introuvable'); err.statusCode = 404; throw err; }
  return axe;
};

const create = async ({ nom, description, priorite, documentsAssocies, planification, kpi }) => {
  // Validate trajectory coherence
  if (planification) {
    const { dureeAnnees, niveauFinal, annee1, annee2, annee3, annee4, annee5 } = planification;
    const annees = [annee1, annee2, annee3, annee4, annee5]
      .filter((_, i) => i < dureeAnnees)
      .map(Number);
    const derniere = annees[annees.length - 1];
    if (Number(derniere) !== Number(niveauFinal)) {
      const err = new Error(`Incohérence de trajectoire : la dernière année doit atteindre ${niveauFinal}% (valeur actuelle: ${derniere}%)`);
      err.statusCode = 400;
      throw err;
    }
  }

  return prisma.$transaction(async (tx) => {
    const newAxe = await tx.axePolitique.create({ data: { nom, description, priorite, documentsAssocies } });
    if (planification) await tx.planificationPluriannuelle.create({ data: { axeId: newAxe.id, ...planification } });
    if (kpi && kpi.nom)  await tx.kpi.create({ data: { axeId: newAxe.id, ...kpi } });
    return tx.axePolitique.findUnique({ where: { id: newAxe.id }, include: { planifications: true, kpis: true } });
  });
};

const update = async (id, data) => {
  const projetsEnCours = await prisma.projet.count({
    where: { axeId: id, statut: { in: ['EN_COURS', 'EN_PREPARATION'] } },
  });
  if (projetsEnCours > 0 && data.blockIfActive !== false) {
    const err = new Error("Action impossible : Cet axe politique possède des projets en cours d'exécution.");
    err.statusCode = 409;
    throw err;
  }
  return prisma.axePolitique.update({
    where: { id },
    data: { nom: data.nom, description: data.description, priorite: data.priorite, documentsAssocies: data.documentsAssocies },
  });
};

const remove = async (id) => {
  const projets = await prisma.projet.count({ where: { axeId: id } });
  if (projets > 0) {
    const err = new Error('Suppression impossible : cet axe possède des projets existants');
    err.statusCode = 409;
    throw err;
  }
  await prisma.$transaction([
    prisma.planificationPluriannuelle.deleteMany({ where: { axeId: id } }),
    prisma.kpi.deleteMany({ where: { axeId: id } }),
    prisma.axePolitique.delete({ where: { id } }),
  ]);
};

module.exports = { getAll, getOne, create, update, remove };
