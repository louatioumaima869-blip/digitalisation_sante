const pool = require('../config/db');

const getBudgetProgramme = async (programmeId) => {
  const result = await pool.query(
    `SELECT pr.projet_id, pr.type_projet, pr.structure_sanitaire, pr.statut,
            b.budget_id, b.montant_propose, b.montant_valide, b.montant_disponible,
            b.date_validation,
            (b.montant_propose - b.montant_valide) AS ecart_propose_valide,
            (b.montant_valide - b.montant_disponible) AS montant_consomme
     FROM projet pr
     LEFT JOIN budget b ON b.projet_id=pr.projet_id
     WHERE pr.programme_id=$1
     ORDER BY pr.structure_sanitaire, pr.type_projet`,
    [programmeId]
  );
  return result.rows;
};

const updateBudget = async (projetId, { montant_propose, montant_valide, montant_disponible }) => {
  if (Number(montant_disponible) > Number(montant_valide))
    throw new Error("Règle d'Or (UC-B2) : Montant Disponible ne peut pas dépasser le Montant Validé.");
  const result = await pool.query(
    `UPDATE budget SET montant_propose=COALESCE($1,montant_propose), montant_valide=COALESCE($2,montant_valide), montant_disponible=COALESCE($3,montant_disponible) WHERE projet_id=$4 RETURNING *`,
    [montant_propose, montant_valide, montant_disponible, projetId]
  );
  return result.rows[0];
};

const validerBudgetProjet = async (projetId, montant_valide, userId) => {
  const result = await pool.query(
    `UPDATE budget SET montant_valide=$1, montant_disponible=$1, date_validation=NOW() WHERE projet_id=$2 RETURNING *`,
    [montant_valide, projetId]
  );
  return result.rows[0];
};

const validerEnveloppeGlobale = async (programmeId, userId) => {
  const budgets = await pool.query(
    `SELECT b.*, pr.structure_sanitaire FROM budget b JOIN projet pr ON pr.projet_id=b.projet_id WHERE pr.programme_id=$1`, [programmeId]
  );
  for (const b of budgets.rows)
    if (Number(b.montant_disponible) > Number(b.montant_valide))
      throw new Error(`Règle d'Or violée pour "${b.structure_sanitaire}": Disponible > Validé.`);
  await pool.query(
    `UPDATE budget SET montant_disponible=montant_valide, date_validation=NOW() WHERE projet_id IN (SELECT projet_id FROM projet WHERE programme_id=$1)`, [programmeId]
  );
  await pool.query(`INSERT INTO audit_log (action,entite,entite_id,user_id,commentaire) VALUES ('VALIDATION_ENVELOPPE','Programme',$1,$2,'Enveloppe validée')`, [programmeId, userId]);
  return { message: 'Enveloppe validée', horodatage: new Date() };
};

const deduireDépense = async (projetId, montant, userId) => {
  const budget = await pool.query(`SELECT * FROM budget WHERE projet_id=$1`, [projetId]);
  if (!budget.rows[0]) throw new Error('Budget introuvable');
  if (Number(budget.rows[0].montant_disponible) < Number(montant))
    throw new Error(`Insuffisance de Fonds (UC-B2 E2) : Disponible = ${budget.rows[0].montant_disponible} DT.`);
  const result = await pool.query(`UPDATE budget SET montant_disponible=montant_disponible-$1 WHERE projet_id=$2 RETURNING *`, [montant, projetId]);
  await pool.query(`INSERT INTO audit_log (action,entite,entite_id,user_id,commentaire) VALUES ('DEPENSE','Budget',$1,$2,$3)`, [projetId, userId, `Dépense: ${montant} DT`]);
  return result.rows[0];
};

const reallouerFonds = async (programmeId, allocations, userId) => {
  const totalActuel = await pool.query(
    `SELECT SUM(b.montant_valide) AS total FROM budget b JOIN projet pr ON pr.projet_id=b.projet_id WHERE pr.programme_id=$1`, [programmeId]
  );
  const totalNouveau = allocations.reduce((s, a) => s + Number(a.nouveau_montant_valide), 0);
  if (totalNouveau > Number(totalActuel.rows[0].total))
    throw new Error('UC-B2 E1 : Total réalloué dépasse l\'enveloppe globale du programme.');
  const updated = [];
  for (const alloc of allocations) {
    const b = await pool.query(`SELECT * FROM budget WHERE projet_id=$1`, [alloc.projet_id]);
    if (Number(alloc.nouveau_montant_valide) < Number(b.rows[0].montant_disponible))
      throw new Error(`Règle d'Or : Nouveau validé < Disponible actuel pour projet ${alloc.projet_id}.`);
    const res = await pool.query(`UPDATE budget SET montant_valide=$1 WHERE projet_id=$2 RETURNING *`, [alloc.nouveau_montant_valide, alloc.projet_id]);
    updated.push(res.rows[0]);
  }
  await pool.query(`INSERT INTO audit_log (action,entite,entite_id,user_id,commentaire) VALUES ('REALLOCATION','Programme',$1,$2,'Réallocation vases communicants')`, [programmeId, userId]);
  return updated;
};

module.exports = { getBudgetProgramme, updateBudget, validerBudgetProjet, validerEnveloppeGlobale, deduireDépense, reallouerFonds };
