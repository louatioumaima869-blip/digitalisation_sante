// backend/src/services/programme.service.js

const prisma = require('../prisma');
const pool = require('../config/db');


// ==============================
// 1. CREATE PROGRAMME (Prisma)
// ==============================
async function create(data) {
  const { annee, libelle, description } = data;

  if (!annee || !libelle) {
    throw { status: 400, message: 'Année et libellé requis' };
  }

  return prisma.programme.create({
    data: {
      annee: Number(annee),
      libelle,
      description,
      statut: 'EN_PREPARATION',
    },
  });
}


// ==============================
// 2. GET ALL PROGRAMMES (SQL KPI)
// ==============================
async function getAll() {
  const result = await pool.query(`
    SELECT p.*,
      COUNT(DISTINCT pr.projet_id) AS nb_projets,
      COALESCE(SUM(b.montant_valide),0) AS budget_total_valide,
      COALESCE(SUM(b.montant_disponible),0) AS budget_total_disponible,
      COUNT(CASE WHEN pr.statut='Terminé' THEN 1 END) AS nb_termines,
      COUNT(CASE WHEN pr.statut='En cours' THEN 1 END) AS nb_en_cours
    FROM programme p
    LEFT JOIN projet pr ON pr.programme_id = p.programme_id
    LEFT JOIN budget b ON b.projet_id = pr.projet_id
    GROUP BY p.programme_id
    ORDER BY p.annee DESC
  `);

  return result.rows;
}


// ==============================
// 3. GET BY ID (Prisma + SQL mix)
// ==============================
async function getById(id) {
  const programme = await prisma.programme.findUnique({
    where: { id },
    include: {
      projets: true,
    },
  });

  if (!programme) {
    throw { status: 404, message: 'Programme introuvable' };
  }

  const stats = await pool.query(`
    SELECT
      COALESCE(SUM(b.montant_valide),0) AS budget_valide,
      COALESCE(SUM(b.montant_disponible),0) AS budget_dispo
    FROM projet pr
    LEFT JOIN budget b ON b.projet_id = pr.projet_id
    WHERE pr.programme_id = $1
  `, [id]);

  return {
    ...programme,
    stats: stats.rows[0],
  };
}


// ==============================
// 4. ADD BESOIN (Prisma transaction)
// ==============================
async function ajouterBesoin(programmeId, propositionId, structureId, axeId) {
  return prisma.$transaction(async (tx) => {
    const prop = await tx.proposition.findUnique({ where: { id: propositionId } });

    if (!prop) throw { status: 404, message: 'Proposition introuvable' };
    if (prop.statut !== 'APPROUVE') {
      throw { status: 400, message: 'Seuls les besoins approuvés sont acceptés' };
    }

    await tx.proposition.update({
      where: { id: propositionId },
      data: { programmeId },
    });

    const cablage = await tx.projet.create({
      data: {
        nom: `Câblage - ${prop.titre}`,
        typeProjet: 'CABLAGE',
        statut: 'PLANIFIEE',
        programmeId,
        structureId,
        propositionId,
        axeId,
      },
    });

    const deploy = await tx.projet.create({
      data: {
        nom: `Déploiement - ${prop.titre}`,
        typeProjet: 'DEPLOIEMENT',
        statut: 'EN_ATTENTE_PREREQUIS',
        programmeId,
        structureId,
        propositionId,
        axeId,
      },
    });

    await tx.dependance.create({
      data: {
        projetSourceId: deploy.id,
        projetCibleId: cablage.id,
        critique: true,
      },
    });

    return { cablage, deploy };
  });
}


// ==============================
// 5. VALIDATE PROGRAMME (Prisma + SQL trigger rules)
// ==============================
async function valider(id, userId) {
  const programme = await prisma.programme.findUnique({
    where: { id },
    include: { projets: true },
  });

  if (!programme) throw { status: 404, message: 'Programme introuvable' };
  if (programme.statut !== 'EN_PREPARATION') {
    throw { status: 400, message: 'Statut invalide' };
  }

  // règle métier SQL (check rapide)
  const check = await pool.query(`
    SELECT COUNT(*) FROM projet
    WHERE programme_id=$1 AND structure_id IS NULL
  `, [id]);

  if (Number(check.rows[0].count) > 0) {
    throw { status: 400, message: 'Projets incomplets (structure manquante)' };
  }

  const updated = await prisma.programme.update({
    where: { id },
    data: { statut: 'VALIDE' },
  });

  await pool.query(`
    INSERT INTO audit_log(action, entite, entite_id, user_id, commentaire)
    VALUES ('VALIDATION_PROGRAMME','Programme',$1,$2,'Programme validé')
  `, [id, userId]);

  return updated;
}


// ==============================
// EXPORT
// ==============================
module.exports = {
  create,
  getAll,
  getById,
  ajouterBesoin,
  valider,
};