const pool = require('../config/db');

// ==============================
// RELIQUATS
// ==============================
const getReliquats = async (programmeId) => {
  const result = await pool.query(
    `SELECT pr.*, b.montant_propose, b.montant_valide, b.montant_disponible,
            (COALESCE(b.montant_valide,0) - COALESCE(b.montant_disponible,0)) AS montant_consomme
     FROM projet pr
     LEFT JOIN budget b ON b.projet_id = pr.projet_id
     WHERE pr.programme_id = $1
       AND pr.statut NOT IN ('Terminé','Clôturé','Reporté')
     ORDER BY pr.structure_sanitaire, pr.type_projet`,
    [programmeId]
  );
  return result.rows;
};


// ==============================
// REPORT PROJETS (FIXED)
// ==============================
const reporterProjets = async (ancienProgrammeId, nouveauProgrammeId, projetIds, userId) => {

  const progN1 = await pool.query(
    `SELECT * FROM programme WHERE programme_id=$1`,
    [nouveauProgrammeId]
  );

  if (!progN1.rows[0]) throw new Error('Programme N+1 introuvable');

  const reportes = [];

  for (const projetId of projetIds) {

    // check doublon
    const doublon = await pool.query(
      `SELECT 1 FROM report 
       WHERE ancien_projet_id=$1 AND nouveau_programme_id=$2`,
      [projetId, nouveauProgrammeId]
    );

    if (doublon.rows.length > 0)
      throw new Error(`Projet ${projetId} déjà reporté vers ce programme`);

    // get projet source
    const ap = await pool.query(
      `SELECT pr.*, b.montant_propose
       FROM projet pr
       LEFT JOIN budget b ON b.projet_id = pr.projet_id
       WHERE pr.projet_id=$1`,
      [projetId]
    );

    if (!ap.rows[0]) continue;

    const p = ap.rows[0];

    // create new project
    const nvProjet = await pool.query(
      `INSERT INTO projet (
        programme_id, proposition_id, structure_sanitaire,
        type_projet, statut, axe_id, projet_origine_id
      )
      VALUES ($1,$2,$3,$4,'En Préparation',$5,$6)
      RETURNING *`,
      [
        nouveauProgrammeId,
        p.proposition_id,
        p.structure_sanitaire,
        p.type_projet,
        p.axe_id,
        projetId
      ]
    );

    // budget init
    await pool.query(
      `INSERT INTO budget (projet_id,montant_propose,montant_valide,montant_disponible)
       VALUES ($1,0,0,0)`,
      [nvProjet.rows[0].projet_id]
    );

    // copy dependances
    const deps = await pool.query(
      `SELECT * FROM dependance_projet WHERE projet_enfant_id=$1`,
      [projetId]
    );

    for (const dep of deps.rows) {
      await pool.query(
        `INSERT INTO dependance_projet (
          projet_enfant_id, projet_parent_id, type_dependance
        )
        VALUES ($1,$2,$3)
        ON CONFLICT DO NOTHING`,
        [
          nvProjet.rows[0].projet_id,
          dep.projet_parent_id,
          dep.type_dependance
        ]
      );
    }

    // report record
    const rep = await pool.query(
      `INSERT INTO report (
        ancien_programme_id, nouveau_programme_id,
        ancien_projet_id, nouveau_projet_id,
        statut, effectue_par
      )
      VALUES ($1,$2,$3,$4,'Reporté',$5)
      RETURNING *`,
      [
        ancienProgrammeId,
        nouveauProgrammeId,
        projetId,
        nvProjet.rows[0].projet_id,
        userId
      ]
    );

    // update old project
    await pool.query(
      `UPDATE projet SET statut='Reporté' WHERE projet_id=$1`,
      [projetId]
    );

    // reset budget old
    await pool.query(
      `UPDATE budget SET montant_disponible=0 WHERE projet_id=$1`,
      [projetId]
    );

    reportes.push({
      report: rep.rows[0],
      nouveau_projet: nvProjet.rows[0]
    });
  }

  // audit log
  await pool.query(
    `INSERT INTO audit_log (action,entite,entite_id,user_id,commentaire)
     VALUES ('REPORT_PROJETS','Programme',$1,$2,$3)`,
    [ancienProgrammeId, userId, `${projetIds.length} projet(s) reporté(s)`]
  );

  return reportes;
};


// ==============================
// ABANDON PROJET (FIXED)
// ==============================
const abandonnerProjet = async (projetId, motif, userId) => {
  if (!motif || motif.trim() === '')
    throw new Error('Motif obligatoire');

  const result = await pool.query(
    `UPDATE projet
     SET statut='Clôturé'
     WHERE projet_id=$1
     RETURNING *`,
    [projetId]
  );

  await pool.query(
    `INSERT INTO audit_log (action,entite,entite_id,user_id,commentaire)
     VALUES ('ABANDON_PROJET','Projet',$1,$2,$3)`,
    [projetId, userId, `Motif: ${motif}`]
  );

  return result.rows[0];
};


// ==============================
// HISTORIQUE REPORTS
// ==============================
const getReportsByProgramme = async (programmeId) => {
  const result = await pool.query(
    `SELECT r.*,
            pa.annee AS annee_ancienne,
            pn.annee AS annee_nouvelle,
            pr.type_projet,
            pr.structure_sanitaire,
            pr.statut AS statut_ancien
     FROM report r
     JOIN programme pa ON pa.programme_id = r.ancien_programme_id
     JOIN programme pn ON pn.programme_id = r.nouveau_programme_id
     JOIN projet pr ON pr.projet_id = r.ancien_projet_id
     WHERE r.ancien_programme_id = $1
        OR r.nouveau_programme_id = $1
     ORDER BY r.date_report DESC`,
    [programmeId]
  );

  return result.rows;
};

module.exports = {
  getReliquats,
  reporterProjets,
  abandonnerProjet,
  getReportsByProgramme
};