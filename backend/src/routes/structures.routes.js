const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const C = require('../controllers/structures.controller');
const r = Router();
r.use(authenticate);
r.get('/',     C.listStructures);
r.get('/:id',  C.getStructure);
module.exports = r;