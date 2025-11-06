import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/auth';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState('dark');

  // Load session only once
  useEffect(() => {
    const initAuth = async () => {
      try {
        const savedUser = localStorage.getItem('user');
        const savedTheme = localStorage.getItem('theme') || 'dark';

        setTheme(savedTheme);

        if (savedUser) {
          setUser(JSON.parse(savedUser));

          // Verify session without triggering redirects in context
          try {
            await authService.verifyToken();
          } catch {
            logout(false); // silent logout without redirect loop
          }
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // ✅ login will NOT navigate — route will redirect in ProtectedRoute or component
  const login = async (credentials, userType = 'student') => {
    try {
      setLoading(true);

      let response =
        userType === 'admin'
          ? await authService.adminLogin(credentials.email, credentials.password)
          : await authService.studentLogin(credentials.email, credentials.password);

      const { user: userData, token } = response;

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('token', token);

      return { success: true, user: userData };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed'
      };
    } finally {
      setLoading(false);
    }
  };

  // ✅ logout without navigate (handled by components/routes instead)
  const logout = (shouldRedirect = true) => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const updateProfile = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        theme,
        login,
        logout,
        updateProfile,
        toggleTheme,
        isAuthenticated: !!user,
        role: user?.role,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
