import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';


export default function Register() {

    const [form, setForm] = useState({ nom: '', prenom: '', email: '', motDePasse: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();


    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(form.nom, form.prenom, form.email, form.motDePasse);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.error || 'Erreur de connexion');
            console.log('register failed !');
        } finally {
            setLoading(false);
        }
    };

  const loginPage = () => {
    navigate('/login')
  }


    return (
        <div className="auth-container">
            <div className="auth-box">
                <div>
                    <button onClick={loginPage} className="btn btn-secondary"
                        style={{ backgroundColor: '#8027F5', color: 'white', width: '100%', justifyContent: 'center', padding: '11px' }} disabled={loading}>
                       <b> {'🔐 Login'}</b>
                    </button>

                </div>
                <div className="auth-logo">
                    <h1>🏥 Digitalisation Santé</h1>
                    <p>Système de Gestion des Programmes de Digitalisation des Structures Sanitaires</p>
                </div>

                {error && <div className="alert alert-error">⚠️ {error}</div>}
                <form onSubmit={handleRegister}>

                    <div className="form-group">
                        <label className="form-label">Nom</label>
                        <input className="form-control" type="text" placeholder="Ali"
                            value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Prenom</label>
                        <input className="form-control" type="text"
                            value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required />
                    </div>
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
                        {loading ? '⏳ Connexion...' : '🔐 S\'enregistrer'}
                    </button>
                </form>

            </div>
        </div>
    );
}