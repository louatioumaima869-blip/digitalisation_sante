const router = require('express').Router();
const ctrl = require('../controllers/programmes.controller');
const { authorize : authMiddleware } = require('../middleware/auth.middleware');
const { roleMiddleware } = require('../middleware/role.middleware')


// ==============================
// GET ALL PROGRAMMES
// ==============================
router.get(
  '/',
  authMiddleware,
  ctrl.getAllProgrammes
);


// ==============================
// GET BESOINS APPROUVES
// ==============================
router.get(
  '/besoins',
  authMiddleware,
  ctrl.getBesoins
);


// ==============================
// GET PROGRAMME BY ID
// ==============================
router.get(
  '/:id',
  authMiddleware,
  ctrl.getProgrammeById
);


// ==============================
// CREATE PROGRAMME
// ==============================
router.post(
  '/',
  authMiddleware,
  roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
  ctrl.createProgramme
);


// ==============================
// VALIDATE PROGRAMME
// ==============================
router.post(
  '/:id/valider',
  authMiddleware,
  roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
  ctrl.validerProgramme
);


// ==============================
// UPDATE STATUT PROGRAMME
// ==============================
router.patch(
  '/:id/statut',
  authMiddleware,
  roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
  ctrl.updateStatut
);

module.exports = router;