const express      = require('express');
const router       = express.Router();
const progCtrl     = require('../controllers/programmes.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

// Static routes MUST come before /:id to avoid conflicts
router.get('/besoins-disponibles', authenticate, progCtrl.getBesoinsDisponibles);
router.get('/reliquats/:id',       authenticate, progCtrl.getReliquats);

router.get('/',    authenticate, progCtrl.getAll);
router.get('/:id', authenticate, progCtrl.getOne);

router.post('/',
  authenticate,
  authorize('ADMINISTRATEUR_CENTRAL', 'CHEF_DE_PROJET', 'RESPONSABLE_CIMS'),
  progCtrl.create
);

router.put('/:id/valider',
  authenticate,
  authorize('ADMINISTRATEUR_CENTRAL', 'DECIDEUR'),
  progCtrl.valider
);

router.put('/:id/budget', authenticate, progCtrl.setBudget);

router.post('/:id/importer-besoins', authenticate, progCtrl.importerBesoins);

router.post('/:id/report',
  authenticate,
  authorize('ADMINISTRATEUR_CENTRAL', 'CHEF_DE_PROJET'),
  progCtrl.report
);

module.exports = router;
