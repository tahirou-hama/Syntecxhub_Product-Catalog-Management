import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import AuthContext from './auth-context';
import authService from '../services/authService';

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the user's session when the application loads.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await authService.getMe();
        setUser(response.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Authenticate an existing user.
  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    setUser(response.user);
    return response;
  }, []);

  // Register a new user.
  const register = useCallback(async (userData) => {
    const response = await authService.register(userData);
    setUser(response.user);
    return response;
  }, []);

  // End the current session.
  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
