import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [creator, setCreator] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .getMe()
      .then((res) => setCreator(res.creator))
      .catch(() => {
        setToken(null);
        setCreator(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const signInWithSession = (token, creatorData) => {
    setToken(token);
    setCreator(creatorData);
  };

  const logout = () => {
    setToken(null);
    setCreator(null);
  };

  const refreshCreator = async () => {
    const res = await api.getMe();
    setCreator(res.creator);
    return res.creator;
  };

  return (
    <AuthContext.Provider
      value={{
        creator,
        setCreator,
        loading,
        signInWithSession,
        logout,
        refreshCreator,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
