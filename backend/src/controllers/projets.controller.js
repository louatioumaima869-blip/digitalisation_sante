// src/controllers/projets.controller.js

const projetService = require('../services/projets.service');

exports.getAll = async (req, res) => {
  try {
    const data = await projetService.getAll(req.query);
    res.json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const data = await projetService.getOne(parseInt(req.params.id));
    res.json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const data = await projetService.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.changeStatut = async (req, res) => {
  try {
    const result = await projetService.changeStatut(
      parseInt(req.params.id),
      req.body.statut
    );
    res.json(result);
  } catch (err) {
    const status = err.statusCode || 500;
    const body = { error: err.message };
    if (err.extra) Object.assign(body, err.extra);
    res.status(status).json(body);
  }
};

exports.setBudget = async (req, res) => {
  try {
    const data = await projetService.setBudget(
      parseInt(req.params.id),
      req.body
    );
    res.json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.addDependance = async (req, res) => {
  try {
    const data = await projetService.addDependance(
      parseInt(req.params.id),
      req.body
    );
    res.status(201).json(data);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await projetService.remove(parseInt(req.params.id));
    res.json({ message: 'Projet supprimé avec succès' });
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message });
  }
};