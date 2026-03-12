// Environment variables - kurumsal React uygulaması için

// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5278/api/v1';
export const API_VERSION = 'v1';

// Keycloak Configuration
export const KEYCLOAK_CONFIG = {
  url: process.env.REACT_APP_KEYCLOAK_URL || 'http://localhost:8080',
  realm: process.env.REACT_APP_KEYCLOAK_REALM || 'corporate-app',
  clientId: process.env.REACT_APP_KEYCLOAK_CLIENT_ID || 'corporate-app-frontend',
  onLoad: 'login-required' as const,
};

// Local storage anahtarları
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_INFO: 'user_info',
  THEME: 'theme',
  LANGUAGE: 'language',
};

// Sayfa yolları
export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  BOOKS: '/books',
  USERS: '/users',
  SETTINGS: '/settings',
  PROFILE: '/profile',
  NOT_FOUND: '/404',
};

// Durum mesajları
export const MESSAGES = {
  AUTH: {
    LOGIN_SUCCESS: 'Giriş başarılı',
    LOGIN_FAILED: 'Giriş başarısız',
    LOGOUT_SUCCESS: 'Çıkış yapıldı',
    TOKEN_EXPIRED: 'Oturum süreniz dolmuş, lütfen tekrar giriş yapın',
    ACCESS_DENIED: 'Bu sayfaya erişim yetkiniz yok',
  },
  BOOK: {
    CREATE_SUCCESS: 'Kitap başarıyla eklendi',
    UPDATE_SUCCESS: 'Kitap başarıyla güncellendi',
    DELETE_SUCCESS: 'Kitap başarıyla silindi',
    CREATE_FAILED: 'Kitap eklenemedi',
    UPDATE_FAILED: 'Kitap güncellenemedi',
    DELETE_FAILED: 'Kitap silinemedi',
    NOT_FOUND: 'Kitap bulunamadı',
  },
  USER: {
    CREATE_SUCCESS: 'Kullanıcı başarıyla eklendi',
    UPDATE_SUCCESS: 'Kullanıcı başarıyla güncellendi',
    DELETE_SUCCESS: 'Kullanıcı başarıyla silindi',
    CREATE_FAILED: 'Kullanıcı eklenemedi',
    UPDATE_FAILED: 'Kullanıcı güncellenemedi',
    DELETE_FAILED: 'Kullanıcı silinemedi',
    NOT_FOUND: 'Kullanıcı bulunamadı',
  },
  GENERAL: {
    SUCCESS: 'İşlem başarılı',
    ERROR: 'İşlem başarısız',
    LOADING: 'Yükleniyor...',
    NO_DATA: 'Veri bulunamadı',
    NETWORK_ERROR: 'Ağ hatası, lütfen bağlantınızı kontrol edin',
    UNEXPECTED_ERROR: 'Beklenmedik bir hata oluştu',
  },
};

// Form validasyon mesajları
export const VALIDATION_MESSAGES = {
  REQUIRED: 'Bu alan zorunludur',
  EMAIL: 'Geçerli bir e-posta adresi giriniz',
  MIN_LENGTH: (min: number) => `En az ${min} karakter olmalıdır`,
  MAX_LENGTH: (max: number) => `En fazla ${max} karakter olabilir`,
  PASSWORD_MIN: 'Şifre en az 8 karakter olmalıdır',
  PASSWORD_MATCH: 'Şifreler eşleşmiyor',
  ISBN_FORMAT: 'Geçerli bir ISBN numarası giriniz',
  YEAR_RANGE: (min: number, max: number) => `${min}-${max} aralığında bir yıl giriniz`,
};

// Sayfalama ayarları
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZES: [5, 10, 25, 50, 100],
  MAX_PAGE_SIZE: 100,
};

// Tema renkleri
export const COLORS = {
  PRIMARY: '#3b82f6',
  SECONDARY: '#64748b',
  SUCCESS: '#22c55e',
  WARNING: '#f59e0b',
  ERROR: '#ef4444',
  INFO: '#06b6d4',
};

// Zaman formatları
export const DATE_FORMATS = {
  DATE: 'DD.MM.YYYY',
  DATETIME: 'DD.MM.YYYY HH:mm',
  TIME: 'HH:mm:ss',
  ISO: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
};
