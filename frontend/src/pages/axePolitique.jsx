import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function axePolitique() {
  const [axes, setAxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({
    nom: '', description: '', priorite: 1, documentsAssocies: '',
    planification: { dureeAnnees: 3, niveauFinal: 100, annee1: 20, annee2: 60, annee3: 100, annee4: '', annee5: '' },
    kpi: { nom: '', logicielAssocie: '', moduleLogiciel: '', typeIndicateur: 'Taux', mecanismeCalcul: '', mesure: 100 },
  });

  const fetchData = () => {
    setLoading(true);
    axios.get('/api/axes').then(r => setAxes(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const validateTrajectoire = () => {
    const { dureeAnnees, niveauFinal, annee1, annee2, annee3, annee4, annee5 } = form.planification;
    const vals = [annee1, annee2, annee3, annee4, annee5].slice(0, dureeAnnees).map(Number);
    if (vals[vals.length - 1] !== Number(niveauFinal)) {
      return `L'objectif de la dernière année (${vals[vals.length - 1]}%) doit égaler le niveau final (${niveauFinal}%)`;
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const trajErr = validateTrajectoire();
    if (trajErr) return setError(trajErr);
    try {
      await axios.post('/api/axes', {
        nom: form.nom,
        description: form.description,
        priorite: Number(form.priorite),
        documentsAssocies: form.documentsAssocies,
        planification: {
          dureeAnnees: Number(form.planification.dureeAnnees),
          niveauFinal: Number(form.planification.niveauFinal),
          annee1: Number(form.planification.annee1),
          annee2: Number(form.planification.annee2),
          annee3: Number(form.planification.annee3),
          annee4: form.planification.annee4 ? Number(form.planification.annee4) : undefined,
          annee5: form.planification.annee5 ? Number(form.planification.annee5) : undefined,
        },
        kpi: form.kpi.nom ? { ...form.kpi, mesure: Number(form.kpi.mesure) } : undefined,
      });
      setSuccess('Axe politique créé avec succès');
      setShowModal(false);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet axe politique ?')) return;
    try {
      await axios.delete(`/api/axes/${id}`);
      setSuccess('Axe supprimé');
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur suppression');
    }
  };

  const setPlan = (field, val) => setForm(f => ({ ...f, planification: { ...f.planification, [field]: val } }));
  const setKpi = (field, val) => setForm(f => ({ ...f, kpi: { ...f.kpi, [field]: val } }));

  const duree = Number(form.planification.dureeAnnees);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Axes Politiques</h1>
          <p>UC-A3 — Définir les axes stratégiques et trajectoires pluriannuelles</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setError(''); setShowModal(true); }}>＋ Créer un axe</button>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error && !showModal && <div className="alert alert-error">⚠️ {error}</div>}

      {loading ? <div className="spinner" /> : axes.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="empty-state-icon">🎯</div><p>Aucun axe politique défini</p></div></div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
          {axes.map(axe => {
            const plan = axe.planifications?.[0];
            const annees = plan ? [plan.annee1, plan.annee2, plan.annee3, plan.annee4, plan.annee5].filter(Boolean) : [];
            return (
              <div className="card" key={axe.id} style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{axe.nom}</div>
                    <span className="badge badge-en_preparation" style={{ marginTop: 4 }}>Priorité {axe.priorite}</span>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(axe.id)}>🗑️</button>
                </div>
                <p className="text-sm text-muted" style={{ marginBottom: 12 }}>{axe.description}</p>

                {plan && (
                  <div style={{ background: '#f6f8fb', borderRadius: 7, padding: '10px 12px', marginBottom: 10 }}>
                    <div className="text-sm font-bold" style={{ marginBottom: 8 }}>📈 Trajectoire {plan.dureeAnnees} ans → {plan.niveauFinal}%</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {annees.map((val, i) => (
                        <div key={i} style={{ flex: 1, textAlign: 'center' }}>
                          <div className="progress-bar" style={{ marginBottom: 3 }}>
                            <div className="progress-fill" style={{ width: `${val}%` }} />
                          </div>
                          <div className="text-sm text-muted">A{i + 1}: {val}%</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {axe.kpis?.length > 0 && (
                  <div className="text-sm">
                    <span style={{ fontWeight: 600 }}>KPIs: </span>
                    {axe.kpis.map(k => <span key={k.id} style={{ background: '#e3f2fd', color: '#1565c0', borderRadius: 4, padding: '2px 7px', marginRight: 4, fontSize: 11.5 }}>{k.nom}</span>)}
                  </div>
                )}

                <div className="text-sm text-muted mt-2">
                  {axe.projets?.length || 0} projets • {axe.kpis?.length || 0} KPIs
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">🎯 Créer un axe politique</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">⚠️ {error}</div>}
            <form onSubmit={handleSubmit}>
              {/* Infos axe */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Nom de l'axe *</label>
                  <input className="form-control" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required placeholder="Ex: Zéro Papier" />
                </div>
                <div className="form-group">
                  <label className="form-label">Priorité stratégique *</label>
                  <select className="form-control" value={form.priorite} onChange={e => setForm({ ...form, priorite: e.target.value })}>
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>Priorité {n}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
              </div>

              {/* Trajectoire */}
              <div style={{ background: '#f6f8fb', borderRadius: 8, padding: '14px 16px', marginBottom: 16 }}>
                <div className="font-bold text-sm" style={{ marginBottom: 12 }}>📈 Trajectoire pluriannuelle</div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Durée (3 à 5 ans) *</label>
                    <select className="form-control" value={form.planification.dureeAnnees} onChange={e => setPlan('dureeAnnees', e.target.value)}>
                      {[3, 4, 5].map(n => <option key={n} value={n}>{n} ans</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Niveau final (%) *</label>
                    <input type="number" className="form-control" value={form.planification.niveauFinal} onChange={e => setPlan('niveauFinal', e.target.value)} min="1" max="100" />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: `repeat(${duree}, 1fr)`, gap: 10 }}>
                  {['annee1', 'annee2', 'annee3', 'annee4', 'annee5'].slice(0, duree).map((field, i) => (
                    <div className="form-group" key={field}>
                      <label className="form-label">Année {i + 1} (%)</label>
                      <input type="number" className="form-control" value={form.planification[field]}
                        onChange={e => setPlan(field, e.target.value)} min="0" max="100" />
                    </div>
                  ))}
                </div>
              </div>

              {/* KPI */}
              <div style={{ background: '#f0f4ff', borderRadius: 8, padding: '14px 16px', marginBottom: 16 }}>
                <div className="font-bold text-sm" style={{ marginBottom: 12 }}>📊 KPI (optionnel)</div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Nom du KPI</label>
                    <input className="form-control" value={form.kpi.nom} onChange={e => setKpi('nom', e.target.value)} placeholder="Ex: Taux déploiement DMI" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Type indicateur</label>
                    <select className="form-control" value={form.kpi.typeIndicateur} onChange={e => setKpi('typeIndicateur', e.target.value)}>
                      {['Taux', 'Couverture', 'Nombre', 'Pourcentage'].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Logiciel associé</label>
                    <input className="form-control" value={form.kpi.logicielAssocie} onChange={e => setKpi('logicielAssocie', e.target.value)} placeholder="Ex: DMI, Lab_Santelab" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Module logiciel</label>
                    <input className="form-control" value={form.kpi.moduleLogiciel} onChange={e => setKpi('moduleLogiciel', e.target.value)} placeholder="Ex: Dossier Patient" />
                  </div>
                </div>
                {form.kpi.nom && (
                  <div className="form-group">
                    <label className="form-label">Mécanisme de calcul</label>
                    <input className="form-control" value={form.kpi.mecanismeCalcul} onChange={e => setKpi('mecanismeCalcul', e.target.value)} placeholder="Ex: Structures déployées / Total" />
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">✅ Créer l'axe</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
