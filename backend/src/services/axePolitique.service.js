// backend/src/services/axe.service.js
const prisma = require('../prisma');

// UC-A3 E2 : vérification cohérence mathématique
function verifierCoherenceTrajectoires(trajectoires, seuilFinal) {
  for (const t of trajectoires) {
    if (t.valeurCible < 0 || t.valeurCible > 1)
      return `Année ${t.annee} : valeur doit être entre 0 et 1`;
  }

  const sorted = [...trajectoires].sort((a, b) => a.annee - b.annee);
  const derniere = sorted[sorted.length - 1];

  if (derniere && Math.abs(derniere.valeurCible - seuilFinal) > 0.001)
    return `Incohérence : la dernière trajectoire (${derniere.valeurCible * 100}%) n'atteint pas le seuil final (${seuilFinal * 100}%)`;

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].valeurCible < sorted[i - 1].valeurCible)
      return `Incohérence : ${sorted[i].annee} (${sorted[i].valeurCible*100}%) < ${sorted[i-1].annee} (${sorted[i-1].valeurCible*100}%)`;
  }

  return null;
}

// UC-A3 règle unicité : un même module ne peut être KPI de deux axes sur la même période
async function verifierUniciteKPI(application, moduleKPI, dureeAns, excludeId) {
  if (!application || !moduleKPI) return null;

  const axeExistant = await prisma.axePolitique.findFirst({
    where: {
      application,
      moduleKPI,
      actif: true,
      id: excludeId ? { not: excludeId } : undefined,
    },
  });

  if (axeExistant) 
    return `Un axe actif utilise déjà "${application} / ${moduleKPI}" comme KPI. Règle d'unicité violée.`;

  return null;
}

// Récupérer tous les axes actifs
async function getAll() {
  return prisma.axePolitique.findMany({
    where: { actif: true },
    include: {
      trajectoires: { orderBy: { annee: 'asc' } },
      perimetres: { include: { structure: { select: { nom: true } }, service: { select: { nom: true } }, unite: { select: { nom: true, statut: true } } } },
      createdBy: { select: { nom: true, prenom: true } },
      _count: { select: { projets: true, propositions: true } },
    },
    orderBy: { priorite: 'desc' },
  });
}

// Récupérer un axe par son ID
async function getById(id) {
  const axe = await prisma.axePolitique.findUnique({
    where: { id },
    include: {
      trajectoires: { orderBy: { annee: 'asc' } },
      historique: { orderBy: { modifieLe: 'desc' }, take: 20 },
      perimetres: { include: { structure: true, service: true, unite: true } },
      createdBy: { select: { nom: true, prenom: true } },
    },
  });

  if (!axe) throw { status: 404, message: 'Axe introuvable' };
  return axe;
}

// Créer un nouvel axe
async function create(data, userId) {
  const { titre, description, priorite, application, moduleKPI, seuilFinal, dureeAns, trajectoires, perimetres } = data;

  if (!titre) throw { status: 400, message: 'Titre requis' };

  const errUnique = await verifierUniciteKPI(application, moduleKPI, dureeAns);
  if (errUnique) throw { status: 400, message: errUnique };

  if (trajectoires?.length) {
    const errCoh = verifierCoherenceTrajectoires(trajectoires, seuilFinal || 1.0);
    if (errCoh) throw { status: 400, message: errCoh };
  }

  return prisma.axePolitique.create({
    data: {
      titre,
      description: description || null,
      priorite: priorite || 1,
      application: application || null,
      moduleKPI: moduleKPI || null,
      seuilFinal: seuilFinal || 1.0,
      dureeAns: dureeAns || 3,
      createdById: userId,
      trajectoires: trajectoires ? { create: trajectoires.map(t => ({ annee: t.annee, valeurCible: t.valeurCible })) } : undefined,
      perimetres: perimetres ? { create: perimetres.map(p => ({ structureId: p.structureId, serviceId: p.serviceId || null, uniteId: p.uniteId || null })) } : undefined,
    },
    include: { trajectoires: true, perimetres: true },
  });
}

