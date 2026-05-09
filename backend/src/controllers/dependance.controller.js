const svc = require('../services/dependance.service');


// ==============================
// GET DEPENDANCES BY PROGRAMME
// ==============================
const getDependances = async (req, res) => {
  try {
    const data = await svc.getDependancesByProgramme(req.params.programmeId);
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
};


// ==============================
// GET CHAINE CRITIQUE
// ==============================
const getChaineCritique = async (req, res) => {
  try {
    const data = await svc.getChaineCritique(req.params.programmeId);
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
};


// ==============================
// CREATE DEPENDANCE
// ==============================
const creerDependance = async (req, res) => {
  try {
    const {
      projet_enfant_id,
      projet_parent_id,
      type_dependance
    } = req.body;

    const data = await svc.creerDependance(
      projet_enfant_id,
      projet_parent_id,
      type_dependance
    );

    return res.status(201).json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// DELETE DEPENDANCE
// ==============================
const supprimerDependance = async (req, res) => {
  try {
    const data = await svc.supprimerDependance(
      req.params.dependanceId,
      req.body.motif,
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
  getDependances,
  getChaineCritique,
  creerDependance,
  supprimerDependance
};