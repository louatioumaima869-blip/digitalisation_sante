import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// 🔥 IMPORTANT: backend URL
axios.defaults.baseURL = 'http://localhost:5001';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // ========================
  // CHECK TOKEN ON LOAD
  // ========================
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const res = await axios.get('/api/auth/me');
        console.log('me result :'+  JSON.stringify(res))
        setUser(res.data);
      } catch (err) {
        console.log("Token invalid:", err.response?.data || err.message);
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  // ========================
  // LOGIN FUNCTION
  // ========================
  const login = async (email, motDePasse) => {
    try {
      const res = await axios.post('/api/auth/login', {
        email,
        motDePasse,
      });

      const { token: t, user: u } = res.data;

      localStorage.setItem('token', t);
      axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;

      setToken(t);
      setUser(u);

      return u;
    } catch (err) {
      console.log("LOGIN ERROR:", err.response?.data || err.message);
      throw err;
    }
  };

  // ========================
  // LOGOUT
  // ========================
  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);