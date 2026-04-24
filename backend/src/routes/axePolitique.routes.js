const express  = require('express');
const router   = express.Router();
const axeCtrl  = require('../controllers/axePolitique.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const canManage = [authenticate, authorize('DECIDEUR', 'ADMINISTRATEUR_CENTRAL')];

router.get('/',    authenticate, axeCtrl.getAll);
router.get('/:id', authenticate, axeCtrl.getOne);
router.post('/',      ...canManage, axeCtrl.create);
router.put('/:id',    ...canManage, axeCtrl.update);
router.delete('/:id', ...canManage, axeCtrl.remove);

module.exports = router;
