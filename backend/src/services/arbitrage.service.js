const prisma = require('../prisma');

const getPropositionsSoumises = async () => {
  return prisma.proposition.findMany({
    where: { statut: 'SOUMIS' },
    include: { auteur: { select: { id: true, nom: true, prenom: true } } },
    orderBy: { dateCreation: 'asc' },
  });
};

const getAll = async () => {
  return prisma.arbitrage.findMany({
    include: {
      proposition: { select: { id: true, titre: true, statut: true } },
      decideur:    { select: { nom: true, prenom: true } },
      axe:         { select: { nom: true } },
    },
    orderBy: { dateAction: 'desc' },
  });
};

const arbitrer = async ({ propositionId, action, axeId, priorite, motifRejet, decideurId }) => {
  const proposition = await prisma.proposition.findUnique({ where: { id: propositionId } });

  if (!proposition) {
    const err = new Error('Proposition introuvable'); err.statusCode = 404; throw err;
  }
  if (proposition.statut !== 'SOUMIS') {
    const existing = await prisma.arbitrage.findUnique({ where: { propositionId } });
    const who = existing ? 'un autre décideur' : 'le système';
    const err = new Error(`Cette proposition a déjà été arbitrée par ${who}`);
    err.statusCode = 409;
    throw err;
  }

  return prisma.$transaction(async (tx) => {
    const arbitrage = await tx.arbitrage.create({
      data: {
        propositionId,
        decideurId,
        action,
        axeId:      action === 'APPROUVE' ? axeId    : null,
        priorite:   action === 'APPROUVE' ? priorite : null,
        motifRejet: action === 'REJETE'   ? motifRejet : null,
        verrouillage: true,
      },
    });

    const newStatut = action === 'APPROUVE' ? 'APPROUVE' : action === 'REJETE' ? 'REJETE' : 'EN_ETUDE';

    await tx.proposition.update({ where: { id: propositionId }, data: { statut: newStatut } });

    return arbitrage;
  });
};

module.exports = { getPropositionsSoumises, getAll, arbitrer };
