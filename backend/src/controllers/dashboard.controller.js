const dashboardService = require('../services/dashboard.service');

exports.getDashboard = async (req, res) => {
  try {
    res.json(await dashboardService.getDashboard());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getChaineCritique = async (req, res) => {
  try {
    res.json(await dashboardService.getChaineCritique(req.query.axeId));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
