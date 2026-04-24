import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';

const STATUT_BADGE = {
  EN_PREPARATION: 'badge-en_preparation', VALIDE: 'badge-approuve',
  EN_COURS: 'badge-en_cours', CLOTURE: 'badge-cloture',
};
const TYPE_BADGE = { CABLAGE: 'badge-hr', ACQUISITION: 'badge-hc', DEPLOIEMENT: 'badge-eps' };

export default function Programmes() {
  const [programmes, setProgrammes]       = useState([]);
  const [selected, setSelected]           = useState(null);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');
  const [success, setSuccess]             = useState('');

  // Modals
  const [showCreate, setShowCreate]       = useState(false);
  const [showBudget, setShowBudget]       = useState(false);
  const [showImport, setShowImport]       = useState(false);
  const [showReport, setShowReport]       = useState(false);

  // Forms
  const [createForm, setCreateForm]       = useState({ annee: new Date().getFullYear() + 1, nom: '' });
  const [budgetForm, setBudgetForm]       = useState({ montantPropose: '', montantValide: '' });

  // Import besoins
  const [besoinsDispos, setBesoinsDispos] = useState([]);
  const [structures, setStructures]       = useState([]);
  const [importItems, setImportItems]     = useState([]); // [{propositionId, structureId, checked}]

  // Report
  const [reliquats, setReliquats]         = useState([]);
  const [reliquatChecked, setReliquatChecked] = useState({});

  const flash = (msg, isError = false) => {
    if (isError) setError(msg); else setSuccess(msg);
    setTimeout(() => { setError(''); setSuccess(''); }, 4000);
  };

  const fetchProgrammes = useCallback(() => {
    setLoading(true);
    axios.get('/api/programmes').then(r => setProgrammes(r.data)).finally(() => setLoading(false));
  }, []);

  const fetchSelected = useCallback((id) => {
    axios.get(`/api/programmes/${id}`).then(r => setSelected(r.data));
  }, []);

  useEffect(() => {
    fetchProgrammes();
    axios.get('/api/structures').then(r => setStructures(r.data));
  }, [fetchProgrammes]);

  /* ── Créer programme ── */
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/programmes', { annee: Number(createForm.annee), nom: createForm.nom });
      setShowCreate(false);
      flash('Programme créé avec succès');
      fetchProgrammes();
      fetchSelected(res.data.id);
    } catch (err) { flash(err.response?.data?.error || 'Erreur création', true); }
  };

  /* ── Valider programme ── */
  const handleValider = async () => {
    try {
      await axios.put(`/api/programmes/${selected.id}/valider`);
      flash('Programme validé');
      fetchSelected(selected.id);
      fetchProgrammes();
    } catch (err) { flash(err.response?.data?.error || 'Erreur', true); }
  };

  /* ── Budget ── */
  const handleBudget = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/programmes/${selected.id}/budget`, {
        montantPropose: Number(budgetForm.montantPropose),
        montantValide:  Number(budgetForm.montantValide),
      });
      setShowBudget(false);
      flash('Budget enregistré');
      fetchSelected(selected.id);
    } catch (err) { flash(err.response?.data?.error || 'Erreur budget', true); }
  };

  /* ── Ouvrir import ── */
  const openImport = async () => {
    const res = await axios.get('/api/programmes/besoins-disponibles');
    setBesoinsDispos(res.data);
    setImportItems(res.data.map(b => ({ propositionId: b.id, structureId: '', checked: false })));
    setShowImport(true);
  };

  /* ── Importer besoins ── */
  const handleImport = async () => {
    const selection = importItems.filter(i => i.checked && i.structureId);
    if (!selection.length) return flash('Sélectionnez au moins un besoin avec sa structure', true);
    try {
      const res = await axios.post(`/api/programmes/${selected.id}/importer-besoins`, { propositions: selection });
      setShowImport(false);
      flash(res.data.message);
      fetchSelected(selected.id);
      fetchProgrammes();
    } catch (err) { flash(err.response?.data?.error || 'Erreur import', true); }
  };

  const toggleImportItem = (idx) => {
    setImportItems(prev => prev.map((item, i) => i === idx ? { ...item, checked: !item.checked } : item));
  };
  const setImportStructure = (idx, structureId) => {
    setImportItems(prev => prev.map((item, i) => i === idx ? { ...item, structureId } : item));
  };

  /* ── Report ── */
  const openReport = async () => {
    const res = await axios.get(`/api/programmes/reliquats/${selected.id}`);
    setReliquats(res.data);
    const init = {};
    res.data.forEach(p => { init[p.id] = false; });
    setReliquatChecked(init);
    setShowReport(true);
  };

  const handleReport = async () => {
    const projetIds = Object.entries(reliquatChecked).filter(([, v]) => v).map(([k]) => parseInt(k));
    if (!projetIds.length) return flash('Sélectionnez au moins un projet à reporter', true);
    try {
      const res = await axios.post(`/api/programmes/${selected.id}/report`, { projetIds });
      setShowReport(false);
      flash(res.data.message);
      fetchProgrammes();
    } catch (err) { flash(err.response?.data?.error || 'Erreur report', true); }
  };

  /* ── Helpers ── */
  const countByType = (projets) => {
    const c = { CABLAGE: 0, ACQUISITION: 0, DEPLOIEMENT: 0 };
    projets?.forEach(p => { if (c[p.typeProjet] !== undefined) c[p.typeProjet]++; });
    return c;
  };

  const fmtTND = (v) => v ? `${Number(v).toLocaleString('fr-FR')} TND` : '—';

  return (
    <div>
      <div className="page-header">
        <div><h1>Programmes annuels</h1><p>UC-B1/B2/B3 — Élaboration, budget et report</p></div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>＋ Nouveau programme</button>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error   && <div className="alert alert-error">⚠️ {error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: selected ? '300px 1fr' : '1fr', gap: 18 }}>

        {/* ── Liste ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {loading ? <div className="spinner" /> : programmes.length === 0 ? (
            <div className="card"><div className="empty-state"><div className="empty-state-icon">📅</div><p>Aucun programme</p></div></div>
          ) : programmes.map(prog => {
            const c = countByType(prog.projets);
            return (
              <div key={prog.id} className="card"
                style={{ cursor: 'pointer', marginBottom: 0, border: `2px solid ${selected?.id === prog.id ? '#0f3460' : '#e8ecf0'}` }}
                onClick={() => fetchSelected(prog.id)}>
                <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                  <div style={{ fontWeight: 700 }}>Programme {prog.annee}</div>
                  <span className={`badge ${STATUT_BADGE[prog.statut]}`}>{prog.statut.replace('_', ' ')}</span>
                </div>
                <div className="text-sm text-muted" style={{ marginBottom: 8 }}>{prog.nom}</div>
                <div className="flex gap-2 flex-wrap">
                  <span className="badge badge-hr">🔧 {c.CABLAGE}</span>
                  <span className="badge badge-hc">📦 {c.ACQUISITION}</span>
                  <span className="badge badge-eps">🚀 {c.DEPLOIEMENT}</span>
                </div>
                {prog.montantValide != null && (
                  <div className="text-sm text-muted mt-1">Budget : {fmtTND(prog.montantValide)}</div>
                )}
              </div>
            );
          })}
        </div>

        {/* ── Détail programme ── */}
        {selected && (
          <div>
            <div className="card" style={{ marginBottom: 14 }}>
              {/* Header */}
              <div className="flex items-center justify-between" style={{ marginBottom: 14 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 17 }}>Programme {selected.annee}</div>
                  <div className="text-sm text-muted">{selected.nom}</div>
                  <span className={`badge ${STATUT_BADGE[selected.statut]}`} style={{ marginTop: 4 }}>
                    {selected.statut?.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {selected.statut === 'EN_PREPARATION' && (
                    <>
                      <button className="btn btn-secondary btn-sm" onClick={openImport}>📥 Importer besoins</button>
                      <button className="btn btn-success btn-sm" onClick={handleValider}>✅ Valider</button>
                    </>
                  )}
                  <button className="btn btn-secondary btn-sm"
                    onClick={() => { setBudgetForm({ montantPropose: selected.montantPropose || '', montantValide: selected.montantValide || '' }); setShowBudget(true); }}>
                    💰 Budget
                  </button>
                  {selected.statut !== 'EN_PREPARATION' && (
                    <button className="btn btn-warning btn-sm" onClick={openReport}>🔄 Report N+1</button>
                  )}
                </div>
              </div>

              {/* Budget recap */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 16 }}>
                {[['Proposé', selected.montantPropose], ['Validé', selected.montantValide], ['Disponible', selected.montantDisponible]].map(([label, val]) => (
                  <div key={label} style={{ background: '#f6f8fb', borderRadius: 7, padding: '10px 12px', textAlign: 'center' }}>
                    <div className="text-muted text-sm">{label}</div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: '#0f3460' }}>{fmtTND(val)}</div>
                  </div>
                ))}
              </div>

              {/* Projets */}
              <div className="card-title">🏗️ Projets ({selected.projets?.length || 0})</div>
              {!selected.projets?.length ? (
                <div className="empty-state" style={{ padding: '24px 0' }}>
                  <div className="empty-state-icon">📥</div>
                  <p className="text-sm">Aucun projet. Cliquez sur "Importer besoins" pour commencer.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Type</th><th>Structure</th><th>Application</th><th>État</th><th>Statut</th><th>Budget</th></tr>
                    </thead>
                    <tbody>
                      {selected.projets.map(p => (
                        <tr key={p.id}>
                          <td><span className={`badge ${TYPE_BADGE[p.typeProjet]}`}>{p.typeProjet}</span></td>
                          <td className="text-sm">{p.structure?.nom}</td>
                          <td className="text-sm">{p.application || '—'}</td>
                          <td className="text-sm">{p.etatDeploiement || '—'}</td>
                          <td>
                            <span className={`badge badge-${p.statut?.toLowerCase().replace(/_/g, '-')}`} style={{ fontSize: 11 }}>
                              {p.statut?.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="text-sm">{p.budget?.montantPropose ? fmtTND(p.budget.montantPropose) : '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Modal : Créer programme ── */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">📅 Nouveau programme annuel</div>
              <button className="modal-close" onClick={() => setShowCreate(false)}>×</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Année *</label>
                  <input type="number" className="form-control" value={createForm.annee}
                    onChange={e => setCreateForm({ ...createForm, annee: e.target.value })} required min="2020" max="2035" />
                </div>
                <div className="form-group">
                  <label className="form-label">Nom *</label>
                  <input className="form-control" value={createForm.nom}
                    onChange={e => setCreateForm({ ...createForm, nom: e.target.value })} required placeholder="Programme Déploiement 2026" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal : Budget ── */}
      {showBudget && (
        <div className="modal-overlay" onClick={() => setShowBudget(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">💰 Enveloppe budgétaire — UC-B2</div>
              <button className="modal-close" onClick={() => setShowBudget(false)}>×</button>
            </div>
            <form onSubmit={handleBudget}>
              <div className="form-group">
                <label className="form-label">Montant proposé (TND) *</label>
                <input type="number" className="form-control" value={budgetForm.montantPropose}
                  onChange={e => setBudgetForm({ ...budgetForm, montantPropose: e.target.value })} required min="0" />
              </div>
              <div className="form-group">
                <label className="form-label">Montant validé (TND) *</label>
                <input type="number" className="form-control" value={budgetForm.montantValide}
                  onChange={e => setBudgetForm({ ...budgetForm, montantValide: e.target.value })} required min="0" />
              </div>
              <div className="alert alert-info">💡 Le montant disponible sera initialisé au montant validé automatiquement.</div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowBudget(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">💾 Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Modal : Importer besoins ── */}
      {showImport && (
        <div className="modal-overlay" onClick={() => setShowImport(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">📥 Importer besoins approuvés — UC-B1</div>
              <button className="modal-close" onClick={() => setShowImport(false)}>×</button>
            </div>
            {besoinsDispos.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">✅</div><p>Aucun besoin approuvé disponible à importer.</p></div>
            ) : (
              <>
                <p className="text-sm text-muted" style={{ marginBottom: 14 }}>
                  Pour chaque besoin sélectionné, 3 projets seront créés automatiquement : Câblage, Acquisition, Déploiement.
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 400, overflowY: 'auto' }}>
                  {besoinsDispos.map((b, idx) => (
                    <div key={b.id} style={{ border: `2px solid ${importItems[idx]?.checked ? '#0f3460' : '#e8ecf0'}`, borderRadius: 8, padding: '12px 14px' }}>
                      <div className="flex items-center gap-2" style={{ marginBottom: importItems[idx]?.checked ? 10 : 0 }}>
                        <input type="checkbox" checked={importItems[idx]?.checked || false}
                          onChange={() => toggleImportItem(idx)} style={{ width: 16, height: 16, cursor: 'pointer' }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{b.titre}</div>
                          <div className="text-sm text-muted">{b.typeBesoin} • Axe : {b.arbitrage?.axe?.nom || '—'}</div>
                        </div>
                      </div>
                      {importItems[idx]?.checked && (
                        <div className="form-group" style={{ marginBottom: 0, marginTop: 8 }}>
                          <label className="form-label">Structure sanitaire cible *</label>
                          <select className="form-control" value={importItems[idx]?.structureId || ''}
                            onChange={e => setImportStructure(idx, e.target.value)}>
                            <option value="">— Sélectionner une structure —</option>
                            {structures.map(s => (
                              <option key={s.id} value={s.id}>[{s.type}] {s.nom} — {s.region}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => setShowImport(false)}>Annuler</button>
                  <button className="btn btn-primary" onClick={handleImport}>
                    ✅ Importer ({importItems.filter(i => i.checked && i.structureId).length} besoin(s))
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Modal : Report N+1 ── */}
      {showReport && (
        <div className="modal-overlay" onClick={() => setShowReport(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">🔄 Report de programme — UC-B3</div>
              <button className="modal-close" onClick={() => setShowReport(false)}>×</button>
            </div>
            {reliquats.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">✅</div><p>Aucun projet reliquat à reporter.</p></div>
            ) : (
              <>
                <div className="alert alert-warning">⚠️ Les budgets ne sont PAS reportés automatiquement. Le nouvel exercice nécessitera une saisie budgétaire manuelle.</div>
                <p className="text-sm text-muted" style={{ marginBottom: 12 }}>Sélectionnez les projets à transférer vers le programme {selected.annee + 1} :</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 340, overflowY: 'auto' }}>
                  {reliquats.map(p => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: '1px solid #e8ecf0', borderRadius: 7 }}>
                      <input type="checkbox" checked={reliquatChecked[p.id] || false}
                        onChange={() => setReliquatChecked(prev => ({ ...prev, [p.id]: !prev[p.id] }))}
                        style={{ width: 16, height: 16, cursor: 'pointer' }} />
                      <span className={`badge ${TYPE_BADGE[p.typeProjet]}`}>{p.typeProjet}</span>
                      <span className="text-sm" style={{ flex: 1 }}>{p.structure?.nom}</span>
                      <span className={`badge badge-${p.statut?.toLowerCase().replace(/_/g, '-')}`} style={{ fontSize: 11 }}>{p.statut?.replace(/_/g, ' ')}</span>
                      {p.budget && <span className="text-sm text-muted">{Number(p.budget.montantDisponible || 0).toLocaleString('fr-FR')} TND dispo</span>}
                    </div>
                  ))}
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary" onClick={() => setShowReport(false)}>Annuler</button>
                  <button className="btn btn-primary" onClick={handleReport}>
                    🔄 Reporter ({Object.values(reliquatChecked).filter(Boolean).length} projets) → {selected.annee + 1}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
