const router = require('express').Router();

const ctrl = require('../controllers/report.controller');

const { auth, authorize } = require('../middleware/auth.middleware');


// ==========================
// RELIQUATS
// ==========================
//router.get(
//   '/programme/:programmeId/reliquats',
//   auth.middleware,
//   ctrl.getReliquats
// );


// ==========================
// REPORTS HISTORY
// ==========================
// router.get(
//   '/programme/:programmeId/reports',
//   auth.iddleware,
//   ctrl.getReportsByProgramme
// );


// ==========================
// REPORT PROJECTS (MOVE TO NEXT PROGRAMME)
// ==========================
// router.post(
//   '/programme/:programmeId/reports',
//   auth.middleware,
//   roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
//   ctrl.reporterProjets
// );


// ==========================
// ABANDON PROJECT
// ==========================
// router.post(
//   '/projets/:projetId/abandonner',
//   auth.middleware,
//   roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
//   ctrl.abandonnerProjet
// );


module.exports = router;
