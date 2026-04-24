const express       = require('express');
const router        = express.Router();
const structureCtrl = require('../controllers/structures.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.get('/',    authenticate, structureCtrl.getAll);
router.get('/:id', authenticate, structureCtrl.getOne);

router.post('/',
  authenticate,
  authorize('ADMINISTRATEUR_CENTRAL'),
  structureCtrl.create
);

router.put('/:id',
  authenticate,
  authorize('ADMINISTRATEUR_CENTRAL'),
  structureCtrl.update
);

router.post('/:id/services',
  authenticate,
  authorize('ADMINISTRATEUR_CENTRAL'),
  structureCtrl.createService
);

router.delete('/:id/services/:serviceId',
  authenticate,
  authorize('ADMINISTRATEUR_CENTRAL'),
  structureCtrl.removeService
);

module.exports = router;
