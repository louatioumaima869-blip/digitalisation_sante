// src/routes/propositions.routes.js

const express = require('express');
const router = express.Router();
const controller = require('../controllers/propositions.controller');

// fake middleware (باش ما يطيحش req.user)
const fakeAuth = (req, res, next) => {
  req.user = { id: 1, role: 'user' };
  next();
};

router.use(fakeAuth);

router.get('/', controller.getAll);
router.get('/:id', controller.getOne);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;