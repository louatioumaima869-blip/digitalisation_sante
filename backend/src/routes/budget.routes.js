const router = require('express').Router();
const ctrl = require('../controllers/budget.controller');
const { authMiddleware } = require('../middleware/auth.middleware');
const { roleMiddleware } = require('../middleware/role.middleware')


// ==============================
// GET BUDGET PROGRAMME
// ==============================
// router.get(
//   '/programme/:programmeId',
//   authMiddleware,
//   ctrl.getBudgetProgramme
// );


// ==============================
// UPDATE BUDGET PROJET
// ==============================
// router.patch(
//   '/projet/:projetId',
//   authMiddleware,
//   ctrl.updateBudget
// );


// ==============================
// VALIDATION BUDGET PROJET
// ==============================
// router.post(
//   '/projet/:projetId/valider',
//   authMiddleware,
//   roleMiddleware('Administrateur Central', 'Financier'),
//   ctrl.validerBudgetProjet
// );


// ==============================
// VALIDATION ENVELOPPE GLOBALE
// ==============================
// router.post(
//   '/programme/:programmeId/valider-enveloppe',
//   authMiddleware,
//   roleMiddleware('Administrateur Central'),
//   ctrl.validerEnveloppe
// );


// ==============================
// DEDUCTION DEPENSE
// ==============================
// router.post(
//   '/projet/:projetId/deduire',
//   authMiddleware,
//   ctrl.deduireDepense // ⚠️ FIX naming (éviter é dans function name)
// );


// ==============================
// REALLOCATION FONDS
// ==============================
// router.post(
//   '/programme/:programmeId/reallouer',
//   authMiddleware,
//   roleMiddleware('Administrateur Central', 'Gestionnaire Programme'),
//   ctrl.reallouerFonds
// );

module.exports = router;