const express = require('express');
const router = express.Router();

const { authorize : protect } = require('../middleware/auth.middleware');
const { roleMiddleware } = require('../middleware/role.middleware');

const {
  getAllLogiciels,
  getLogicielById,
  createLogiciel,
  updateLogiciel,
  deleteLogiciel,
  getLogicielStats,
  addModuleToLogiciel
} = require('../controllers/logiciel.controller');

// STATS
router.get('/stats', protect, getLogicielStats);

// READ
router.get('/', protect, getAllLogiciels);
router.get('/:id', protect, getLogicielById);

// CREATE
router.post('/', protect, roleMiddleware('ADMINISTRATEUR_CENTRAL'), createLogiciel);

// UPDATE
router.put('/:id', protect, roleMiddleware('ADMINISTRATEUR_CENTRAL'), updateLogiciel);

// DELETE
router.delete('/:id', protect, roleMiddleware('ADMINISTRATEUR_CENTRAL'), deleteLogiciel);

//////////////////////////////
// ⭐ MODULE LINK (IMPORTANT)
//////////////////////////////
// router.post(
//   '/:logicielId/modules',
//   protect,
//   roleMiddleware('ADMINISTRATEUR_CENTRAL'),
//   addModuleToLogiciel
// );

module.exports = router;