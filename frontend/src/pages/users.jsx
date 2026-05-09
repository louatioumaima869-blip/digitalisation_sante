import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 'CORRESPONDANT_INFORMATIQUE', label: 'Correspondant Informatique' },
  { value: 'DECIDEUR', label: 'Décideur Stratégique' },
  { value: 'ADMINISTRATEUR_CENTRAL', label: 'Administrateur Central' },
  { value: 'CHEF_DE_PROJET', label: 'Chef de Projet' },
  { value: 'COORDINATEUR_REGIONAL', label: 'Coordinateur Régional' },
  { value: 'RESPONSABLE_mission', label: 'Responsable MISSION' },
  { value: 'GESTIONNAIRE_FINANCIERE', label: 'GESTIONNAIRE_FINANCIERE' },
  { value: 'GESTIONNAIRE_DE_PROGRAMME', label: 'GESTIONNAIRE_DE_PROGRAMME' },
  
];

const ROLE_BADGE = {
  CORRESPONDANT_INFORMATIQUE: 'badge-hc',
  DECIDEUR: 'badge-approuve',
  ADMINISTRATEUR_CENTRAL: 'badge-rejete',
  CHEF_DE_PROJET: 'badge-hr',
  COORDINATEUR_REGIONAL: 'badge-eps',
  RESPONSABLE_mission: 'badge-en_etude',
};

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', motDePasse: '', role: 'CORRESPONDANT_INFORMATIQUE' });

  const fetchData = () => {
    setLoading(true);
    axios.get('/api/users').then(r => setUsers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditItem(null);
    setForm({ nom: '', prenom: '', email: '', motDePasse: '', role: 'CORRESPONDANT_INFORMATIQUE' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (u) => {
    setEditItem(u);
    setForm({ nom: u.nom, prenom: u.prenom, email: u.email, motDePasse: '', role: u.role });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editItem) {
        await axios.put(`/api/users/${editItem.id}`, { nom: form.nom, prenom: form.prenom, role: form.role });
        setSuccess('Utilisateur modifié');
      } else {
        await axios.post('/api/users', form);
        setSuccess('Utilisateur créé');
      }
      setShowModal(false);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cet utilisateur ?')) return;
    try {
      await axios.delete(`/api/users/${id}`);
      setSuccess('Utilisateur supprimé');
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur suppression');
    }
  };

  const roleCounts = ROLES.map(r => ({
    ...r,
    count: users.filter(u => u.role === r.value).length,
  }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Gestion des utilisateurs</h1>
          <p>Administrateur Central — Gestion des accès et rôles</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>＋ Nouvel utilisateur</button>
      </div>

      {success && <div className="alert alert-success">✅ {success}</div>}
      {error && !showModal && <div className="alert alert-error">⚠️ {error}</div>}

      {/* Stats par rôle */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 18 }}>
        {roleCounts.slice(0, 6).map(r => (
          <div className="stat-card" key={r.value}>
            <span className={`badge ${ROLE_BADGE[r.value]}`} style={{ alignSelf: 'flex-start' }}>{r.count}</span>
            <div className="stat-label" style={{ marginTop: 6 }}>{r.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        {loading ? <div className="spinner" /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>#</th><th>Nom complet</th><th>Email</th><th>Rôle</th><th>Créé le</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ background: u.id === currentUser?.id ? '#f0f4ff' : '' }}>
                    <td className="text-muted text-sm">{u.id}</td>
                    <td>
                      <div className="flex items-center gap-2">
                        <div style={{ width: 32, height: 32, background: '#0f3460', color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
                          {u.prenom?.[0]}{u.nom?.[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{u.prenom} {u.nom}</div>
                          {u.id === currentUser?.id && <div className="text-sm text-muted">(vous)</div>}
                        </div>
                      </div>
                    </td>
                    <td className="text-sm">{u.email}</td>
                    <td><span className={`badge ${ROLE_BADGE[u.role]}`}>{ROLES.find(r => r.value === u.role)?.label || u.role}</span></td>
                    <td className="text-sm text-muted">{new Date(u.createdAt).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)}>✏️</button>
                        {u.id !== currentUser?.id && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>🗑️</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editItem ? '✏️ Modifier l\'utilisateur' : '👤 Nouvel utilisateur'}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            {error && <div className="alert alert-error">⚠️ {error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Prénom *</label>
                  <input className="form-control" value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Nom *</label>
                  <input className="form-control" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
                </div>
              </div>
              {!editItem && (
                <>
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mot de passe *</label>
                    <input type="password" className="form-control" value={form.motDePasse} onChange={e => setForm({ ...form, motDePasse: e.target.value })} required minLength={6} />
                  </div>
                </>
              )}
              <div className="form-group">
                <label className="form-label">Rôle *</label>
                <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">{editItem ? '💾 Modifier' : '✅ Créer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
