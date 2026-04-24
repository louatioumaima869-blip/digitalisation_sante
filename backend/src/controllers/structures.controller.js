const structureService = require('../services/structures.service');

exports.getAll = async (req, res) => {
  try {
    res.json(await structureService.getAll());
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    res.json(await structureService.getOne(parseInt(req.params.id)));
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  const { nom, type, region } = req.body;
  if (!nom || !type) {
    return res.status(400).json({ error: 'Nom et type sont obligatoires' });
  }
  try {
    res.status(201).json(await structureService.create({ nom, type, region }));
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    res.json(await structureService.update(parseInt(req.params.id), req.body));
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.createService = async (req, res) => {
  const { nom, code, nombre } = req.body;
  if (!nom) {
    return res.status(400).json({ error: 'Nom du service obligatoire' });
  }
  try {
    res.status(201).json(
      await structureService.createService(parseInt(req.params.id), { nom, code, nombre })
    );
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.removeService = async (req, res) => {
  try {
    await structureService.removeService(parseInt(req.params.serviceId));
    res.json({ message: 'Service supprimé avec succès' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};
