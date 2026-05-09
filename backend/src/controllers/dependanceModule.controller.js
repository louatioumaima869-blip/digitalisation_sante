const service = require('../services/dependanceModule.service');

// ➕ CREATE
const createDependance = async (req, res, next) => {
  try {
    const { sourceId, targetId, type } = req.body;
    const data = await service.createDependance(sourceId, targetId, type);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
};

// 🔍 GET
const getDependances = async (req, res, next) => {
  try {
    const data = await service.getDependances(req.params.moduleId);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

// 🗑️ DELETE MODULE SAFE
const deleteModule = async (req, res, next) => {
  try {
    const data = await service.safeDeleteModule(req.params.moduleId);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createDependance,
  getDependances,
  deleteModule
};