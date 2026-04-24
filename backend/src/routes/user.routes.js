const express   = require('express');
const router    = express.Router();
const userCtrl  = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const adminOnly = [authenticate, authorize('ADMINISTRATEUR_CENTRAL')];

router.get('/',       ...adminOnly, userCtrl.getAll);
router.post('/',      ...adminOnly, userCtrl.create);
router.put('/:id',    ...adminOnly, userCtrl.update);
router.delete('/:id', ...adminOnly, userCtrl.remove);

module.exports = router;
