// backend/src/controllers/axe.controller.js
const S = require('../services/axePolitique.service');
module.exports = {
  listAxes:          async(r,s,n)=>{ try{s.json(await S.getAll())}catch(e){n(e)} },
  getAxe:            async(r,s,n)=>{ try{s.json(await S.getById(r.params.id))}catch(e){n(e)} },
  createAxe:         async(r,s,n)=>{ try{s.status(201).json(await S.create(r.body,r.user.id))}catch(e){n(e)} },
  updateAxe:         async(r,s,n)=>{ try{s.json(await S.update(r.params.id,r.body))}catch(e){n(e)} },
  deleteAxe:         async(r,s,n)=>{ try{await S.softDelete(r.params.id);s.json({message:'Axe désactivé'})}catch(e){n(e)} },
  updateValeurReelle:async(r,s,n)=>{ try{s.json(await S.updateValeurReelle(r.params.id,r.body.annee,r.body.valeurReelle))}catch(e){n(e)} },
  calculerIPA:       async(r,s,n)=>{ try{s.json(await S.calculerIPA(r.params.id,Number(r.query.annee)))}catch(e){n(e)} },
  calculerICS:       async(r,s,n)=>{ try{s.json(await S.calculerICS(r.params.id))}catch(e){n(e)} },
};
