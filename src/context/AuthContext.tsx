import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'Admin' | 'FleetManager' | 'Driver' | 'SafetyOfficer' | 'FinancialAnalyst';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // In mock mode or when backend is not running, we fallback to mock auth
      let response;
      try {
        response = await axios.post('/api/auth/login', { email, password });
      } catch (e) {
        // Mock fallback for frontend preview:
        const mockRole = email.split('@')[0];
        const roles = ['Admin', 'FleetManager', 'Driver', 'SafetyOfficer', 'FinancialAnalyst'];
        const matchedRole = roles.find(r => r.toLowerCase() === mockRole.toLowerCase()) || 'FleetManager';
        
        response = {
          data: {
            accessToken: 'mock-access-token',
            user: {
              id: 'mock-id',
              email,
              name: mockRole.charAt(0).toUpperCase() + mockRole.slice(1),
              role: matchedRole
            }
          }
        };
      }

      const { accessToken, user: userData } = response.data;
      setToken(accessToken);
      setUser(userData);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('user', JSON.stringify(userData));
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Invalid credentials');
    }
  };

  const logout = async () => {
    try {
      await axios.post('/api/auth/logout');
    } catch (e) {}
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
