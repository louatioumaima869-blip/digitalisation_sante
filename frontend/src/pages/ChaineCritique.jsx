import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function ChaineCritique() {
  const [data, setData] = useState(null);
  const [axes, setAxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [axeFilter, setAxeFilter] = useState('');

  const fetchData = () => {
    setLoading(true);
    const params = axeFilter ? { axeId: axeFilter } : {};
    Promise.all([
      axios.get('/api/dashboard/chaine-critique', { params }),
      axios.get('/api/axes'),
    ]).then(([d, a]) => {
      setData(d.data);
      setAxes(a.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [axeFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Chaîne critique</h1>
          <p>UC-B6 — Visualiser les dépendances critiques et impacts en cascade</p>
        </div>
        <select className="form-control" style={{ maxWidth: 260 }} value={axeFilter} onChange={e => setAxeFilter(e.target.value)}>
          <option value="">Tous les axes politiques</option>
          {axes.map(a => <option key={a.id} value={a.id}>{a.nom}</option>)}
        </select>
      </div>

      {loading ? <div className="spinner" /> : !data ? null : (
        <>
          {/* Stats */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 18 }}>
            <div className="stat-card">
              <div className="stat-icon">🔗</div>
              <div className="stat-value" style={{ color: data.total > 0 ? '#c62828' : '#2e7d32' }}>{data.total}</div>
              <div className="stat-label">Dépendances critiques actives</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🏗️</div>
              <div className="stat-value">{data.parentImpact?.length || 0}</div>
              <div className="stat-label">Projets parents bloquants</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🚨</div>
              <div className="stat-value" style={{ color: '#e65100' }}>{data.alertesPrioritéHaute?.length || 0}</div>
              <div className="stat-label">Alertes priorité haute (≥10)</div>
            </div>
          </div>

          {/* Alertes priorité haute */}
          {data.alertesPrioritéHaute?.length > 0 && (
            <div className="alert alert-error" style={{ flexDirection: 'column', gap: 8 }}>
              <div className="font-bold">🚨 Alertes Priorité Haute — Projets bloquant ≥10 déploiements</div>
              {data.alertesPrioritéHaute.map((p, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.6)', borderRadius: 6, padding: '8px 12px', fontSize: 13 }}>
                  Projet {p.typeProjet} — {p.structure} — Statut: <strong>{p.statut?.replace(/_/g, ' ')}</strong> — Bloque <strong>{p.enfantsBloqués}</strong> déploiements
                </div>
              ))}
            </div>
          )}

          {/* Impact par parent */}
          {data.parentImpact?.length > 0 && (
            <div className="card" style={{ marginBottom: 18 }}>
              <div className="card-title">🏗️ Projets parents et leur impact</div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Projet parent</th><th>Structure</th><th>Statut</th><th>Projets enfants bloqués</th><th>Priorité</th></tr>
                  </thead>
                  <tbody>
                    {data.parentImpact.sort((a, b) => b.enfantsBloqués - a.enfantsBloqués).map((p, i) => (
                      <tr key={i}>
                        <td><span style={{ background: '#e3f2fd', color: '#1565c0', borderRadius: 4, padding: '2px 8px', fontSize: 12, fontWeight: 600 }}>{p.typeProjet}</span></td>
                        <td className="text-sm">{p.structure || '—'}</td>
                        <td><span className={`badge badge-${p.statut?.toLowerCase().replace(/_/g, '-')}`} style={{ fontSize: 11 }}>{p.statut?.replace(/_/g, ' ')}</span></td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className="progress-bar" style={{ width: 80 }}>
                              <div className="progress-fill" style={{ width: `${Math.min(100, p.enfantsBloqués * 10)}%`, background: p.enfantsBloqués >= 10 ? '#c62828' : '#e65100' }} />
                            </div>
                            <span className="text-sm font-bold">{p.enfantsBloqués}</span>
                          </div>
                        </td>
                        <td>
                          {p.enfantsBloqués >= 10
                            ? <span className="badge badge-rejete">🚨 HAUTE</span>
                            : p.enfantsBloqués >= 5
                            ? <span className="badge badge-en_etude">⚠️ MOYENNE</span>
                            : <span className="badge badge-approuve">✅ FAIBLE</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Chaînes détaillées */}
          <div className="card">
            <div className="card-title">🔗 Chaînes de dépendances détaillées ({data.chainesCritiques?.length || 0})</div>
            {!data.chainesCritiques?.length ? (
              <div className="empty-state">
                <div className="empty-state-icon">✅</div>
                <p>Aucun blocage détecté — tous les prérequis sont satisfaits</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {data.chainesCritiques.map((c, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: '#fff8f0', borderRadius: 8, border: '1px solid #ffe0b2' }}>
                    {/* Parent */}
                    <div style={{ flex: 1, background: '#fff3e0', borderRadius: 7, padding: '8px 12px', textAlign: 'center' }}>
                      <div style={{ fontSize: 11, color: '#888', marginBottom: 3 }}>PARENT (bloquant)</div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{c.projetParent.type}</div>
                      <div style={{ fontSize: 11.5, color: '#555', marginTop: 2 }}>{c.projetParent.structure}</div>
                      <span className={`badge badge-${c.projetParent.statut?.toLowerCase().replace(/_/g, '-')}`} style={{ fontSize: 10, marginTop: 4 }}>
                        {c.projetParent.statut?.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {/* Flèche */}
                    <div style={{ textAlign: 'center', color: '#e65100', fontSize: 20, fontWeight: 700 }}>
                      {c.typeDependance === 'CONTRAIGNANT' ? '🔴→' : '🟡→'}
                    </div>

                    {/* Enfant */}
                    <div style={{ flex: 1, background: '#ffebee', borderRadius: 7, padding: '8px 12px', textAlign: 'center' }}>
                      <div style={{ fontSize: 11, color: '#888', marginBottom: 3 }}>ENFANT (bloqué)</div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{c.projetEnfant.type}</div>
                      <div style={{ fontSize: 11.5, color: '#555', marginTop: 2 }}>{c.projetEnfant.structure}</div>
                      <span className={`badge badge-${c.projetEnfant.statut?.toLowerCase().replace(/_/g, '-')}`} style={{ fontSize: 10, marginTop: 4 }}>
                        {c.projetEnfant.statut?.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="alert alert-info" style={{ marginTop: 16 }}>
            💡 <strong>Légende :</strong> → Dépendance contraignante (bloquante) → Dépendance informative • Priorité haute si ≥10 déploiements bloqués
          </div>
        </>
      )}
    </div>
  );
}
