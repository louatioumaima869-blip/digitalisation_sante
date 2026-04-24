// src/services/propositions.service.js

let propositions = [];
let idCounter = 1;

const getAll = async (role, userId) => {
  if (role === 'admin') return propositions;
  return propositions.filter(p => p.auteurId === userId);
};

const getOne = async (id) => {
  const proposition = propositions.find(p => p.id === id);
  if (!proposition) {
    const err = new Error('Proposition non trouvée');
    err.statusCode = 404;
    throw err;
  }
  return proposition;
};

const create = async (data) => {
  const newProp = {
    id: idCounter++,
    ...data,
  };
  propositions.push(newProp);
  return newProp;
};

const update = async (id, userId, data) => {
  const index = propositions.findIndex(p => p.id === id);
  if (index === -1) {
    const err = new Error('Proposition non trouvée');
    err.statusCode = 404;
    throw err;
  }

  if (propositions[index].auteurId !== userId) {
    const err = new Error('Non autorisé');
    err.statusCode = 403;
    throw err;
  }

  propositions[index] = { ...propositions[index], ...data };
  return propositions[index];
};

const remove = async (id, userId) => {
  const index = propositions.findIndex(p => p.id === id);
  if (index === -1) {
    const err = new Error('Proposition non trouvée');
    err.statusCode = 404;
    throw err;
  }

  if (propositions[index].auteurId !== userId) {
    const err = new Error('Non autorisé');
    err.statusCode = 403;
    throw err;
  }

  propositions.splice(index, 1);
};

module.exports = {
  getAll,
  getOne,
  create,
  update,
  remove,
};