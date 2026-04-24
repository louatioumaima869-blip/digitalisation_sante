const arbitrageService = require('../services/arbitrage.service');

exports.getPropositionsSoumises = async (req, res) => {
  try {
    res.json(await arbitrageService.getPropositionsSoumises());
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    res.json(await arbitrageService.getAll());
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.arbitrer = async (req, res) => {
  const { propositionId, action, axeId, priorite, motifRejet } = req.body;

  if (!propositionId || !action) {
    return res.status(400).json({ error: 'propositionId et action sont obligatoires' });
  }
  if (action === 'REJETE' && !motifRejet) {
    return res.status(400).json({ error: 'Motif de rejet obligatoire' });
  }
  if (action === 'APPROUVE' && (!axeId || !priorite)) {
    return res.status(400).json({ error: 'Axe politique et priorité obligatoires pour approuver' });
  }

  try {
    const result = await arbitrageService.arbitrer({
      propositionId, action, axeId, priorite, motifRejet,
      decideurId: req.user.id,
    });
    res.status(201).json(result);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};
