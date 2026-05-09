const service = require('../services/logiciel.service');

// GET ALL
const getAllLogiciels = async (req, res) => {
  try {
    const data = await service.getAllLogiciels(req.query);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET BY ID
const getLogicielById = async (req, res) => {
  try {
    const data = await service.getLogicielById(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(err.status || 404).json({ message: err.message });
  }
};

// CREATE
const createLogiciel = async (req, res) => {
  try {
    const data = await service.createLogiciel(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// UPDATE
const updateLogiciel = async (req, res) => {
  try {
    const data = await service.updateLogiciel(req.params.id, req.body);
    res.json(data);
  } catch (err) {
    res.status(err.status || 400).json({ message: err.message });
  }
};

// DELETE
const deleteLogiciel = async (req, res) => {
  try {
    const data = await service.deleteLogiciel(req.params.id);
    res.json(data);
  } catch (err) {
    res.status(err.status || 400).json({ message: err.message });
  }
};

// STATS
const getLogicielStats = async (req, res) => {
  try {
    const data = await service.getLogicielStats();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllLogiciels,
  getLogicielById,
  createLogiciel,
  updateLogiciel,
  deleteLogiciel,
  getLogicielStats,
};