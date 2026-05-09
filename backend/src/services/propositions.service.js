// backend/src/services/proposition.service.js — UC-A1 corrigé
const prisma = require('../prisma');

async function getAll(userId, role, filtreStatut) {
  const where = { archivee: false };
  if (role === 'CHEF_PROJET' || role === 'TECHNICIEN') where.auteurId = userId;
  if (filtreStatut) where.statut = filtreStatut;
  return prisma.proposition.findMany({
    where,
    include: {
      auteur:    { select: { nom: true, prenom: true, email: true } },
      structure: { select: { nom: true, type: true } },
      service:   { select: { nom: true } },
      unite:     { select: { nom: true } },
      programme: { select: { annee: true, libelle: true } },
      axe:       { select: { titre: true } },
      arbitrage: { select: { decision: true, commentaire: true, priorite: true, dateDecision: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

async function getById(id) {
  const prop = await prisma.proposition.findUnique({
    where: { id },
    include: {
      auteur: { select: { nom: true, prenom: true } },
      structure: true, service: true, unite: true,
      arbitrage: true, programme: true, axe: true,
      logsStatut: { include: { arbitre: { select: { nom: true, prenom: true } } }, orderBy: { horodatage: 'desc' } },
    },
  });
  if (!prop) throw { status: 404, message: 'Proposition introuvable' };
  return prop;
}

async function create(data, auteurId) {
  const { titre, description, typeProjet, beneficesAttendus, justification, structureId, serviceId, uniteId, programmeId } = data;
  if (!titre || !description || !typeProjet) throw { status: 400, message: 'Titre, description et type requis' };
  return prisma.proposition.create({
    data: {
      titre, description, typeProjet,
      beneficesAttendus: beneficesAttendus || null,
      justification: justification || null,
      statut: 'SOUMIS',
      auteurId,
      structureId:  structureId  || null,
      serviceId:    serviceId    || null,
      uniteId:      uniteId      || null,
      programmeId:  programmeId  || null,
    },
  });
}

async function update(id, data, userId) {
  const existing = await prisma.proposition.findUnique({ where: { id } });
  if (!existing) throw { status: 404, message: 'Proposition introuvable' };
  if (existing.auteurId !== userId) throw { status: 403, message: "Modification réservée à l'auteur" };
  // UC-A1 E1 : seul statut SOUMIS permet la modification
  if (existing.statut !== 'SOUMIS') throw { status: 400, message: "Action impossible : Cette proposition est déjà en cours de traitement par le niveau central." };
  return prisma.proposition.update({
    where: { id },
    data: {
      titre:             data.titre             || existing.titre,
      description:       data.description       || existing.description,
      beneficesAttendus: data.beneficesAttendus  ?? existing.beneficesAttendus,
      justification:     data.justification      ?? existing.justification,
      structureId:       data.structureId        ?? existing.structureId,
      serviceId:         data.serviceId          ?? existing.serviceId,
      uniteId:           data.uniteId            ?? existing.uniteId,
    },
  });
}

async function remove(id, userId) {
  const existing = await prisma.proposition.findUnique({ where: { id } });
  if (!existing) throw { status: 404, message: 'Proposition introuvable' };
  if (existing.auteurId !== userId) throw { status: 403, message: "Suppression réservée à l'auteur" };
  // UC-A1 E1 : seul statut SOUMIS permet la suppression
  if (existing.statut !== 'SOUMIS') throw { status: 400, message: "Action impossible : Cette proposition est déjà en cours de traitement par le niveau central." };
  // UC-A1 A2 : suppression logique
  await prisma.proposition.update({ where: { id }, data: { archivee: true } });
}

module.exports = { getAll, getById, create, update, remove };
