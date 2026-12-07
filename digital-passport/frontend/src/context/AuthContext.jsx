import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('dp_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [startupProfile, setStartupProfile] = useState(() => {
    const saved = localStorage.getItem('dp_startup');
    return saved ? JSON.parse(saved) : null;
  });

  const loginSession = (token, userData, startupData = null) => {
    localStorage.setItem('dp_token', token);
    localStorage.setItem('dp_user', JSON.stringify(userData));
    if (startupData) {
      localStorage.setItem('dp_startup', JSON.stringify(startupData));
    } else {
      localStorage.removeItem('dp_startup');
    }
    setUser(userData);
    setStartupProfile(startupData);
  };

  const logoutSession = () => {
    localStorage.removeItem('dp_token');
    localStorage.removeItem('dp_user');
    localStorage.removeItem('dp_startup');
    setUser(null);
    setStartupProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, startupProfile, setStartupProfile, loginSession, logoutSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
