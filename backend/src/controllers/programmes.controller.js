const svc = require('../services/programmes.service');


// ==============================
// GET ALL PROGRAMMES
// ==============================
const getAllProgrammes = async (req, res) => {
  try {
    const data = await svc.getAllProgrammes();
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
};


// ==============================
// GET PROGRAMME BY ID
// ==============================
const getProgrammeById = async (req, res) => {
  try {
    const data = await svc.getProgrammeById(req.params.id);

    if (!data) {
      return res.status(404).json({ message: 'Programme introuvable' });
    }

    return res.json(data);
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
};


// ==============================
// CREATE PROGRAMME
// ==============================
const createProgramme = async (req, res) => {
  try {
    const data = await svc.createProgramme(req.body);
    return res.status(201).json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// VALIDATE PROGRAMME
// ==============================
const validerProgramme = async (req, res) => {
  try {
    const data = await svc.validerProgramme(
      req.params.id,
      req.user.id
    );

    return res.json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// UPDATE PROGRAMME STATUS
// ==============================
const updateStatut = async (req, res) => {
  try {
    const data = await svc.updateStatutProgramme(
      req.params.id,
      req.body.statut,
      req.user.id
    );

    return res.json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// GET APPROVED NEEDS
// ==============================
const getBesoins = async (req, res) => {
  try {
    const data = await svc.getBesoinsApprouves();
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
};


// ==============================
// EXPORT
// ==============================
module.exports = {
  getAllProgrammes,
  getProgrammeById,
  createProgramme,
  validerProgramme,
  updateStatut,
  getBesoins
};