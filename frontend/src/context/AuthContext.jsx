import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('gonullu');
    return saved ? JSON.parse(saved) : null;
  });

  const girisYap = (token, gonullu) => {
    localStorage.setItem('token', token);
    localStorage.setItem('gonullu', JSON.stringify(gonullu));
    setUser(gonullu);
  };

  const cikisYap = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('gonullu');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, girisYap, cikisYap }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);