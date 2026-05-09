const { Router } = require('express');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const C = require('../controllers/user.controller');
const r = Router();
r.use(authenticate);
r.get('/',                 authorize('ADMIN'), C.listUsers);
r.post('/',                authorize('ADMIN'), C.createUser);
r.put('/:id',              authorize('ADMIN'), C.updateUser);
r.put('/:id/toggle-actif', authorize('ADMIN'), C.toggleActif);
module.exports = r;

