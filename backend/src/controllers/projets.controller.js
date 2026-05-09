const svc = require('../services/projets.service');


// ==============================
// GET PROJETS BY PROGRAMME
// ==============================
const getProjetsByProgramme = async (req, res) => {
  try {
    const data = await svc.getProjetsByProgramme(req.params.programmeId);
    return res.json(data);
  } catch (e) {
    return res.status(500).json({ message: e.message });
  }
};


// ==============================
// ADD BESOIN (CREATE PROJETS)
// ==============================
const ajouterBesoin = async (req, res) => {
  try {
    const { proposition_id, structure_sanitaire } = req.body;

    if (!proposition_id || !structure_sanitaire) {
      return res.status(400).json({
        message: 'proposition_id et structure_sanitaire requis'
      });
    }

    const data = await svc.ajouterBesoinAuProgramme(
      req.params.programmeId,
      proposition_id,
      structure_sanitaire
    );

    return res.status(201).json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// REMOVE PROJECT
// ==============================
const retirerProjet = async (req, res) => {
  try {
    const data = await svc.retirerProjet(req.params.projetId);
    return res.json(data);
  } catch (e) {
    return res.status(400).json({ message: e.message });
  }
};


// ==============================
// UPDATE PROJECT STATUS
// ==============================
const updateStatutProjet = async (req, res) => {
  try {
    const data = await svc.updateStatutProjet(
      req.params.projetId,
      req.body.statut,
      req.user.id,
      req.body.bypass_motif || null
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
  getProjetsByProgramme,
  ajouterBesoin,
  retirerProjet,
  updateStatutProjet
};