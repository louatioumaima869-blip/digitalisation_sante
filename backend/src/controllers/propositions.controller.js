const S = require('../services/propositions.service');
const wrap = fn => async (req, res, next) => { try { const r = await fn(req,res); if(r !== undefined) res.json(r); } catch(e) { next(e); } };
module.exports = {
  listPropositions: wrap(async (req) => S.getAll(req.user.id, req.user.role, req.query.statut)),
  getProposition:   wrap(async (req) => S.getById(req.params.id)),
  createProposition: wrap(async (req, res) => { const r = await S.create(req.body, req.user.id); res.status(201).json(r); }),
  updateProposition: wrap(async (req) => S.update(req.params.id, req.body, req.user.id)),
  deleteProposition: wrap(async (req, res) => { await S.remove(req.params.id, req.user.id); res.status(204).send(); }),
};
