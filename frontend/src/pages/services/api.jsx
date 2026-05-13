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


const endpoints = {
  structureAPI: '/structures',
  propositionAPI: '/propositions',
  arbitrageAPI: '/arbitrage',
  dashboardAPI: '/dashboard/stats',
  axeAPI: '/axes',
  programmeAPI: '/programmes',
  projetAPI: '/projets',
  reportAPI: '/report',



};

// Dynamically build the API objects
const apiObjects = Object.fromEntries(
  Object.entries(endpoints).map(([name, path]) => [
    name,
    {
      list: async () => {
        const res = await API.get(path);
        //console.log(`data is  : ${JSON.stringify(data)}`)
        return res.data;
      },
    },
  ])
);

// Destructure and export
export const { structureAPI, propositionAPI, arbitrageAPI, 
  dashboardAPI, axeAPI, programmeAPI, projetAPI, reportAPI


 } = apiObjects;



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

// export const dashboardAPI = {
//   stats: async () => {
//     const res = await API.get('/dashboard/stats');
//     return res.data;
//   }
// };


/* =========================
   AXES STRATEGIQUES
========================= */
// export const axeAPI = {
//   list: async () => {
//     const res = await API.get('/axes');
//     return res.data;
//   }
// };


// export const programmeAPI = {
//   list: async () => {
//     const res = await API.get('/programmes');
//     return res.data;
//   }
// };
// export const structureAPI = {
//   list: async () => {
//     const res = await API.get('/structures');
//     return res.data;
//   }
// };
// export const propositionAPI = {
//   list: async () => {
//     const res = await API.get('/propositions');
//     return res.data;
//   }
// };
// export const arbitrageAPI = {
//   list: async () => {
//     const res = await API.get('/arbitrage');
//     return res.data;
//   }
// };
// export const structureAPI = {
//   list: async () => {
//     const res = await API.get('/structures');
//     return res.data;
//   }
// };

// export const propositionAPI = {
//   list: async () => {
//     const res = await API.get('/propositions');
//     return res.data;
//   }
// };
// export const arbitrageAPI = {
//   list: async () => {
//     const res = await API.get('/arbitrage');
//     return res.data;
//   }
// };
// export const structureAPI = {
//   list: async () => {
//     const res = await API.get('/structures');
//     return res.data;
//   }
// };
// export const propositionAPI = {
//   list: async () => {
//     const res = await API.get('/propositions');
//     return res.data;
//   }
// };
// export const arbitrageAPI = {
//   list: async () => {
//     const res = await API.get('/arbitrage');
//     return res.data;
//   }
// }; export const structureAPI = {
//   list: async () => {
//     const res = await API.get('/structures');
//     return res.data;
//   }
// };
// export const propositionAPI = {
//   list: async () => {
//     const res = await API.get('/propositions');
//     return res.data;
//   }
// };
// export const arbitrageAPI = {
//   list: async () => {
//     const res = await API.get('/arbitrage');
//     return res.data;
//   }
// }; export const structureAPI = {
//   list: async () => {
//     const res = await API.get('/structures');
//     return res.data;
//   }
// };
// export const propositionAPI = {
//   list: async () => {
//     const res = await API.get('/propositions');
//     return res.data;
//   }
// };
// export const arbitrageAPI = {
//   list: async () => {
//     const res = await API.get('/arbitrage');
//     return res.data;
//   }
// };
// export const projetAPI = {
//   list: async () => {
//     const res = await API.get('/projets');
//     return res.data;
//   }
// };


export default API;