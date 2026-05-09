// backend/src/services/dashboard.service.js
const prisma = require('../prisma');

async function getStats() {
  const [byStatut, byType, byApp, total, exploites, risques, structures, axes] = await Promise.all([
    prisma.projet.groupBy({ by: ['statut'], _count: { statut: true } }),
    prisma.projet.groupBy({ by: ['typeProjet'], _count: { typeProjet: true } }),
    prisma.projet.groupBy({ by: ['application'], _count: { application: true }, orderBy: { _count: { application: 'desc' } }, take: 10 }),
    prisma.projet.count(),
    prisma.projet.count({ where: { statut: 'EXPLOITEE' } }),
    prisma.projet.findMany({ where: { risque: true }, include: { structure: { select: { nom: true } } }, take: 10 }),
    prisma.structure.count({ where: { actif: true } }),
    prisma.axePolitique.findMany({
      where: { actif: true },
      include: {
        trajectoires: { orderBy: { annee: 'desc' }, take: 1 },
        _count: { select: { projets: true } },
      },
      take: 5,
    }),
  ]);

  // Alertes blocage politique : indicateur stagne car câblage non rempli
  const alertesBlocage = await prisma.axePolitique.findMany({
    where: { actif: true },
    include: {
      projets: {
        where: { typeProjet: 'CABLAGE', statut: { notIn: ['EXPLOITEE', 'TERMINEE'] } },
        include: { structure: { select: { nom: true } } },
        take: 5,
      },
    },
  });

  const alertes = alertesBlocage
    .filter(a => a.projets.length > 0)
    .map(a => ({
      axe:     a.titre,
      message: `Blocage politique : ${a.projets.length} câblage(s) non finalisé(s) bloquent la progression`,
      projets: a.projets.map(p => ({ nom: p.nom, structure: p.structure?.nom, statut: p.statut })),
    }));

  return {
    projets: {
      total, exploites,
      taux: total > 0 ? Math.round(exploites / total * 100) : 0,
      byStatut:      byStatut.map(s => ({ statut: s.statut, count: s._count.statut })),
      byType:        byType.map(t => ({ type: t.typeProjet, count: t._count.typeProjet })),
      byApplication: byApp.map(a => ({ application: a.application, count: a._count.application })),
      risques,
    },
    structures: { total: structures },
    axes: axes.map(a => ({
      titre:      a.titre,
      valeur:     a.trajectoires[0]?.valeurCible,
      valeurReel: a.trajectoires[0]?.valeurReelle,
      annee:      a.trajectoires[0]?.annee,
      nbProjets:  a._count.projets,
    })),
    alertesBlocage: alertes,
  };
}

async function getChaineCritique(programmeId) {
  const projets = await prisma.projet.findMany({
    where: programmeId ? { programmeId } : {},
    include: {
      structure:   { select: { nom: true } },
      axe:         { select: { titre: true } },
      dependances: { include: { projetCible: { select: { id: true, nom: true, statut: true } } } },
      dependantDe: { include: { projetSource: { select: { id: true, nom: true, statut: true } } } },
    },
  });

  const couleur = (p) => {
    if (['RISQUE','NON_INSTALLE','ABANDONNEE'].includes(p.statut)) return 'ROUGE';
    if (['DEPLOYEMENT_EN_COURS','EN_COURS'].includes(p.statut))    return 'ORANGE';
    if (p.statut === 'EXPLOITEE')                                  return 'VERT';
    return 'GRIS';
  };

  const noeuds = projets.map(p => ({
    id: p.id, nom: p.nom, statut: p.statut, structure: p.structure?.nom, axe: p.axe?.titre,
    couleur: couleur(p),
    parents: p.dependantDe.map(d => ({ id: d.projetSource.id, nom: d.projetSource.nom })),
    enfants: p.dependances.map(d => ({ id: d.projetCible.id,  nom: d.projetCible.nom  })),
  }));

  return { noeuds, total: projets.length };
}

module.exports = { getStats, getChaineCritique };

