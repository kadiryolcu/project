// Authentication servisi - Keycloak ile JWT yönetimi
import Keycloak from 'keycloak-js';
import { KEYCLOAK_CONFIG, STORAGE_KEYS } from '../constants';
import { KeycloakUser } from '../types';

// Keycloak instance - singleton pattern
let keycloakInstance: any | null = null;

// Keycloak başlatma fonksiyonu
export const initKeycloak = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (keycloakInstance) {
      resolve(keycloakInstance);
      return;
    }

    const keycloak = new (Keycloak as any)({
      url: KEYCLOAK_CONFIG.url,
      realm: KEYCLOAK_CONFIG.realm,
      clientId: KEYCLOAK_CONFIG.clientId,
    });

    keycloak
      .init({
        onLoad: KEYCLOAK_CONFIG.onLoad,
        checkLoginIframe: false,
        pkceMethod: 'S256',
        silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        enableLogging: process.env.NODE_ENV === 'development',
      })
      .then((authenticated: boolean) => {
        keycloakInstance = keycloak;
        
        // Token'ları local storage'a kaydet
        if (authenticated && keycloak.token) {
          localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, keycloak.token);
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, keycloak.refreshToken || '');
          
          // Kullanıcı bilgisini kaydet
          const userInfo = keycloak.tokenParsed ? {
            id: keycloak.tokenParsed.sub,
            username: keycloak.tokenParsed.preferred_username,
            email: keycloak.tokenParsed.email,
            firstName: keycloak.tokenParsed.given_name,
            lastName: keycloak.tokenParsed.family_name,
            enabled: true,
            emailVerified: keycloak.tokenParsed.email_verified || false,
            attributes: keycloak.tokenParsed.attributes,
          } : null;
          
          if (userInfo) {
            localStorage.setItem(STORAGE_KEYS.USER_INFO, JSON.stringify(userInfo));
          }
        }
        
        console.log(`🔐 Keycloak initialized. Authenticated: ${authenticated}`);
        resolve(keycloak);
      })
      .catch((error: any) => {
        console.error('❌ Keycloak initialization failed:', error);
        reject(error);
      });
  });
};

// Keycloak instance'ını getir
export const getKeycloak = (): any | null => {
  return keycloakInstance;
};

// Login fonksiyonu
export const login = (): Promise<void> => {
  if (!keycloakInstance) {
    throw new Error('Keycloak not initialized');
  }
  
  return keycloakInstance.login({
    redirectUri: `${window.location.origin}/dashboard`,
  });
};

// Logout fonksiyonu
export const logout = (): Promise<void> => {
  if (!keycloakInstance) {
    throw new Error('Keycloak not initialized');
  }
  
  // Local storage'ı temizle
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER_INFO);
  
  return keycloakInstance.logout({
    redirectUri: `${window.location.origin}/login`,
  });
};

// Token refresh fonksiyonu
export const refreshToken = (): Promise<boolean> => {
  if (!keycloakInstance) {
    return Promise.reject(new Error('Keycloak not initialized'));
  }
  
  return keycloakInstance
    .updateToken(-1) // -1 means token will be refreshed if it expires within 1 second
    .then((refreshed: boolean) => {
      if (refreshed && keycloakInstance?.token) {
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, keycloakInstance.token);
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, keycloakInstance.refreshToken || '');
        return true;
      }
      return false;
    })
    .catch((error: any) => {
      console.error('❌ Token refresh failed:', error);
      return false;
    });
};

// Kullanıcı bilgilerini getir
export const getUserInfo = (): KeycloakUser | null => {
  try {
    const userInfo = localStorage.getItem(STORAGE_KEYS.USER_INFO);
    return userInfo ? JSON.parse(userInfo) : null;
  } catch (error) {
    console.error('❌ Error parsing user info:', error);
    return null;
  }
};

// Access token'ı getir
export const getAccessToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN) || keycloakInstance?.token || null;
};

// Refresh token'ı getir
export const getRefreshToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN) || keycloakInstance?.refreshToken || null;
};

// Kullanıcının authenticated olup olmadığını kontrol et
export const isAuthenticated = (): boolean => {
  const token = getAccessToken();
  if (!token) return false;
  
  try {
    // Token'ı parse et ve expiration'ı kontrol et
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp > currentTime;
  } catch (error) {
    console.error('❌ Error checking token expiration:', error);
    return false;
  }
};

// Kullanıcı rollerini getir
export const getUserRoles = (): string[] => {
  if (!keycloakInstance) return [];
  
  return keycloakInstance.tokenParsed?.realm_access?.roles || [];
};

// Kullanıcının belirli bir role sahip olup olmadığını kontrol et
export const hasRole = (role: string): boolean => {
  const roles = getUserRoles();
  return roles.includes(role);
};

// Kullanıcının belirli rollerden birine sahip olup olmadığını kontrol et
export const hasAnyRole = (roles: string[]): boolean => {
  const userRoles = getUserRoles();
  return roles.some(role => userRoles.includes(role));
};

// Token expiration'ı kontrol et
export const isTokenExpired = (): boolean => {
  if (!keycloakInstance?.token) return true;
  
  try {
    const payload = JSON.parse(atob(keycloakInstance.token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp <= currentTime;
  } catch (error) {
    console.error('❌ Error checking token expiration:', error);
    return true;
  }
};

// Token expiration zamanını getir (saniye cinsinden)
export const getTokenExpiration = (): number => {
  if (!keycloakInstance?.token) return 0;
  
  try {
    const payload = JSON.parse(atob(keycloakInstance.token.split('.')[1]));
    return payload.exp || 0;
  } catch (error) {
    console.error('❌ Error getting token expiration:', error);
    return 0;
  }
};

// Keycloak event listener'ları
export const setupKeycloakEventListeners = () => {
  if (!keycloakInstance) return;
  
  // Token refresh event'i
  keycloakInstance.onAuthRefreshSuccess = () => {
    console.log('✅ Token refreshed successfully');
    if (keycloakInstance?.token) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, keycloakInstance.token);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, keycloakInstance.refreshToken || '');
    }
  };
  
  // Token refresh error event'i
  keycloakInstance.onAuthRefreshError = () => {
    console.error('❌ Token refresh failed');
    // Logout yap ve login sayfasına yönlendir
    logout().catch(console.error);
  };
  
  // Auth success event'i
  keycloakInstance.onAuthSuccess = () => {
    console.log('✅ Authentication successful');
  };
  
  // Auth error event'i
  keycloakInstance.onAuthError = (error: any) => {
    console.error('❌ Authentication error:', error);
  };
  
  // Logout event'i
  keycloakInstance.onAuthLogout = () => {
    console.log('👋 User logged out');
    // Local storage'ı temizle
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_INFO);
  };
};
