// src/services/module2Service.jsx

import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

// ─── INSTANCE AXIOS avec JWT ────────────────────────────────────
const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── NOTIFICATIONS ──────────────────────────────────────────────
export const getNotifications = (nonLues = false) =>
  api.get(`/notifications${nonLues ? '?nonLues=true' : ''}`);

export const countNotificationsNonLues = () =>
  api.get('/notifications/count');

export const marquerCommeLue = (notifId) =>
  api.patch(`/notifications/${notifId}/lire`);

export const marquerToutesCommeLues = () =>
  api.patch('/notifications/lire-tout');

export const supprimerNotification = (notifId) =>
  api.delete(`/notifications/${notifId}`);

// ─── PROGRAMMES ─────────────────────────────────────────────────
export const getProgrammes = () =>
  api.get('/programmes');

export const getProgrammeById = (id) =>
  api.get(`/programmes/${id}`);

export const createProgramme = (data) =>
  api.post('/programmes', data);

export const validerProgramme = (id) =>
  api.post(`/programmes/${id}/valider`);

export const updateStatutProgramme = (id, statut) =>
  api.patch(`/programmes/${id}/statut`, { statut });

export const getBesoinsApprouves = () =>
  api.get('/programmes/besoins');

// ─── PROJETS ────────────────────────────────────────────────────
export const getProjetsByProgramme = (programmeId) =>
  api.get(`/programmes/${programmeId}/projets`);

export const ajouterBesoin = (programmeId, data) =>
  api.post(`/programmes/${programmeId}/projets`, data);

export const retirerProjet = (projetId) =>
  api.delete(`/programmes/projets/${projetId}`);

export const updateStatutProjet = (projetId, statut) =>
  api.patch(`/programmes/projets/${projetId}/statut`, { statut });

export const getProjets = () =>
  api.get('/projets');

export const abandonnerProjet = (projetId, motif) =>
  api.post(`/report/projets/${projetId}/abandonner`, { motif });

// ─── BUDGET ─────────────────────────────────────────────────────
export const getBudgetProgramme = (programmeId) =>

{ console.log('programmeId is : '+ programmeId); api.get(`/budget/programme/${programmeId}`);
}
export const updateBudget = (projetId, data) =>
  api.patch(`/budget/projet/${projetId}`, data);

export const validerBudgetProjet = (projetId, montant_valide) =>
  api.post(`/budget/projet/${projetId}/valider`, { montant_valide });

export const validerEnveloppeGlobale = (programmeId) =>
  api.post(`/budget/programme/${programmeId}/valider-enveloppe`);

export const reallouerFonds = (programmeId, allocations) =>
  api.post(`/budget/programme/${programmeId}/reallouer`, { allocations });

// ─── REPORT / RELIQUATS ─────────────────────────────────────────
export const getReliquats = (programmeId) =>
  api.get(`/report/programme/${programmeId}/reliquats`);

export const reporterProjets = (programmeId, data) =>
  api.post(`/report/programme/${programmeId}`, data);

export const getReportsByProgramme = (programmeId) =>
  api.get(`/report/programme/${programmeId}`);

// ─── DEPENDANCES ────────────────────────────────────────────────
export const getDependances = (programmeId) =>
  api.get(`/dependances/programme/${programmeId}`);

export const getChaineCritique = (programmeId) =>
  api.get(`/dependances/programme/${programmeId}/chaine-critique`);

export const creerDependance = (data) =>
  api.post('/dependances', data);

export const supprimerDependance = (dependanceId, motif) =>
  api.delete(`/dependances/${dependanceId}`, { data: { motif } });

// ─── EXPORT ─────────────────────────────────────────────────────
export const exportComplet = (id) =>
  api.get(`/export/programme/${id}/complet`);

export const exportCSVProjets = async (id) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}/export/programme/${id}/projets/csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `projets_programme_${id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export const exportCSVBudget = async (id) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}/export/programme/${id}/budget/csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `budget_programme_${id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

export const exportCSVReports = async (id) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}/export/programme/${id}/reports/csv`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `reports_programme_${id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};
