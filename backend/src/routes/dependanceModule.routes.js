const express = require('express');
const router = express.Router();

const { authorize: protect } = require('../middleware/auth.middleware');
const { roleMiddleware } = require('../middleware/role.middleware');

const controller = require('../controllers/dependanceModule.controller');

// ➕ CREATE DEPENDANCE
router.post(
  '/',
  protect,
  roleMiddleware('ADMINISTRATEUR_CENTRAL'),
  controller.createDependance
);

// 🔍 GET DEPENDANCES OF MODULE
router.get(
  '/:moduleId',
  protect,
  controller.getDependances
);

// 🗑️ SAFE DELETE MODULE (with dependency check)
router.delete(
  '/module/:moduleId',
  protect,
  roleMiddleware('ADMINISTRATEUR_CENTRAL'),
  controller.deleteModule
);

module.exports = router;