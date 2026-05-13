
import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api, { dashboardAPI, axeAPI } from './services/api';
import { useAuth } from '../context/AuthContext';

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  Legend
} from 'recharts';

import {
  AlertTriangle,
  FolderKanban,
  Building2,
  TrendingUp
} from 'lucide-react';

const COULEURS = {
  EXPLOITEE: '#22c55e',
  DEPLOYEMENT_EN_COURS: '#3b82f6',
  PLANIFIEE: '#94a3b8',
  NON_INSTALLE: '#ef4444',
  RISQUE: '#f43f5e',
  DEPLOYEE: '#60a5fa',
  EN_COURS: '#f59e0b',
  ABANDONNEE: '#6b7280'
};

export  default function DashboardPage() {

  const { user } = useAuth();

  const [data, setData] = useState({
    logiciels: null,
    modules: 0,
    sanitary: null,
    ics: null
  });

  const { data: stats } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardAPI.list  
  });

  const { data: axes = [] } = useQuery({
    queryKey: ['axes'],
    queryFn: axeAPI.list
  });

  useEffect(() => {
    Promise.all([
      api.get('/logiciels/stats'),
      api.get('/modules'),
      api.get('/sanitary/ics')
    ])
    .then(([ls, ms, ics]) => {
      setData({
        logiciels: ls.data,
        modules: ms.data.length,
        sanitary: null,
        ics: ics.data
      });
    })
    .catch(err => console.error(err));
  }, []);

  if (!stats)
    return (
      <div className="p-6 text-slate-400">
        Chargement…
      </div>
    );

  return (
    <div className="p-6 space-y-6">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Tableau de bord stratégique
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Bienvenue {user?.nom} — {user?.role}
        </p>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        {[
          {
            label: 'Total Projets',
            value: stats?.projets?.total,
            icon: FolderKanban,
            color: 'text-blue-600'
          },

          {
            label: 'Taux Exploitation',
            value: `${stats?.projets?.taux}%`,
            icon: TrendingUp,
            color: 'text-green-600'
          },

          {
            label: 'Structures',
            value: stats?.structures?.total,
            icon: Building2,
            color: 'text-violet-600'
          },

          {
            label: 'À Risque',
            value: stats?.projets?.risques?.length,
            icon: AlertTriangle,
            color: 'text-red-600'
          }

        ].map(c => (

          <div
            key={c.label}
            className="bg-white rounded-xl border border-slate-100 shadow-sm p-5"
          >
            <c.icon
              size={20}
              className={c.color + ' mb-2'}
            />

            <p className="text-2xl font-bold text-slate-800">
              {c.value}
            </p>

            <p className="text-xs text-slate-500 mt-0.5">
              {c.label}
            </p>

          </div>

        ))}

      </div>

      {/* ICS */}
      {data.ics && (

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

          <div className="flex justify-between items-center mb-4">

            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                📊 ICS — Indice de Couverture Sanitaire
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Niveau de couverture stratégique des structures sanitaires
              </p>
            </div>

            <div
              className={`text-2xl font-bold ${
                data?.ics?.ics >= 60
                  ? 'text-green-600'
                  : 'text-amber-600'
              }`}
            >
              {data?.ics?.ics}%
            </div>

          </div>

          {/* Progress */}
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-3">

            <div
              className={`h-full rounded-full transition-all duration-700 ${
                data.ics.ics >= 60
                  ? 'bg-green-500'
                  : 'bg-amber-500'
              }`}
              style={{
                width: `${data.ics.ics}%`
              }}
            />

          </div>

          <p className="text-xs text-slate-500 mb-5">
            Formule :
            ICS = (structures couvertes / total structures) × 100

            = ({data.ics.couvertes} / {data.ics.total}) × 100
          </p>

          {/* Mini stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

            <div className="bg-green-50 border border-green-100 rounded-xl p-4">
              <p className="text-xs text-green-700 mb-1">
                Structures couvertes
              </p>

              <p className="text-2xl font-bold text-green-700">
                {data.ics.couvertes}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
              <p className="text-xs text-blue-700 mb-1">
                Total structures
              </p>

              <p className="text-2xl font-bold text-blue-700">
                {data.ics.total}
              </p>
            </div>

            <div className="bg-red-50 border border-red-100 rounded-xl p-4">
              <p className="text-xs text-red-700 mb-1">
                Non couvertes
              </p>

              <p className="text-2xl font-bold text-red-700">
                {data.ics.nonCouvertes}
              </p>
            </div>

          </div>

        </div>

      )}

      {/* LOGICIELS */}
      {data.logiciels?.byType?.length > 0 && (

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">

          <div className="flex justify-between items-center mb-4">

            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                💻 Logiciels par type
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Répartition des logiciels stratégiques
              </p>
            </div>

            <span className="bg-blue-50 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
              {data.logiciels.byType.length} catégories
            </span>

          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

            {data.logiciels.byType.map(t => (

              <div
                key={t._id}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4"
              >

                <p className="text-sm text-slate-600 mb-2">
                  {t._id?.replace('_', ' ')}
                </p>

                <p className="text-3xl font-bold text-blue-600">
                  {t.count}
                </p>

              </div>

            ))}

          </div>

        </div>

      )}

    </div>
  );
}

