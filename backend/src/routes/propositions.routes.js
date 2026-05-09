const { Router } = require('express');
const { authenticate } = require('../middleware/auth.middleware');
const C = require('../controllers/propositions.controller');

const r = Router();

// ==============================
// GLOBAL AUTH
// ==============================
r.use(authenticate);


// ==============================
// LIST PROPOSITIONS
// ==============================
r.get('/', C.listPropositions);


// ==============================
// CREATE PROPOSITION
// ==============================
r.post('/', C.createProposition);


// ==============================
// GET PROPOSITION BY ID
// ==============================
r.get('/:id', C.getProposition);


// ==============================
// UPDATE PROPOSITION
// ==============================
r.put('/:id', C.updateProposition);


// ==============================
// DELETE PROPOSITION
// ==============================
r.delete('/:id', C.deleteProposition);

module.exports = r;