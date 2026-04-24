import React, { useEffect, useState } from 'react';
import axios from 'axios';

const STATUT_BADGE = {
  EN_PREPARATION: 'badge-en_preparation',
  EN_ATTENTE_PREREQUIS: 'badge-en_etude',
  EN_COURS: 'badge-en_cours',
  TERMINE: 'badge-approuve',
  CLOTURE: 'badge-cloture',
  BLOQUE: 'badge-rejete',
  SUSPENDU: 'badge-rejete',
  REPORTE: 'badge-reporte',
  ABANDONNE: 'badge-cloture',
};

const TYPE_BADGE = {
  CABLAGE: 'badge-hr',
  ACQUISITION: 'badge-hc',
  DEPLOIEMENT: 'badge-eps',
};

const STATUTS = [
  'EN_PREPARATION',
  'EN_ATTENTE_PREREQUIS',
  'EN_COURS',
  'TERMINE',
  'CLOTURE',
  'BLOQUE',
];

export default function Projets() {
  const [projets, setProjets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [warning, setWarning] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatut, setFilterStatut] = useState('');

  const fetchData = () => {
    setLoading(true);
    const params = {};
    if (filterType) params.typeProjet = filterType;
    if (filterStatut) params.statut = filterStatut;

    axios
      .get('/api/projets', { params })
      .then((r) => setProjets(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, [filterType, filterStatut]);

  const handleStatutChange = async (projet, newStatut) => {
    setError('');
    setWarning('');

    try {
      const res = await axios.put(`/api/projets/${projet.id}/statut`, {
        statut: newStatut,
      });

      if (res.data.warning) setWarning(res.data.warning);
      else setSuccess(`Statut mis à jour : ${newStatut.replace(/_/g, ' ')}`);

      fetchData();

      if (selected?.id === projet.id) {
        axios.get(`/api/projets/${projet.id}`).then((r) => setSelected(r.data));
      }

      setTimeout(() => {
        setSuccess('');
        setWarning('');
      }, 4000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur changement statut');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Projets</h1>
          <p>UC-B4/B5 — Dépendances et suivi des projets</p>
        </div>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {warning && <div className="alert alert-warning">⚠️ {warning}</div>}
      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {/* Filtres */}
      <div className="card" style={{ padding: '14px 18px', marginBottom: 16 }}>
        <div className="flex gap-3 items-center">
          <select
            className="form-control"
            style={{ maxWidth: 180 }}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="">Tous les types</option>
            <option value="CABLAGE">Câblage</option>
            <option value="ACQUISITION">Acquisition</option>
            <option value="DEPLOIEMENT">Déploiement</option>
          </select>

          <select
            className="form-control"
            style={{ maxWidth: 200 }}
            value={filterStatut}
            onChange={(e) => setFilterStatut(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            {STATUTS.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <span className="text-sm text-muted">
            {projets.length} projet(s)
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: selected ? '1fr 420px' : '1fr',
          gap: 18,
        }}
      >
        <div className="card">
          {loading ? (
            <div className="spinner" />
          ) : projets.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🏗️</div>
              <p>Aucun projet</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Structure</th>
                    <th>Application</th>
                    <th>État</th>
                    <th>Statut</th>
                    <th>Dépendances</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projets.map((p) => (
                    <tr
                      key={p.id}
                      style={{
                        cursor: 'pointer',
                        background:
                          selected?.id === p.id ? '#f0f4ff' : '',
                      }}
                      onClick={() => setSelected(p)}
                    >
                      <td>
                        <span className={`badge ${TYPE_BADGE[p.typeProjet]}`}>
                          {p.typeProjet}
                        </span>
                      </td>

                      <td className="text-sm">{p.structure?.nom}</td>
                      <td className="text-sm">{p.application || '—'}</td>
                      <td className="text-sm">{p.etatDeploiement || '—'}</td>

                      <td>
                        <span
                          className={`badge ${
                            STATUT_BADGE[p.statut] || 'badge-cloture'
                          }`}
                        >
                          {p.statut?.replace(/_/g, ' ')}
                        </span>
                      </td>

                      <td className="text-sm">
                        {p.dependancesEnfant?.length > 0 && (
                          <span title="Dépend de">
                            🔒 {p.dependancesEnfant.length}
                          </span>
                        )}
                        {p.dependancesParent?.length > 0 && (
                          <span title="Bloque" style={{ marginLeft: 4 }}>
                            🔗 {p.dependancesParent.length}
                          </span>
                        )}
                      </td>

                      <td onClick={(e) => e.stopPropagation()}>
                        <select
                          className="form-control"
                          style={{
                            padding: '4px 8px',
                            fontSize: 12,
                            width: 140,
                          }}
                          value={p.statut}
                          onChange={(e) =>
                            handleStatutChange(p, e.target.value)
                          }
                        >
                          {STATUTS.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Détail projet */}
        {selected && (
          <div>
            <div className="card">
              <div className="modal-header" style={{ marginBottom: 14 }}>
                <div>
                  <div className="flex gap-2 items-center">
                    <span
                      className={`badge ${
                        TYPE_BADGE[selected.typeProjet]
                      }`}
                    >
                      {selected.typeProjet}
                    </span>

                    <span
                      className={`badge ${
                        STATUT_BADGE[selected.statut] || ''
                      }`}
                    >
                      {selected.statut?.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div style={{ fontWeight: 600, marginTop: 6 }}>
                    {selected.structure?.nom}
                  </div>
                </div>

                <button
                  className="modal-close"
                  onClick={() => setSelected(null)}
                >
                  ×
                </button>
              </div>

              {selected.application && (
                <div className="text-sm" style={{ marginBottom: 6 }}>
                  <strong>Application:</strong> {selected.application}
                </div>
              )}

              {selected.etatDeploiement && (
                <div className="text-sm" style={{ marginBottom: 6 }}>
                  <strong>État Excel:</strong>{' '}
                  {selected.etatDeploiement}
                </div>
              )}

              {selected.axe && (
                <div className="text-sm" style={{ marginBottom: 10 }}>
                  <strong>Axe:</strong> {selected.axe.nom}
                </div>
              )}

              {/* Dépendances */}
              {selected.dependancesEnfant?.length > 0 && (
                <div
                  style={{
                    background: '#fff3e0',
                    borderRadius: 7,
                    padding: '10px 12px',
                    marginBottom: 10,
                  }}
                >
                  <div
                    className="text-sm font-bold"
                    style={{ marginBottom: 6 }}
                  >
                    🔒 Prérequis
                  </div>

                  {selected.dependancesEnfant.map((d) => (
                    <div key={d.id} className="text-sm">
                      → {d.projetParent?.typeProjet}
                    </div>
                  ))}
                </div>
              )}

              {selected.dependancesParent?.length > 0 && (
                <div
                  style={{
                    background: '#e8f5e9',
                    borderRadius: 7,
                    padding: '10px 12px',
                    marginBottom: 10,
                  }}
                >
                  <div
                    className="text-sm font-bold"
                    style={{ marginBottom: 6 }}
                  >
                    🔗 Projets bloqués
                  </div>

                  {selected.dependancesParent.map((d) => (
                    <div key={d.id} className="text-sm">
                      → {d.projetEnfant?.typeProjet}
                    </div>
                  ))}
                </div>
              )}

              {/* Budget */}
              {selected.budget && (
                <div
                  style={{
                    background: '#f6f8fb',
                    borderRadius: 7,
                    padding: '10px 12px',
                  }}
                >
                  <div className="text-sm font-bold">💰 Budget</div>
                  <div className="text-sm">
                    Proposé:{' '}
                    {selected.budget.montantPropose?.toLocaleString(
                      'fr-FR'
                    )}{' '}
                    TND
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
