import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

/* TOKEN */
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/* =========================
   LOGICIELS
========================= */

export const getLogiciels = () =>
  API.get('/logiciels');

export const createLogiciel = (data) =>
  API.post('/logiciels', data);

export const getLogicielsStats = () =>
  API.get('/logiciels/stats');


/* =========================
   MODULES
========================= */

export const getModules = () =>
  API.get('/modules');

export const createModule = (data) =>
  API.post('/modules', data);


/* =========================
   SANITARY / ICS
========================= */

export const getICS = () =>
  API.get('/sanitary/ics');


/* =========================
   DASHBOARD
========================= */

export const dashboardAPI = {
  stats: async () => {
    const res = await API.get('/dashboard/stats');
    return res.data;
  }
};


/* =========================
   AXES STRATEGIQUES
========================= */

export const axeAPI = {
  list: async () => {
    const res = await API.get('/axes');
    return res.data;
  }
};

export default API;