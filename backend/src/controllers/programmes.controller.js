const programmeService = require('../services/programmes.service');

exports.getAll              = async (req, res) => { try { res.json(await programmeService.getAll()); } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); } };
exports.getOne              = async (req, res) => { try { res.json(await programmeService.getOne(parseInt(req.params.id))); } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); } };
exports.valider             = async (req, res) => { try { res.json(await programmeService.valider(parseInt(req.params.id))); } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); } };
exports.getBesoinsDisponibles = async (req, res) => { try { res.json(await programmeService.getBesoinsDisponibles()); } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); } };
exports.getReliquats        = async (req, res) => { try { res.json(await programmeService.getReliquats(parseInt(req.params.id))); } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); } };

exports.create = async (req, res) => {
  const { annee, nom } = req.body;
  if (!annee || !nom) return res.status(400).json({ error: 'Année et nom sont obligatoires' });
  try { res.status(201).json(await programmeService.create({ annee, nom })); } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); }
};

exports.setBudget = async (req, res) => {
  try { res.json(await programmeService.setBudget(parseInt(req.params.id), req.body)); } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); }
};

exports.importerBesoins = async (req, res) => {
  const { propositions: items } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Fournir un tableau propositions: [{propositionId, structureId}]' });
  }
  try {
    const projets = await programmeService.importerBesoins(parseInt(req.params.id), items);
    res.status(201).json({ message: `${projets.length} projets créés (${projets.length / 3} groupes)`, projets });
  } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); }
};

exports.report = async (req, res) => {
  const { projetIds } = req.body;
  try {
    const { reports, nouveauProgramme } = await programmeService.report(parseInt(req.params.id), projetIds);
    res.status(201).json({ message: `${reports.length} projets reportés vers ${nouveauProgramme.annee}`, nouveauProgramme, note: 'Le budget doit être saisi manuellement' });
  } catch (err) { res.status(err.statusCode||500).json({ error: err.message }); }
};
