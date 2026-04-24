const express        = require('express');
const router         = express.Router();
const dashboardCtrl  = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/',                authenticate, dashboardCtrl.getDashboard);
router.get('/chaine-critique', authenticate, dashboardCtrl.getChaineCritique);

module.exports = router;
