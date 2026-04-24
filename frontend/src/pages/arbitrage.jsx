import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Arbitrage() {
  const [propositions, setPropositions] = useState([]);
  const [axes, setAxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [action, setAction] = useState('');
  const [axeId, setAxeId] = useState('');
  const [priorite, setPriorite] = useState('');
  const [motifRejet, setMotifRejet] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      axios.get('/api/arbitrages/propositions-soumises'),
      axios.get('/api/axes'),
    ]).then(([p, a]) => {
      setPropositions(p.data);
      setAxes(a.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openArbitrage = (p) => {
    setSelected(p);
    setAction('');
    setAxeId('');
    setPriorite('');
    setMotifRejet('');
    setError('');
  };

  const handleArbitrage = async () => {
    setError('');
    if (!action) return setError('Choisissez une décision');
    if (action === 'REJETE' && !motifRejet) return setError('Motif de rejet obligatoire');
    if (action === 'APPROUVE' && (!axeId || !priorite)) return setError('Axe politique et priorité obligatoires');

    try {
      await axios.post('/api/arbitrages', {
        propositionId: selected.id,
        action,
        axeId: action === 'APPROUVE' ? parseInt(axeId) : undefined,
        priorite: action === 'APPROUVE' ? parseInt(priorite) : undefined,
        motifRejet: action === 'REJETE' ? motifRejet : undefined,
      });
      setSuccess(`Proposition ${action === 'APPROUVE' ? 'approuvée' : action === 'REJETE' ? 'rejetée' : 'mise en étude'} avec succès`);
      setSelected(null);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'arbitrage');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Console d'arbitrage</h1>
          <p>UC-A2 — Arbitrer les propositions soumises</p>
        </div>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: 18 }}>
        <div className="card">
          <div className="card-title">📋 Propositions à arbitrer ({propositions.length})</div>
          {loading ? <div className="spinner" /> : propositions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✅</div>
              <p>Aucune proposition en attente d'arbitrage</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {propositions.map(p => (
                <div key={p.id}
                  onClick={() => openArbitrage(p)}
                  style={{
                    border: `2px solid ${selected?.id === p.id ? '#0f3460' : '#e8ecf0'}`,
                    borderRadius: 8, padding: '14px 16px', cursor: 'pointer',
                    background: selected?.id === p.id ? '#f0f4ff' : '#fff',
                    transition: 'all 0.2s',
                  }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>{p.titre}</div>
                  <div className="text-sm text-muted" style={{ marginBottom: 6 }}>{p.description?.substring(0, 80)}...</div>
                  <div className="flex gap-2 items-center">
                    <span className="badge badge-soumis">SOUMIS</span>
                    <span className="text-sm text-muted">par {p.auteur?.prenom} {p.auteur?.nom}</span>
                    <span className="text-sm text-muted">• {p.typeBesoin}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selected && (
          <div className="card">
            <div className="card-title">⚖️ Décision d'arbitrage</div>
            <div style={{ background: '#f6f8fb', borderRadius: 8, padding: '14px 16px', marginBottom: 18 }}>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{selected.titre}</div>
              <p className="text-sm" style={{ marginBottom: 6 }}>{selected.description}</p>
              {selected.structuresImpliquees && <p className="text-sm text-muted">Structures: {selected.structuresImpliquees}</p>}
              {selected.avantagesEscomptes && <p className="text-sm text-muted">Avantages: {selected.avantagesEscomptes}</p>}
            </div>

            {error && <div className="alert alert-error">⚠️ {error}</div>}

            <div className="form-group">
              <label className="form-label">Décision *</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {[
                  { val: 'APPROUVE', label: '✅ Approuver', cls: 'btn-success' },
                  { val: 'REJETE', label: '❌ Rejeter', cls: 'btn-danger' },
                  { val: 'EN_ETUDE', label: '🔍 En étude', cls: 'btn-warning' },
                ].map(opt => (
                  <button key={opt.val}
                    className={`btn ${action === opt.val ? opt.cls : 'btn-secondary'}`}
                    style={{ flex: 1, justifyContent: 'center' }}
                    onClick={() => setAction(opt.val)}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {action === 'APPROUVE' && (
              <>
                <div className="form-group">
                  <label className="form-label">Axe politique *</label>
                  <select className="form-control" value={axeId} onChange={e => setAxeId(e.target.value)}>
                    <option value="">— Sélectionner un axe —</option>
                    {axes.map(a => <option key={a.id} value={a.id}>{a.nom} (Priorité {a.priorite})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priorité stratégique *</label>
                  <select className="form-control" value={priorite} onChange={e => setPriorite(e.target.value)}>
                    <option value="">— Sélectionner —</option>
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>Priorité {n}</option>)}
                  </select>
                </div>
              </>
            )}

            {action === 'REJETE' && (
              <div className="form-group">
                <label className="form-label">Motif de rejet *</label>
                <textarea className="form-control" value={motifRejet} onChange={e => setMotifRejet(e.target.value)}
                  placeholder="Expliquez le motif du rejet..." required />
              </div>
            )}

            {action === 'EN_ETUDE' && (
              <div className="alert alert-info">🔍 La proposition sera mise en étude pour analyse complémentaire. Elle passera en lecture seule.</div>
            )}

            <div className="flex gap-2" style={{ marginTop: 8 }}>
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Annuler</button>
              <button className="btn btn-primary flex-1" style={{ justifyContent: 'center' }} onClick={handleArbitrage} disabled={!action}>
                Confirmer la décision
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
