import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Structures() {
  const [structures, setStructures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    axios.get('/api/structures').then(r => setStructures(r.data)).finally(() => setLoading(false));
  }, []);

  const TYPE_BADGE = { HR: 'badge-hr', HC: 'badge-hc', EPS: 'badge-eps', Autre: 'badge-autre' };

  const filtered = structures.filter(s => {
    const matchSearch = s.nom.toLowerCase().includes(search.toLowerCase());
    const matchType = !filterType || s.type === filterType;
    return matchSearch && matchType;
  });

  const types = ['HR', 'HC', 'EPS', 'Autre'];
  const typeCounts = types.map(t => ({ type: t, count: structures.filter(s => s.type === t).length }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Structures sanitaires</h1>
          <p>Données importées depuis les fichiers Excel — {structures.length} structures</p>
        </div>
      </div>

      {/* Stat par type */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 18 }}>
        {typeCounts.map(tc => (
          <div className="stat-card" key={tc.type} style={{ cursor: 'pointer', border: filterType === tc.type ? '2px solid #0f3460' : '' }}
            onClick={() => setFilterType(filterType === tc.type ? '' : tc.type)}>
            <span className={`badge ${TYPE_BADGE[tc.type]}`}>{tc.type}</span>
            <div className="stat-value">{tc.count}</div>
            <div className="stat-label">{tc.type === 'HR' ? 'Hôpitaux Régionaux' : tc.type === 'HC' ? 'Hôpitaux Circ.' : tc.type === 'EPS' ? 'EPS' : 'Autres'}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 360px' : '1fr', gap: 18 }}>
        <div className="card">
          <div style={{ marginBottom: 14 }}>
            <input className="form-control" placeholder="🔍 Rechercher une structure..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 340 }} />
          </div>
          {loading ? <div className="spinner" /> : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>#</th><th>Nom</th><th>Type</th><th>Région</th><th>Services</th><th>Projets</th></tr>
                </thead>
                <tbody>
                  {filtered.map(s => (
                    <tr key={s.id} style={{ cursor: 'pointer', background: selected?.id === s.id ? '#f0f4ff' : '' }}
                      onClick={() => setSelected(s)}>
                      <td className="text-muted text-sm">{s.id}</td>
                      <td style={{ fontWeight: 500 }}>{s.nom}</td>
                      <td><span className={`badge ${TYPE_BADGE[s.type] || 'badge-cloture'}`}>{s.type}</span></td>
                      <td className="text-sm text-muted">{s.region || '—'}</td>
                      <td className="text-sm">{s.services?.length || 0}</td>
                      <td className="text-sm">{s.projets?.length || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && <div className="empty-state"><div className="empty-state-icon">🏥</div><p>Aucun résultat</p></div>}
            </div>
          )}
        </div>

        {selected && (
          <div className="card">
            <div className="modal-header" style={{ marginBottom: 14 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{selected.nom}</div>
                <span className={`badge ${TYPE_BADGE[selected.type]}`} style={{ marginTop: 4 }}>{selected.type}</span>
                {selected.region && <span className="text-sm text-muted" style={{ marginLeft: 8 }}>{selected.region}</span>}
              </div>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>

            {selected.services?.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div className="text-sm font-bold" style={{ marginBottom: 8 }}>🏥 Services ({selected.services.length})</div>
                <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                  {selected.services.map(svc => (
                    <div key={svc.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #f0f2f5', fontSize: 12.5 }}>
                      <span>{svc.nom}</span>
                      <div className="flex gap-2 text-muted">
                        {svc.code && <span>{svc.code}</span>}
                        {svc.nombre && <span>{svc.nombre} conduites</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selected.projets?.length > 0 && (
              <div>
                <div className="text-sm font-bold" style={{ marginBottom: 8 }}>🏗️ Projets ({selected.projets.length})</div>
                {selected.projets.map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '5px 0', borderBottom: '1px solid #f0f2f5', fontSize: 12.5 }}>
                    <span>{p.typeProjet}</span>
                    <span className={`badge badge-${p.statut?.toLowerCase().replace(/_/g, '-')}`} style={{ fontSize: 10 }}>{p.statut?.replace(/_/g, ' ')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
