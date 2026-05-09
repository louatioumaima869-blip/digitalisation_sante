const sanitaryService = require('../services/sanitary.service');

const getAll = async (req, res) => {
  try {
    const entities = await sanitaryService.getAllEntities(req.query);
    res.json(entities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOne = async (req, res) => {
  try {
    const entity = await sanitaryService.getEntityById(req.params.id);
    res.json(entity);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

const getChildren = async (req, res) => {
  try {
    const children = await sanitaryService.getChildren(req.params.id);
    res.json(children);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getICS = async (req, res) => {
  try {
    const ics = await sanitaryService.calculateICS();
    res.json(ics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const create = async (req, res) => {
  try {
    const entity = await sanitaryService.createEntity(req.body);
    res.status(201).json(entity);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const update = async (req, res) => {
  try {
    const entity = await sanitaryService.updateEntity(req.params.id, req.body);
    res.json(entity);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    const result = await sanitaryService.deleteEntity(req.params.id);
    res.json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const toggleStatut = async (req, res) => {
  try {
    const entity = await sanitaryService.toggleStatut(req.params.id);
    res.json(entity);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { getAll, getOne, getChildren, getICS, create, update, remove, toggleStatut };
