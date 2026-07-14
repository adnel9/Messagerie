import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL

const Field = ({ label, error, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <label className="label">{label}</label>
    {children}
    {error && <p className="error-text">{error}</p>}
  </div>
);

const RegistrationForm = ({ setlogEmail, onSuccess }) => {
  const [name, setName] = useState('');
  const [regemail, regsetEmail] = useState('');
  const [regpassword, regsetPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [loading, setLoading] = useState(false);

  const validateName = (value) => {
    const isValid = value.trim().length > 0;
    setNameError(isValid ? '' : 'Le nom est requis');
    return isValid;
  };

  const validateEmail = (email) => {
    const isValid = /\S+@\S+\.\S+/.test(email);
    setEmailError(isValid ? '' : 'Adresse email invalide');
    return isValid;
  };

  const validatePassword = (password) => {
    const isValid = /^(?=.*[\d])(?=.*[A-Z])(?=.*[a-z])(?=.*[!@#$%^&*])[\w!@#$%^&*]{8,}$/.test(password);
    setPasswordError(isValid ? '' : '8+ caractères, majuscule, chiffre et caractère spécial (!@#$%^&*)');
    return isValid;
  };

  const validateConfirmPassword = (value) => {
    const isValid = regpassword === value;
    setConfirmPasswordError(isValid ? '' : 'Les mots de passe ne correspondent pas');
    return isValid;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const isNameValid = validateName(name);
    const isEmailValid = validateEmail(regemail);
    const isPasswordValid = validatePassword(regpassword);
    const isConfirmPasswordValid = validateConfirmPassword(confirmPassword);
    if (!isNameValid || !isEmailValid || !isPasswordValid || !isConfirmPasswordValid) return;

    setLoading(true);
    setRegisterError('');
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: regemail, password: regpassword }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur lors de l\'enregistrement');
      }
      setlogEmail(regemail);
      setName(''); regsetEmail(''); regsetPassword(''); setConfirmPassword('');
      setSuccessMessage('Compte créé ! Vous pouvez maintenant vous connecter.');
      setTimeout(() => { setSuccessMessage(''); if (onSuccess) onSuccess(); }, 2000);
    } catch (err) {
      setRegisterError(err.message || 'Erreur lors de l\'enregistrement. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Field label="Nom" error={nameError}>
        <input
          type="text"
          value={name}
          onChange={e => { setName(e.target.value); validateName(e.target.value); }}
          placeholder="Votre nom"
          className="field"
        />
      </Field>
      <Field label="Email" error={emailError}>
        <input
          type="email"
          value={regemail}
          onChange={e => { regsetEmail(e.target.value); validateEmail(e.target.value); }}
          placeholder="exemple@email.com"
          className="field"
        />
      </Field>
      <Field label="Mot de passe" error={passwordError}>
        <input
          type="password"
          value={regpassword}
          onChange={e => { regsetPassword(e.target.value); validatePassword(e.target.value); }}
          placeholder="••••••••"
          className="field"
        />
      </Field>
      <Field label="Confirmer le mot de passe" error={confirmPasswordError}>
        <input
          type="password"
          value={confirmPassword}
          onChange={e => { setConfirmPassword(e.target.value); validateConfirmPassword(e.target.value); }}
          placeholder="••••••••"
          className="field"
          data-testid="register-btn"
        />
      </Field>
      {registerError && <p className="error-text">{registerError}</p>}
      {successMessage && <p className="success-text">{successMessage}</p>}
      <button
        type="submit"
        disabled={loading}
        className="btn-copper"
        style={{ marginTop: 4 }}
        data-testid="register-submit"
      >
        {loading ? 'Création…' : 'Créer mon compte'}
      </button>
    </form>
  );
};

export default RegistrationForm;
