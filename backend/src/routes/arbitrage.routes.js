const express        = require('express');
const router         = express.Router();
const arbitrageCtrl  = require('../controllers/arbitrage.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const decideurOrAdmin = [authenticate, authorize('DECIDEUR', 'ADMINISTRATEUR_CENTRAL')];

router.get('/propositions-soumises', ...decideurOrAdmin, arbitrageCtrl.getPropositionsSoumises);
router.get('/',                      ...decideurOrAdmin, arbitrageCtrl.getAll);
router.post('/',                     ...decideurOrAdmin, arbitrageCtrl.arbitrer);

module.exports = router;
