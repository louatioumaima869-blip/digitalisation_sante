import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, CartesianGrid,
} from 'recharts';

const COLORS = ['#0f3460', '#e94560', '#2e7d32', '#e65100', '#6a1b9a', '#1565c0'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/dashboard')
      .then(r => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;
  console.log("not loading ! ")
  if (!data)   return <div className="alert alert-error">Erreur de chargement du tableau de bord</div>;

  const propData   = Object.entries(data.propositions?.parStatut || {}).map(([name, value]) => ({ name, value }));
  const projetData = Object.entries(data.projets?.parType || {}).map(([name, value]) => ({ name, value }));
  const statutData = Object.entries(data.projets?.parStatut || {})
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name: name.replace(/_/g, ' '), value }));

  const statCards = [
    { icon: '📝', label: 'Propositions',         value: data.propositions?.total || 0,         color: '#0f3460' },
    { icon: '⏳', label: 'En attente arbitrage',  value: data.propositions?.parStatut?.SOUMIS || 0,    color: '#1565c0' },
    { icon: '✅', label: 'Approuvées',            value: data.propositions?.parStatut?.APPROUVE || 0,  color: '#2e7d32' },
    { icon: '🏗️', label: 'Projets totaux',        value: data.projets?.total || 0,              color: '#6a1b9a' },
    { icon: '▶️', label: 'Projets en cours',       value: data.projets?.parStatut?.EN_COURS || 0,      color: '#1565c0' },
    { icon: '🔴', label: 'Projets bloqués',       value: data.projets?.bloques || 0,            color: '#c62828' },
    { icon: '📋', label: 'Missions',              value: data.missions?.total || 0,             color: '#e65100' },
    { icon: '📅', label: 'Programmes',            value: data.programmes?.total || 0,           color: '#283593' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Tableau de bord stratégique</h1>
          <p>Vue d'ensemble — Digitalisation des structures sanitaires tunisiennes</p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="stats-grid">
        {statCards.map((s, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
        <div className="card">
          <div className="card-title">📊 Propositions par statut</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={propData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75}
                label={({ name, value }) => value > 0 ? `${name.replace('_', ' ')}: ${value}` : ''}>
                {propData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-title">🏗️ Projets par type</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={projetData} barSize={40}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                {projetData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Statuts projets */}
      {statutData.length > 0 && (
        <div className="card" style={{ marginBottom: 18 }}>
          <div className="card-title">📈 Distribution des statuts de projets</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={statutData} layout="vertical" barSize={18}>
              <XAxis type="number" allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={140} />
              <Tooltip />
              <CartesianGrid horizontal={false} strokeDasharray="3 3" />
              <Bar dataKey="value" fill="#0f3460" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Axes politiques */}
      <div className="card">
        <div className="card-title">🎯 Avancement par axe politique</div>
        {data.axes.length === 0 ? (
          <div className="empty-state"><div className="empty-state-icon">🎯</div><p>Aucun axe politique défini</p></div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {data.axes.sort((a, b) => a.priorite - b.priorite).map(axe => {
              const plan = axe.planification;
              const annees = plan
                ? [plan.annee1, plan.annee2, plan.annee3, plan.annee4, plan.annee5]
                    .filter((v, i) => i < plan.dureeAnnees && v != null)
                : [];

              return (
                <div key={axe.id} style={{ borderBottom: '1px solid #f0f2f5', paddingBottom: 16 }}>
                  <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                    <div className="flex items-center gap-2">
                      <span style={{ fontSize: 12, background: '#e8eaf6', color: '#283593', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>P{axe.priorite}</span>
                      <span style={{ fontWeight: 600, fontSize: 14 }}>{axe.nom}</span>
                      {axe.kpis?.map(k => (
                        <span key={k.id} style={{ fontSize: 11, background: '#e3f2fd', color: '#1565c0', padding: '1px 6px', borderRadius: 4 }}>{k.nom}</span>
                      ))}
                    </div>
                    <div className="flex gap-3 text-sm text-muted">
                      <span>✅ {axe.projetsTermines} terminés</span>
                      <span>▶️ {axe.projetsEnCours} en cours</span>
                      <span style={{ fontWeight: 700, color: '#0f3460' }}>{axe.tauxAvancement}%</span>
                    </div>
                  </div>

                  <div className="progress-bar" style={{ marginBottom: 8 }}>
                    <div className="progress-fill" style={{ width: `${axe.tauxAvancement}%` }} />
                  </div>

                  {plan && annees.length > 0 && (
                    <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                      {annees.map((v, i) => (
                        <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                          <div className="progress-bar" style={{ height: 6, marginBottom: 3 }}>
                            <div className="progress-fill" style={{
                              width: `${v}%`,
                              background: i < annees.length - 1 ? '#90caf9' : '#0f3460'
                            }} />
                          </div>
                          <div style={{ fontSize: 10, color: '#888' }}>A{i + 1}: {v}%</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
