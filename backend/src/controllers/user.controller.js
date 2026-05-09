const S = require('../services/user.service');
module.exports = {
  listUsers:  async(r,s,n)=>{ try{s.json(await S.getAll())}catch(e){n(e)} },
  createUser: async(r,s,n)=>{ try{s.status(201).json(await S.create(r.body))}catch(e){n(e)} },
  updateUser: async(r,s,n)=>{ try{s.json(await S.update(r.params.id,r.body))}catch(e){n(e)} },
  toggleActif:async(r,s,n)=>{ try{s.json(await S.toggleActif(r.params.id,r.user.id))}catch(e){n(e)} },
};
