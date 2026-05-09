const router = require('express').Router();
const ctrl = require('../controllers/dependance.controller');
const { authMiddleware } = require('../middleware/auth.middleware'); 
const { roleMiddleware } = require('../middleware/role.middleware')


// ==============================
// GET DEPENDANCES BY PROGRAMME
// ==============================
// router.get(
//   '/programme/:programmeId',
//   authMiddleware,
//   ctrl.getDependances
// );


// ==============================
// GET CHAINE CRITIQUE
// ==============================
// router.get(
//   '/programme/:programmeId/chaine-critique',
//   authMiddleware,
//   ctrl.getChaineCritique
// );


// ==============================
// CREATE DEPENDANCE
// ==============================
// router.post(
//   '/',
//   authMiddleware,
//   roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
//   ctrl.creerDependance
// );


// ==============================
// DELETE DEPENDANCE
// ==============================
// router.delete(
//   '/:dependanceId',
//   authMiddleware,
//   roleMiddleware('Administrateur Central'),
//   ctrl.supprimerDependance
// );

module.exports = router;