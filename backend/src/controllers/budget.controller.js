const svc = require('../services/budget.service');


// ==============================
// GET BUDGET PROGRAMME
// ==============================
const getBudgetProgramme = async (req, res) => {
  try {
    console.log('test')
    const data = await svc.getBudgetProgramme(req.params.programmeId);
    return res.json(data);
  } catch (e) {
    console.log('error+++')
    return res.status(500).json({ message: e.message });
  }
};


// ==============================
// UPDATE BUDGET PROJET
// ==============================
const updateBudget = async (req, res) => {
  try {
    const data = await svc.updateBudget(req.params.projetId, req.body);
    return res.json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// VALIDATE BUDGET PROJET
// ==============================
const validerBudgetProjet = async (req, res) => {
  try {
    const data = await svc.validerBudgetProjet(
      req.params.projetId,
      req.body.montant_valide,
      req.user.id
    );
    return res.json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// VALIDATE GLOBAL ENVELOPE
// ==============================
const validerEnveloppe = async (req, res) => {
  try {
    const data = await svc.validerEnveloppeGlobale(
      req.params.programmeId,
      req.user.id
    );
    return res.json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// DEDUCT EXPENSE
// ==============================
const deduireDepense = async (req, res) => {
  try {
    const data = await svc.deduireDépense(
      req.params.projetId,
      req.body.montant,
      req.user.id
    );
    return res.json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// REALLOCATE FUNDS
// ==============================
const reallouerFonds = async (req, res) => {
  try {
    const data = await svc.reallouerFonds(
      req.params.programmeId,
      req.body.allocations,
      req.user.id
    );
    return res.json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// EXPORT
// ==============================
module.exports = {
  getBudgetProgramme,
  updateBudget,
  validerBudgetProjet,
  validerEnveloppe,
  deduireDepense,
  reallouerFonds
};