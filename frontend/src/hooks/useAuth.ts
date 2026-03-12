// useAuth hook - authentication state management için
import { useState, useEffect, useCallback } from 'react';
import { initKeycloak, getUserInfo, logout, hasRole, hasAnyRole } from '../services/authService';
import { KeycloakUser } from '../types';

// Hook return tipi
interface UseAuthReturn {
  user: KeycloakUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  refreshUser: () => Promise<void>;
}

// useAuth hook - authentication state'ini yönetir
export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<KeycloakUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Kullanıcı bilgisini yenile
  const refreshUser = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Keycloak'ı başlat
      await initKeycloak();
      
      // Kullanıcı bilgisini al
      const userInfo = getUserInfo();
      setUser(userInfo);
      setIsAuthenticated(userInfo !== null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Authentication failed';
      setError(errorMessage);
      console.error('❌ Auth initialization error:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Component mount olduğunda auth'ı başlat
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login fonksiyonu
  const handleLogin = useCallback(async () => {
    try {
      setError(null);
      const keycloak = await initKeycloak();
      await keycloak.login({
        redirectUri: `${window.location.origin}/dashboard`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed';
      setError(errorMessage);
      console.error('❌ Login error:', err);
    }
  }, []);

  // Logout fonksiyonu
  const handleLogout = useCallback(async () => {
    try {
      setError(null);
      await logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Logout failed';
      setError(errorMessage);
      console.error('❌ Logout error:', err);
    }
  }, []);

  // Role kontrol fonksiyonları
  const checkRole = useCallback((role: string): boolean => {
    return hasRole(role);
  }, []);

  const checkAnyRole = useCallback((roles: string[]): boolean => {
    return hasAnyRole(roles);
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    error,
    login: handleLogin,
    logout: handleLogout,
    hasRole: checkRole,
    hasAnyRole: checkAnyRole,
    refreshUser,
  };
};

export default useAuth;
