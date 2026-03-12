// Global TypeScript tipleri - kurumsal uygulama için
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdDate: string;
  updatedDate?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  publishYear?: number;
  description?: string;
  isActive: boolean;
  createdDate: string;
  updatedDate?: string;
}

// API Response tipleri
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  items: T[];
  index: number;
  size: number;
  count: number;
  pages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Form tipleri
export interface BookFormData {
  title: string;
  author: string;
  isbn: string;
  publishYear?: number;
  description?: string;
}

export interface LoginFormData {
  email: string;
  password: string;
}

// Keycloak tipleri
export interface KeycloakUser {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  enabled: boolean;
  emailVerified: boolean;
  attributes?: Record<string, string[]>;
}

export interface KeycloakToken {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  refresh_expires_in: number;
  scope: string;
}

// Dashboard tipleri
export interface DashboardStats {
  totalBooks: number;
  activeBooks: number;
  totalUsers: number;
  activeUsers: number;
  recentBooks: Book[];
  recentUsers: User[];
}

// Chart tipleri
export interface ChartData {
  name: string;
  value: number;
  color?: string;
}

export interface TimeSeriesData {
  date: string;
  books: number;
  users: number;
}

// Component props tipleri
export interface TableColumn<T> {
  key: keyof T;
  label: string;
  render?: (value: any, item: T) => React.ReactNode;
  sortable?: boolean;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export interface ToastConfig {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

// Navigation tipleri
export interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  children?: NavigationItem[];
  roles?: string[];
}

// Error tipleri
export interface ApiError {
  message: string;
  statusCode?: number;
  details?: any;
}

// Utility tipleri
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;
