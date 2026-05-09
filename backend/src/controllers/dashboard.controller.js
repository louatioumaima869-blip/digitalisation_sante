// backend/src/controllers/dashboard.controller.js — UC-B6 + IPA/ICS
const S = require('../services/dashboard.service');
const axeService = require('../services/axePolitique.service');
module.exports = {
  getDashboard:      async(r,s,n)=>{ try{s.json(await S.getStats())}catch(e){n(e)} },
  getChaineCritique: async(r,s,n)=>{ try{s.json(await S.getChaineCritique(r.query.programmeId))}catch(e){n(e)} },
  // Dashboard stratégique : courbe théorique vs réelle pour un axe
  getTrajComparee:   async(r,s,n)=>{ try{
    const axe = await axeService.getById(r.params.axeId);
    const ipa = await axeService.calculerIPA(r.params.axeId, Number(r.query.annee) || new Date().getFullYear());
    const ics = await axeService.calculerICS(r.params.axeId);
    s.json({ axe: { titre: axe.titre, seuilFinal: axe.seuilFinal }, trajectoires: axe.trajectoires, IPA: ipa, ICS: ics });
  }catch(e){n(e)} },
};
