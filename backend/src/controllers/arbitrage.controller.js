// backend/src/controllers/arbitrage.controller.js
const S = require('../services/arbitrage.service');
module.exports = {
  listAArbitrer: async (req,res,next) => { try { res.json(await S.getPropositionsAArbitrer()); } catch(e) { next(e); } },
  historique:    async (req,res,next) => { try { res.json(await S.getHistorique()); } catch(e) { next(e); } },
  decider:       async (req,res,next) => { try { res.json(await S.decider(req.params.propositionId, req.body.decision, req.body.commentaire, req.body.motifRejet, req.body.priorite, req.body.axeId, req.user.id)); } catch(e) { next(e); } },
  reviser:       async (req,res,next) => { try { res.json(await S.reviser(req.params.propositionId, req.body.motif, req.user.id)); } catch(e) { next(e); } },
};
