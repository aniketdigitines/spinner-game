import { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const { data } = await api.get('/users/profile');
          setUser(data);
        } catch (error) {
          console.error('Auth check failed', error);
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = async (phone, password) => {
    try {
      const { data } = await api.post('/auth/login', { phone, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      setUser({ ...data, walletBalance: data.walletBalance }); // data includes partial user info
      // Fetch full profile to be sure
      const profileRes = await api.get('/users/profile');
      setUser(profileRes.data);
      toast.success('Welcome back!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return false;
    }
  };

  const register = async (phone, password, inviteCode) => {
    try {
      const { data } = await api.post('/auth/register', {
        phone,
        password,
        inviteCode,
      });
      localStorage.setItem('token', data.token);
      localStorage.setItem('userId', data.userId);
      // Fetch full profile to be sure
      const profileRes = await api.get('/users/profile');
      setUser(profileRes.data);
      toast.success('Registration successful! +50 Bonus');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    setUser(null);
    toast.success('Logged out');
  };

  const refreshProfile = async () => {
    try {
      const { data } = await api.get('/users/profile');
      setUser(data);
    } catch (error) {
      console.error(
        'Failed to refresh profile',
        error?.response?.data?.message || error.message,
      );
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, loading, refreshProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
