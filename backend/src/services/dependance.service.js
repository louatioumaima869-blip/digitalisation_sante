const pool = require('../config/db');

// Vérification de dépendance circulaire (DFS)
const hasCircularDependency = async (enfantId, parentId) => {
  const visited = new Set();
  const stack = [parentId];

  while (stack.length > 0) {
    const current = stack.pop();
    if (current === enfantId) return true;
    if (visited.has(current)) continue;

    visited.add(current);

    const parents = await pool.query(
      `SELECT projet_parent_id 
       FROM dependance_projet 
       WHERE projet_enfant_id = $1`,
      [current]
    );

    for (const p of parents.rows) {
      stack.push(p.projet_parent_id);
    }
  }

  return false;
};

// Créer une dépendance Finish-to-Start
const creerDependance = async (projetEnfantId, projetParentId, typeDependance) => {
  if (projetEnfantId === projetParentId) {
    throw new Error('Un projet ne peut pas dépendre de lui-même');
  }

  // ✅ FIX: requête correcte (pas IN ($1,$2))
  const projets = await pool.query(
    `SELECT projet_id, programme_id 
     FROM projet 
     WHERE projet_id = $1 OR projet_id = $2`,
    [projetEnfantId, projetParentId]
  );

  const enfant = projets.rows.find(p => p.projet_id === projetEnfantId);
  const parent = projets.rows.find(p => p.projet_id === projetParentId);

  if (!enfant || !parent) {
    throw new Error('Projet introuvable');
  }

  // ❌ Interdire dépendance بين برامج مختلفة
  if (enfant.programme_id !== parent.programme_id) {
    throw new Error('Alerte : Le prérequis appartient à un exercice différent');
  }

  // 🔁 Vérification circulaire
  const circular = await hasCircularDependency(projetEnfantId, projetParentId);
  if (circular) {
    throw new Error('Dépendance circulaire détectée. Action bloquée.');
  }

  const result = await pool.query(
    `INSERT INTO dependance_projet 
     (projet_enfant_id, projet_parent_id, type_dependance)
     VALUES ($1, $2, $3)
     ON CONFLICT (projet_enfant_id, projet_parent_id) DO NOTHING
     RETURNING *`,
    [projetEnfantId, projetParentId, typeDependance]
  );

  return result.rows[0];
};

// Supprimer une dépendance (avec motif obligatoire)
const supprimerDependance = async (dependanceId, motif, userId) => {
  if (!motif || motif.trim() === '') {
    throw new Error('Un motif de justification est obligatoire');
  }

  const dep = await pool.query(
    `DELETE FROM dependance_projet 
     WHERE dependance_id = $1 
     RETURNING *`,
    [dependanceId]
  );

  // ✅ FIX: vérifier existence
  if (dep.rows.length === 0) {
    throw new Error('Dépendance introuvable');
  }

  // 📝 Audit log
  await pool.query(
    `INSERT INTO audit_log 
     (action, entite, entite_id, user_id, date_action, commentaire)
     VALUES ('SUPPRESSION_DEPENDANCE', 'Dependance', $1, $2, NOW(), $3)`,
    [dependanceId, userId, motif]
  );

  return dep.rows[0];
};

// Récupérer les dépendances d'un programme
const getDependancesByProgramme = async (programmeId) => {
  const result = await pool.query(
    `SELECT d.*, 
            pe.type_projet AS type_enfant, 
            pe.structure_sanitaire AS structure_enfant, 
            pe.statut AS statut_enfant,
            pp.type_projet AS type_parent, 
            pp.structure_sanitaire AS structure_parent, 
            pp.statut AS statut_parent
     FROM dependance_projet d
     JOIN projet pe ON pe.projet_id = d.projet_enfant_id
     JOIN projet pp ON pp.projet_id = d.projet_parent_id
     WHERE pe.programme_id = $1`,
    [programmeId]
  );

  return result.rows;
};

// Dashboard - Chaîne critique
const getChaineCritique = async (programmeId) => {
  const projets = await pool.query(
    `SELECT pr.*, 
            b.montant_disponible, 
            b.montant_valide,
            d.projet_parent_id, 
            d.type_dependance,
            pp.statut AS statut_parent, 
            pp.type_projet AS type_parent
     FROM projet pr
     LEFT JOIN budget b ON b.projet_id = pr.projet_id
     LEFT JOIN dependance_projet d ON d.projet_enfant_id = pr.projet_id
     LEFT JOIN projet pp ON pp.projet_id = d.projet_parent_id
     WHERE pr.programme_id = $1`,
    [programmeId]
  );

  return projets.rows.map(p => {
    let couleur = 'vert';
    let alerte = null;

    if (
      p.projet_parent_id &&
      p.statut_parent &&
      p.statut_parent !== 'Terminé' &&
      p.statut_parent !== 'Clôturé'
    ) {
      if (p.statut === 'En Cours') {
        couleur = 'rouge';
        alerte = `Bloqué : prérequis ${p.type_parent} non finalisé`;
      } else {
        couleur = 'orange';
        alerte = `En attente : ${p.type_parent} non terminé`;
      }
    }

    return { ...p, couleur, alerte };
  });
};

module.exports = {
  creerDependance,
  supprimerDependance,
  getDependancesByProgramme,
  getChaineCritique,
};
