import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', motDePasse: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.motDePasse);
      console.log('dashboard logged')
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur de connexion');
      console.log('dashboard crashed !')
    } finally {
      setLoading(false);
    }
  };

  const demoAccounts = [
    { email: 'admin@sante.tn', role: 'Administrateur Central' },
    { email: 'decideur@sante.tn', role: 'Décideur' },
    { email: 'correspondant@sante.tn', role: 'Correspondant IT' },
    { email: 'chef@sante.tn', role: 'Chef de Projet' },
    { email: ' gestionnairedeprogramme@sante.tn', role: 'gestionnaire de programme'},
    { email:'gestionnairefinanciere@sante.tn' , role: 'gestionnaire financiere'},
    { email: 'responsableCims@sante.tn' , role: 'responsable  7U'}
  ];

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="auth-logo">
          <h1>🏥 Digitalisation Santé</h1>
          <p>Système de Gestion des Programmes de Digitalisation des Structures Sanitaires</p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Adresse email</label>
            <input className="form-control" type="email" placeholder="email@sante.tn"
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input className="form-control" type="password" placeholder="••••••••"
              value={form.motDePasse} onChange={e => setForm({ ...form, motDePasse: e.target.value })} required />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px' }} disabled={loading}>
            {loading ? '⏳ Connexion...' : '🔐 Se connecter'}
          </button>
        </form>

        <div style={{ marginTop: 22, borderTop: '1px solid #eee', paddingTop: 16 }}>
          <p className="text-muted text-sm" style={{ marginBottom: 10 }}>Comptes de démonstration (mot de passe: <strong>password123</strong>)</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {demoAccounts.map(acc => (
              <button key={acc.email} className="btn btn-secondary btn-sm"
                style={{ justifyContent: 'space-between' }}
                onClick={() => setForm({ email: acc.email, motDePasse: 'password123' })}>
                <span>{acc.email}</span>
                <span className="text-muted">{acc.role}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
