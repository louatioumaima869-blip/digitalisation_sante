// src/controllers/propositions.controller.js

const propositionService = require('../services/propositions.service');

exports.getAll = async (req, res) => {
  try {
    const data = await propositionService.getAll(req.user.role, req.user.id);
    res.json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const data = await propositionService.getOne(parseInt(req.params.id));
    res.json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  const { titre, description, typeBesoin, structuresImpliquees, avantagesEscomptes } = req.body;

  if (!titre || !description || !typeBesoin) {
    return res.status(400).json({ error: 'Champs obligatoires manquants' });
  }

  try {
    const data = await propositionService.create({
      titre,
      description,
      typeBesoin,
      structuresImpliquees,
      avantagesEscomptes,
      auteurId: req.user.id,
    });

    res.status(201).json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const data = await propositionService.update(
      parseInt(req.params.id),
      req.user.id,
      req.body
    );
    res.json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await propositionService.remove(parseInt(req.params.id), req.user.id);
    res.json({ message: 'Supprimée avec succès' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};