import { createContext, useState, useContext } from 'react';

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  const login = (token, user) => {
    setToken(token);
    setUser(user);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token: token || null, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Créez une fonction utilitaire pour utiliser plus facilement le contexte d'authentification
const useAuth = () => {
  const context = useContext(AuthContext);
  // Check if context is available (might be undefined during initial render)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// eslint-disable-next-line react-refresh/only-export-components
export { AuthProvider, useAuth };
