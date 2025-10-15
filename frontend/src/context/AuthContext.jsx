import { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Asumsikan token valid jika ada (untuk tugas ini)
      // Di aplikasi nyata: lakukan API call ke '/api/user' untuk verifikasi
      setUser({ username: 'Project Manager' }); 
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await api.post('/login', { username, password });
      const { token } = response.data;

      localStorage.setItem('token', token);
      setUser({ username });
      return true;
    } catch (error) {
      // Menangkap pesan error dari backend
      throw new Error(error.response?.data?.message || 'Login gagal. Cek kredensial Anda.');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};