const pool = require('../config/db');
const creerNotification = async ({ user_id, type, titre, message, entite, entite_id }) => {
  const r = await pool.query(`INSERT INTO notification (user_id,type,titre,message,entite,entite_id,lu,date_creation) VALUES ($1,$2,$3,$4,$5,$6,false,NOW()) RETURNING *`,[user_id,type,titre,message,entite,entite_id]);
  return r.rows[0];
};
const getNotificationsByUser = async (userId, nonLues=false) => {
  const c = nonLues ? 'AND lu=false' : '';
  const r = await pool.query(`SELECT * FROM notification WHERE user_id=$1 ${c} ORDER BY date_creation DESC LIMIT 50`,[userId]);
  return r.rows;
};
const countNonLues = async (userId) => {
  const r = await pool.query(`SELECT COUNT(*) AS nb FROM notification WHERE user_id=$1 AND lu=false`,[userId]);
  return parseInt(r.rows[0].nb);
};
const marquerCommeLue = async (notifId, userId) => {
  const r = await pool.query(`UPDATE notification SET lu=true WHERE notification_id=$1 AND user_id=$2 RETURNING *`,[notifId,userId]);
  return r.rows[0];
};
const marquerToutesCommeLues = async (userId) => {
  await pool.query(`UPDATE notification SET lu=true WHERE user_id=$1 AND lu=false`,[userId]);
  return { message: 'Toutes lues' };
};
const supprimerNotification = async (notifId, userId) => {
  await pool.query(`DELETE FROM notification WHERE notification_id=$1 AND user_id=$2`,[notifId,userId]);
  return { message: 'Supprimée' };
};
module.exports = { creerNotification, getNotificationsByUser, countNonLues, marquerCommeLue, marquerToutesCommeLues, supprimerNotification };
