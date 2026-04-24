const prisma = require('../prisma');

const getDashboard = async () => {
  const [
    totalPropositions,
    propositionsByStatut,
    totalProjets,
    projetsByStatut,
    projetsByType,
    totalProgrammes,
    projetsBloqués,
    totalKpis,
    axesPolitiques,
  ] = await Promise.all([
    prisma.proposition.count(),
    prisma.proposition.groupBy({ by: ['statut'], _count: { _all: true } }),
    prisma.projet.count(),
    prisma.projet.groupBy({ by: ['statut'], _count: { _all: true } }),
    prisma.projet.groupBy({ by: ['typeProjet'], _count: { _all: true } }),
    prisma.programme.count(),
    prisma.projet.count({ where: { statut: 'BLOQUE' } }),
    prisma.kpi.count(),
    prisma.axePolitique.findMany({
      include: {
        planifications: true,
        projets: { select: { statut: true } },
        kpis: { select: { id: true, nom: true } },
      },
    }),
  ]);

  const axesAvancement = axesPolitiques.map((axe) => {
    const total    = axe.projets.length;
    const termines = axe.projets.filter((p) => ['TERMINE', 'CLOTURE'].includes(p.statut)).length;
    const enCours  = axe.projets.filter((p) => p.statut === 'EN_COURS').length;
    return {
      id: axe.id,
      nom: axe.nom,
      priorite: axe.priorite,
      totalProjets: total,
      projetsTermines: termines,
      projetsEnCours: enCours,
      tauxAvancement: total > 0 ? Math.round((termines / total) * 100) : 0,
      planification: axe.planifications[0] || null,
      kpis: axe.kpis,
    };
  });

  return {
    propositions: {
      total: totalPropositions,
      parStatut: propositionsByStatut.reduce(
        (acc, g) => ({ ...acc, [g.statut]: g._count._all }), {}
      ),
    },
    projets: {
      total: totalProjets,
      bloques: projetsBloqués,
      parStatut: projetsByStatut.reduce(
        (acc, g) => ({ ...acc, [g.statut]: g._count._all }), {}
      ),
      parType: projetsByType.reduce(
        (acc, g) => ({ ...acc, [g.typeProjet]: g._count._all }), {}
      ),
    },
    programmes: { total: totalProgrammes },
    kpis: { total: totalKpis },
    axes: axesAvancement,
  };
};

const getChaineCritique = async (axeId) => {
  const dependances = await prisma.dependanceProjet.findMany({
    where: axeId ? { projetEnfant: { axeId: parseInt(axeId) } } : {},
    include: {
      projetParent: { include: { structure: true, programme: true } },
      projetEnfant: { include: { structure: true, programme: true } },
    },
  });

  const chainesCritiques = dependances
    .filter((d) => !['TERMINE', 'CLOTURE'].includes(d.projetParent.statut))
    .map((d) => ({
      projetParent: {
        id:        d.projetParent.id,
        type:      d.projetParent.typeProjet,
        statut:    d.projetParent.statut,
        structure: d.projetParent.structure?.nom,
        programme: d.projetParent.programme?.annee,
      },
      projetEnfant: {
        id:        d.projetEnfant.id,
        type:      d.projetEnfant.typeProjet,
        statut:    d.projetEnfant.statut,
        structure: d.projetEnfant.structure?.nom,
      },
      typeDependance: d.typeDependance,
    }));

  const parentImpact = {};
  chainesCritiques.forEach((c) => {
    const pid = c.projetParent.id;
    if (!parentImpact[pid]) parentImpact[pid] = { ...c.projetParent, enfantsBloqués: 0 };
    parentImpact[pid].enfantsBloqués++;
  });

  const alertesPrioritéHaute = Object.values(parentImpact).filter(
    (p) => p.enfantsBloqués >= 10
  );

  return {
    chainesCritiques,
    parentImpact: Object.values(parentImpact).sort((a, b) => b.enfantsBloqués - a.enfantsBloqués),
    alertesPrioritéHaute,
    total: chainesCritiques.length,
  };
};

module.exports = { getDashboard, getChaineCritique };
