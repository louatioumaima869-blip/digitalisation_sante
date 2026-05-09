const pool = require('../config/db');
const notifService = require('./notification.service');

const ajouterBesoinAuProgramme = async (programmeId, propositionId, structureSanitaire) => {
  const prog = await pool.query(`SELECT * FROM programme WHERE programme_id=$1`, [programmeId]);
  if (!prog.rows[0]) throw new Error('Programme introuvable');
  if (['Validé','En cours','Clôturé'].includes(prog.rows[0].statut))
    throw new Error('Programme verrouillé. Toute modification nécessite un avenant.');
  const prop = await pool.query(`SELECT * FROM proposition WHERE proposition_id=$1`, [propositionId]);
  if (!prop.rows[0]) throw new Error('Proposition introuvable');
  if (!prop.rows[0].axe_id) throw new Error("Blocage E2 : Absence d'Axe Politique. Chaque ligne doit contribuer à un indicateur stratégique.");
  const projets = [];
  for (const type of ['Câblage','Acquisition','Déploiement']) {
    const res = await pool.query(
      `INSERT INTO projet (programme_id,proposition_id,structure_sanitaire,type_projet,statut,axe_id) VALUES ($1,$2,$3,$4,'En Préparation',$5) RETURNING *`,
      [programmeId, propositionId, structureSanitaire, type, prop.rows[0].axe_id]
    );
    await pool.query(`INSERT INTO budget (projet_id,montant_propose,montant_valide,montant_disponible) VALUES ($1,0,0,0)`, [res.rows[0].projet_id]);
    projets.push(res.rows[0]);
  }
  return projets;
};

const getProjetsByProgramme = async (programmeId) => {
  const result = await pool.query(
    `SELECT pr.*, b.budget_id, b.montant_propose, b.montant_valide, b.montant_disponible,
            a.nom AS axe_nom,
            d.dependance_id, d.projet_parent_id, d.type_dependance,
            pp.statut AS statut_parent, pp.type_projet AS type_parent
     FROM projet pr
     LEFT JOIN budget b ON b.projet_id=pr.projet_id
     LEFT JOIN axe_politique a ON a.axe_id=pr.axe_id
     LEFT JOIN dependance_projet d ON d.projet_enfant_id=pr.projet_id
     LEFT JOIN projet pp ON pp.projet_id=d.projet_parent_id
     WHERE pr.programme_id=$1
     ORDER BY pr.structure_sanitaire, pr.type_projet`,
    [programmeId]
  );
  return result.rows;
};

const retirerProjet = async (projetId) => {
  const proj = await pool.query(`SELECT * FROM projet WHERE projet_id=$1`, [projetId]);
  if (!proj.rows[0]) throw new Error('Projet introuvable');
  const prog = await pool.query(`SELECT * FROM programme WHERE programme_id=$1`, [proj.rows[0].programme_id]);
  if (prog.rows[0].statut !== 'En préparation') throw new Error('Retrait impossible : programme déjà validé.');
  if (proj.rows[0].proposition_id) {
    const autres = await pool.query(
      `SELECT COUNT(*) AS nb FROM projet WHERE proposition_id=$1 AND programme_id=$2 AND projet_id!=$3`,
      [proj.rows[0].proposition_id, proj.rows[0].programme_id, projetId]
    );
    if (parseInt(autres.rows[0].nb) === 0)
      await pool.query(`UPDATE proposition SET statut='Approuvé' WHERE proposition_id=$1`, [proj.rows[0].proposition_id]);
  }
  await pool.query(`DELETE FROM budget WHERE projet_id=$1`, [projetId]);
  await pool.query(`DELETE FROM dependance_projet WHERE projet_enfant_id=$1 OR projet_parent_id=$1`, [projetId]);
  await pool.query(`DELETE FROM projet WHERE projet_id=$1`, [projetId]);
  return { message: 'Projet retiré. La proposition est à nouveau disponible.' };
};

const updateStatutProjet = async (projetId, newStatut, userId, bypassMotif = null) => {
  const proj = await pool.query(`SELECT * FROM projet WHERE projet_id=$1`, [projetId]);
  if (!proj.rows[0]) throw new Error('Projet introuvable');
  if (newStatut === 'En cours') {
    const deps = await pool.query(
      `SELECT d.*, pp.statut AS statut_parent, pp.type_projet AS type_parent
       FROM dependance_projet d JOIN projet pp ON pp.projet_id=d.projet_parent_id
       WHERE d.projet_enfant_id=$1 AND d.type_dependance='Contraignant'`,
      [projetId]
    );
    for (const dep of deps.rows) {
      if (!['Terminé','Clôturé'].includes(dep.statut_parent)) {
        if (!bypassMotif) throw new Error(`Action Impossible (UC-B5) : Le prérequis [${dep.type_parent}] n'est pas encore finalisé (statut : ${dep.statut_parent}). Veuillez contacter le responsable réseau.`);
        await pool.query(`INSERT INTO audit_log (action,entite,entite_id,user_id,commentaire,bypass,motif_bypass) VALUES ('BYPASS_VERROU','Projet',$1,$2,$3,true,$4)`, [projetId, userId, `Forçage ${newStatut}`, bypassMotif]);
      }
    }
  }
  const old = proj.rows[0].statut;
  const result = await pool.query(`UPDATE projet SET statut=$1 WHERE projet_id=$2 RETURNING *`, [newStatut, projetId]);
  if (['Terminé','Clôturé'].includes(newStatut)) {
    const enfants = await pool.query(
      `SELECT pe.*, d.type_dependance FROM dependance_projet d JOIN projet pe ON pe.projet_id=d.projet_enfant_id WHERE d.projet_parent_id=$1`, [projetId]
    );
    for (const enfant of enfants.rows) {
      if (enfant.type_dependance === 'Contraignant') {
        await pool.query(`UPDATE projet SET statut='En Préparation' WHERE projet_id=$1 AND statut='En attente de prérequis'`, [enfant.projet_id]);
        await notifService.creerNotification({
          user_id: userId, type: 'VERROU_LEVE',
          titre: '✅ Verrou Levé — Déploiement Autorisé',
          message: `Le prérequis [${proj.rows[0].type_projet}] pour "${enfant.structure_sanitaire}" est clôturé. Le projet de ${enfant.type_projet} peut démarrer.`,
          entite: 'Projet', entite_id: enfant.projet_id,
        });
      }
    }
  }
  if (old === 'Terminé' && ['En cours','En Préparation'].includes(newStatut)) {
    const enfantsEnCours = await pool.query(
      `SELECT pe.* FROM dependance_projet d JOIN projet pe ON pe.projet_id=d.projet_enfant_id WHERE d.projet_parent_id=$1 AND pe.statut='En cours'`, [projetId]
    );
    if (enfantsEnCours.rows.length > 0)
      await notifService.creerNotification({
        user_id: userId, type: 'PARENT_REOUVERT',
        titre: '🚨 Alerte Instabilité — Prérequis Ré-ouvert',
        message: `Le projet [${proj.rows[0].type_projet}] de "${proj.rows[0].structure_sanitaire}" a été ré-ouvert. ${enfantsEnCours.rows.length} déploiement(s) en cours sont impactés.`,
        entite: 'Projet', entite_id: projetId,
      });
  }
  await pool.query(`INSERT INTO audit_log (action,entite,entite_id,user_id,commentaire) VALUES ('STATUT_PROJET','Projet',$1,$2,$3)`, [projetId, userId, `${old} → ${newStatut}`]);
  return result.rows[0];
};

module.exports = { ajouterBesoinAuProgramme, getProjetsByProgramme, retirerProjet, updateStatutProjet };