// Mettre à jour un axe existant
async function update(id, data, anneeEnCours) {
  const axe = await prisma.axePolitique.findUnique({ where: { id }, include: { trajectoires: true } });
  if (!axe) throw { status: 404, message: 'Axe introuvable' };

  if (axe.verrouilleCible && data.trajectoires) {
    const anneeCourante = anneeEnCours || new Date().getFullYear();
    const trajPassees = data.trajectoires.filter(t => t.annee <= anneeCourante);
    if (trajPassees.length > 0)
      throw { status: 400, message: `Action impossible : Cet axe possède des projets en cours. Vous pouvez uniquement ajuster les cibles des années futures (> ${anneeCourante}).` };
  }

  if (data.trajectoires?.length) {
    const errCoh = verifierCoherenceTrajectoires(data.trajectoires, data.seuilFinal || axe.seuilFinal);
    if (errCoh) throw { status: 400, message: errCoh };
  }

  if (data.application || data.moduleKPI) {
    const errUnique = await verifierUniciteKPI(data.application || axe.application, data.moduleKPI || axe.moduleKPI, null, id);
    if (errUnique) throw { status: 400, message: errUnique };
  }

  await prisma.$transaction(async (tx) => {
    if (data.titre && data.titre !== axe.titre)
      await tx.historiqueAxe.create({ data: { axeId: id, champ: 'titre', ancienneValeur: axe.titre, nouvelleValeur: data.titre } });

    await tx.axePolitique.update({
      where: { id },
      data: {
        titre: data.titre || axe.titre,
        description: data.description ?? axe.description,
        priorite: data.priorite ?? axe.priorite,
        seuilFinal: data.seuilFinal ?? axe.seuilFinal,
      },
    });

    if (data.trajectoires) {
      for (const t of data.trajectoires) {
        const ex = axe.trajectoires.find(tr => tr.annee === t.annee);
        if (ex && ex.valeurCible !== t.valeurCible) {
          await tx.historiqueAxe.create({ data: { axeId: id, champ: `valeurCible_${t.annee}`, ancienneValeur: String(ex.valeurCible), nouvelleValeur: String(t.valeurCible), motif: data.motifRevision } });
          await tx.trajectoireAxe.update({ where: { id: ex.id }, data: { valeurCible: t.valeurCible } });
        } else if (!ex) {
          await tx.trajectoireAxe.create({ data: { axeId: id, annee: t.annee, valeurCible: t.valeurCible } });
        }
      }
    }
  });

  return prisma.axePolitique.findUnique({
    where: { id },
    include: { trajectoires: { orderBy: { annee: 'asc' } }, perimetres: true, historique: { orderBy: { modifieLe: 'desc' }, take: 10 } }
  });
}

// Suppression contrôlée (soft delete)
async function softDelete(id) {
  const projetsActifs = await prisma.projet.count({
    where: { axeId: id, statut: { notIn: ['ABANDONNEE', 'TERMINEE', 'EXPLOITEE'] } },
  });

  if (projetsActifs > 0) {
    throw {
      status: 400,
      message: `Action impossible : Cet axe politique possède ${projetsActifs} projet(s) en cours d'exécution. Vous pouvez uniquement ajuster les cibles des années futures.`,
    };
  }

  return prisma.axePolitique.update({
    where: { id },
    data: { actif: false },
  });
}

// Mettre à jour la valeur réelle d'un axe pour une année donnée
async function updateValeurReelle(axeId, annee, valeurReelle) {
  const trajectoire = await prisma.trajectoireAxe.findFirst({
    where: { axeId, annee },
  });

  if (trajectoire) {
    return prisma.trajectoireAxe.update({
      where: { id: trajectoire.id },
      data: { valeurReelle },
    });
  } else {
    return prisma.trajectoireAxe.create({
      data: { axeId, annee, valeurReelle, valeurCible: 0 },
    });
  }
}

// Calculer IPA (Indice de Performance d'Axe)
function calculerIPA(valeurReelle, valeurCible) {
  if (valeurCible === 0) return 0;
  return Math.min(valeurReelle / valeurCible, 1);
}

// Calculer ICS (Indice de Couverture de Service) pour plusieurs axes
function calculerICS(axes) {
  if (!axes || axes.length === 0) return 0;
  const totalIPA = axes.reduce((sum, a) => sum + calculerIPA(a.valeurReelle || 0, a.valeurCible || 1), 0);
  return totalIPA / axes.length;
}

// Calculer cumul d’unités par axe et par année
async function calculerCumulUnites(axeId) {
  const trajectoires = await prisma.trajectoireAxe.findMany({ where: { axeId } });
  const cumul = {};
  trajectoires.forEach(t => {
    cumul[t.annee] = (cumul[t.annee] || 0) + (t.valeurReelle || 0);
  });
  return cumul;
}

// Exporter toutes les fonctions correctement
module.exports = {
  getAll,
  getById,
  create,
  update,
  softDelete,
  updateValeurReelle,
  calculerIPA,
  calculerICS,
  calculerCumulUnites,
};
