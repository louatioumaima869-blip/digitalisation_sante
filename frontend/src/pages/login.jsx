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
    console.log('here')
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.motDePasse);
      console.log('dashboard logged');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur de connexion');
      console.log('dashboard crashed !');
    } finally {
      setLoading(false);
    }
  };
  const registerPage = () => {
    navigate('/register')
  }


  return (
    <div className="auth-container">
      <div className="auth-box">
        <div>
          <button onClick={registerPage} className="btn btn-secondary"
            style={{ backgroundColor: '#8027F5', color: 'white', width: '100%', justifyContent: 'center', padding: '11px' }} disabled={loading}>
            {'👤Register'}
          </button>
        </div>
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


      </div>
    </div>
  );
}
