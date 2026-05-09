const S = require('../services/structures.service');
module.exports = {
  listStructures: async(r,s,n)=>{ try{s.json(await S.getAll(r.query.type))}catch(e){n(e)} },
  getStructure:   async(r,s,n)=>{ try{s.json(await S.getById(r.params.id))}catch(e){n(e)} },
};

