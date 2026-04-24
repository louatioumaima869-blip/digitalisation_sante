import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const STATUT_BADGE = {
  SOUMIS: 'badge-soumis', APPROUVE: 'badge-approuve',
  REJETE: 'badge-rejete', EN_ETUDE: 'badge-en_etude',
};

const TYPE_BESOINS = ['Déploiement logiciel', 'Infrastructure', 'Formation', 'Acquisition matériel', 'Maintenance', 'Autre'];

export default function Propositions() {
  const { user } = useAuth();
  const [propositions, setPropositions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [form, setForm] = useState({ titre: '', description: '', typeBesoin: '', structuresImpliquees: '', avantagesEscomptes: '' });

  const canCreate = ['CORRESPONDANT_INFORMATIQUE', 'ADMINISTRATEUR_CENTRAL'].includes(user?.role);

  const fetchData = () => {
    setLoading(true);
    axios.get('/api/propositions').then(r => setPropositions(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditItem(null);
    setForm({ titre: '', description: '', typeBesoin: '', structuresImpliquees: '', avantagesEscomptes: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditItem(p);
    setForm({ titre: p.titre, description: p.description, typeBesoin: p.typeBesoin, structuresImpliquees: p.structuresImpliquees || '', avantagesEscomptes: p.avantagesEscomptes || '' });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editItem) {
        await axios.put(`/api/propositions/${editItem.id}`, form);
        setSuccess('Proposition modifiée avec succès');
      } else {
        await axios.post('/api/propositions', form);
        setSuccess('Proposition créée avec succès');
      }
      setShowModal(false);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur');
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/api/propositions/${id}`);
      setDeleteConfirm(null);
      setSuccess('Proposition supprimée');
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur suppression');
      setDeleteConfirm(null);
    }
  };

  const isReadOnly = (p) => p.statut !== 'SOUMIS' || p.auteurId !== user?.id;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Propositions de besoins</h1>
          <p>UC-A1 — Saisir et gérer les propositions</p>
        </div>
        {canCreate && <button className="btn btn-primary" onClick={openCreate}>＋ Nouvelle proposition</button>}
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error && !showModal && <div className="alert alert-error">⚠️ {error}</div>}

      <div className="card">
        {loading ? <div className="spinner" /> : propositions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <p>Aucune proposition trouvée</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Titre</th><th>Type de besoin</th><th>Auteur</th><th>Statut</th><th>Date</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {propositions.map(p => (
                  <tr key={p.id}>
                    <td className="text-muted text-sm">{p.id}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{p.titre}</div>
                      <div className="text-sm text-muted">{p.description?.substring(0, 60)}...</div>
                    </td>
                    <td className="text-sm">{p.typeBesoin}</td>
                    <td className="text-sm">{p.auteur?.prenom} {p.auteur?.nom}</td>
                    <td><span className={`badge ${STATUT_BADGE[p.statut]}`}>{p.statut}</span></td>
                    <td className="text-sm text-muted">{new Date(p.dateCreation).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <div className="flex gap-2">
                        {!isReadOnly(p) && (
                          <>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>✏️</button>
                            <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm(p)}>🗑️</button>
                          </>
                        )}
                        {isReadOnly(p) && <span className="text-sm text-muted">Lecture seule</span>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Création/Édition */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editItem ? '✏️ Modifier la proposition' : '➕ Nouvelle proposition'}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">⚠️ {error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Titre *</label>
                <input className="form-control" value={form.titre} onChange={e => setForm({ ...form, titre: e.target.value })} required placeholder="Titre de la proposition" />
              </div>
              <div className="form-group">
                <label className="form-label">Type de besoin *</label>
                <select className="form-control" value={form.typeBesoin} onChange={e => setForm({ ...form, typeBesoin: e.target.value })} required>
                  <option value="">— Sélectionner —</option>
                  {TYPE_BESOINS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-control" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required placeholder="Description détaillée du besoin" />
              </div>
              <div className="form-group">
                <label className="form-label">Structures impliquées</label>
                <input className="form-control" value={form.structuresImpliquees} onChange={e => setForm({ ...form, structuresImpliquees: e.target.value })} placeholder="Ex: HR BEJA, HC MAKTHAR" />
              </div>
              <div className="form-group">
                <label className="form-label">Avantages escomptés</label>
                <textarea className="form-control" value={form.avantagesEscomptes} onChange={e => setForm({ ...form, avantagesEscomptes: e.target.value })} placeholder="Bénéfices attendus" />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{editItem ? '💾 Modifier' : '✅ Soumettre'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Suppression */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <div className="modal-title">🗑️ Confirmer la suppression</div>
            </div>
            <p>Voulez-vous vraiment supprimer la proposition <strong>"{deleteConfirm.titre}"</strong> ?</p>
            <p className="text-sm text-muted mt-1">Cette action est irréversible.</p>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Annuler</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>🗑️ Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
