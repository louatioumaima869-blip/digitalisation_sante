const router = require('express').Router();
const ctrl = require('../controllers/projets.controller');
const { authorize : authMiddleware } = require('../middleware/auth.middleware');
const{ roleMiddleware } = require('../middleware/role.middleware');

// ==============================
// GET PROJETS BY PROGRAMME
// ==============================
router.get(
  '/:programmeId/projets',
  authMiddleware,
  ctrl.getProjetsByProgramme
);


// ==============================
// ADD PROJET (BESOIN)
// ==============================
router.post(
  '/:programmeId/projets',
  authMiddleware,
  roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
  ctrl.ajouterBesoin
);


// ==============================
// REMOVE PROJET
// ==============================
router.delete(
  '/projets/:projetId',
  authMiddleware,
  roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
  ctrl.retirerProjet
);


// ==============================
// UPDATE PROJET STATUT
// ==============================
router.patch(
  '/projets/:projetId/statut',
  authMiddleware,
  ctrl.updateStatutProjet
);

module.exports = router;