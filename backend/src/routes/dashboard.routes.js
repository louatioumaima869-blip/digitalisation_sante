const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const C = require('../controllers/dashboard.controller');
const r = Router();
r.use(authenticate);
r.get('/',                      C.getDashboard);
r.get('/chaine-critique',       C.getChaineCritique);
r.get('/axe/:axeId/trajectoire', C.getTrajComparee);
module.exports = r;
