import { useState } from 'react';
import LoginForm from './components/LoginForm';
import RegistrationForm from './components/RegistrationForm';
import { useAuth } from './contexts/AuthContext';
import Welcome from './components/Welcome';

function App() {
  const { token } = useAuth();
  const [logemail, setlogEmail] = useState('');
  const [showRegister, setShowRegister] = useState(false);

  if (token) return <Welcome />;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, background: 'var(--coal)' }}>
      {/* Brand */}
      <div className="fade-in" style={{ marginBottom: 40, textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center', marginBottom: 8 }}>
          <div style={{ width: 2, height: 28, background: 'var(--copper)', flexShrink: 0 }} />
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 30, fontWeight: 300, color: 'var(--text-primary)', letterSpacing: '-0.02em', fontStyle: 'italic' }}>
            Messagerie
          </h1>
        </div>
        <p style={{ fontFamily: 'DM Mono, monospace', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          discussions en temps réel
        </p>
      </div>

      {/* Card */}
      <div className="fade-in" style={{ width: '100%', maxWidth: 384, background: 'var(--coal-3)', border: '1px solid var(--coal-4)', borderRadius: 3, overflow: 'hidden', animationDelay: '0.08s' }}>
        <div style={{ height: 2, background: 'linear-gradient(90deg, var(--copper) 0%, transparent 100%)' }} />

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--coal-4)' }}>
          {[{ label: 'Connexion', idx: 0 }, { label: 'Inscription', idx: 1 }].map(({ label, idx }) => {
            const active = idx === 0 ? !showRegister : showRegister;
            return (
              <button
                key={label}
                onClick={() => setShowRegister(idx === 1)}
                style={{
                  flex: 1, padding: '14px 0',
                  fontFamily: 'DM Mono, monospace', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase',
                  color: active ? 'var(--copper)' : 'var(--text-muted)',
                  background: 'none',
                  borderTop: 'none', borderLeft: 'none', borderRight: 'none',
                  borderBottom: active ? '1px solid var(--copper)' : '1px solid transparent',
                  marginBottom: -1, cursor: 'pointer', transition: 'color 0.15s',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div style={{ padding: '28px 24px 24px' }}>
          {!showRegister
            ? <LoginForm logemail={logemail} setlogEmail={setlogEmail} />
            : <RegistrationForm setlogEmail={setlogEmail} onSuccess={() => setShowRegister(false)} />
          }
        </div>
      </div>
    </div>
  );
}

export default App;
