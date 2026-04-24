const express     = require('express');
const router      = express.Router();
const projetCtrl  = require('../controllers/projets.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/',    authenticate, projetCtrl.getAll);
router.get('/:id', authenticate, projetCtrl.getOne);

router.put('/:id/statut',       authenticate, projetCtrl.changeStatut);
router.put('/:id/budget',       authenticate, projetCtrl.setBudget);
router.post('/:id/dependances', authenticate, projetCtrl.addDependance);

module.exports = router;
