const axeService = require('../services/axePolitique.service');

exports.getAll  = async (req, res) => {
  try {
    res.json(await axeService.getAll());
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.getOne  = async (req, res) => {
  try {
    res.json(await axeService.getOne(parseInt(req.params.id)));
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.create  = async (req, res) => {
  const { nom, description, priorite } = req.body;

  if (!nom || !description || !priorite) {
    return res.status(400).json({ error: 'Nom, description et priorité sont obligatoires' });
  }

  try {
    res.status(201).json(await axeService.create(req.body));
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.update  = async (req, res) => {
  try {
    res.json(await axeService.update(parseInt(req.params.id), req.body));
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.remove  = async (req, res) => {
  try {
    await axeService.remove(parseInt(req.params.id));
    res.json({ message: 'Axe politique supprimé avec succès' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};