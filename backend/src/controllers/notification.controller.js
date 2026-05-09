const svc = require('../services/notificationService');
const getNotifications      = async (req, res) => { try { res.json(await svc.getNotificationsByUser(req.user.id, req.query.nonLues === 'true')); } catch (e) { res.status(500).json({ message: e.message }); } };
const countNonLues          = async (req, res) => { try { res.json({ count: await svc.countNonLues(req.user.id) }); } catch (e) { res.status(500).json({ message: e.message }); } };
const marquerLue            = async (req, res) => { try { res.json(await svc.marquerCommeLue(req.params.id, req.user.id)); } catch (e) { res.status(500).json({ message: e.message }); } };
const marquerToutesLues     = async (req, res) => { try { res.json(await svc.marquerToutesCommeLues(req.user.id)); } catch (e) { res.status(500).json({ message: e.message }); } };
const supprimerNotif        = async (req, res) => { try { res.json(await svc.supprimerNotification(req.params.id, req.user.id)); } catch (e) { res.status(500).json({ message: e.message }); } };
module.exports = { getNotifications, countNonLues, marquerLue, marquerToutesLues, supprimerNotif };