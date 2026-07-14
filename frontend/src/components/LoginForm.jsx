import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL

const LoginForm = ({ logemail, setlogEmail }) => {
  const [logpassword, setlogPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!logemail || !logpassword) {
      setError('Veuillez remplir tous les champs.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: logemail, password: logpassword }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur de connexion');
      }
      const data = await response.json();
      login(data.token, data.user);
    } catch {
      setError('Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label className="label">Email</label>
        <input
          type="email"
          value={logemail}
          onChange={e => setlogEmail(e.target.value)}
          placeholder="exemple@email.com"
          autoComplete="email"
          className="field"
          data-testid="login-email"
          aria-label="Adresse email"
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <label className="label">Mot de passe</label>
        <input
          type="password"
          value={logpassword}
          onChange={e => setlogPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          className="field"
          data-testid="login-password"
          aria-label="Mot de passe"
        />
      </div>
      {error && <p className="error-text" role="alert">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn-copper"
        style={{ marginTop: 4 }}
        data-testid="login-btn"
      >
        {loading ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  );
};

export default LoginForm;
