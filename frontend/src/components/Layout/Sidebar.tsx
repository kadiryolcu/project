// Sidebar component - kurumsal dashboard yan navigasyonu
import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { 
  HomeIcon, 
  BookOpenIcon, 
  UsersIcon, 
  CogIcon,
  ChartBarIcon,
  DocumentTextIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { ROUTES } from '../../constants';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

// Navigation item tipi
interface NavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  roles?: string[];
  children?: NavItem[];
}

// Navigation items - kurumsal menu yapısı
const navigationItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: <HomeIcon className="h-5 w-5" />,
    path: ROUTES.DASHBOARD,
  },
  {
    id: 'books',
    label: 'Kitap Yönetimi',
    icon: <BookOpenIcon className="h-5 w-5" />,
    path: ROUTES.BOOKS,
  },
  {
    id: 'users',
    label: 'Kullanıcı Yönetimi',
    icon: <UsersIcon className="h-5 w-5" />,
    path: ROUTES.USERS,
    roles: ['admin', 'manager'], // Sadece admin ve manager'lar görebilir
  },
  {
    id: 'reports',
    label: 'Raporlar',
    icon: <ChartBarIcon className="h-5 w-5" />,
    path: '/reports',
    roles: ['admin', 'manager'],
  },
  {
    id: 'documents',
    label: 'Dokümanlar',
    icon: <DocumentTextIcon className="h-5 w-5" />,
    path: '/documents',
  },
  {
    id: 'settings',
    label: 'Ayarlar',
    icon: <CogIcon className="h-5 w-5" />,
    path: ROUTES.SETTINGS,
    roles: ['admin'], // Sadece admin görebilir
  },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { hasRole } = useAuth();
  const location = useLocation();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  // Kullanıcının rolüne göre navigation items'ı filtrele
  const filteredNavItems = navigationItems.filter(item => {
    if (!item.roles) return true; // Rol gerektirmiyorsa göster
    return item.roles.some(role => hasRole(role));
  });

  // Menu item'ı genişlet/küçült
  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev =>
      prev.includes(itemId)
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    );
  };

  // Aktif menu item'ı kontrol et
  const isActive = (path: string): boolean => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">C</span>
              </div>
              <span className="ml-3 text-lg font-semibold text-gray-900">
                Corporate App
              </span>
            </div>
            
            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 lg:hidden"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {filteredNavItems.map((item) => (
              <div key={item.id}>
                {/* Parent item */}
                <NavLink
                  to={item.path}
                  onClick={() => {
                    onClose(); // Mobile'da sidebar'ı kapat
                    if (item.children) {
                      toggleExpanded(item.id);
                    }
                  }}
                  className={`
                    flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200
                    ${isActive(item.path)
                      ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                    }
                  `}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  <span className="ml-3 flex-1 text-left">{item.label}</span>
                  {item.children && (
                    <svg
                      className={`
                        h-4 w-4 transform transition-transform duration-200
                        ${expandedItems.includes(item.id) ? 'rotate-90' : ''}
                      `}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  )}
                </NavLink>

                {/* Child items */}
                {item.children && expandedItems.includes(item.id) && (
                  <div className="mt-1 ml-4 space-y-1">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.id}
                        to={child.path}
                        onClick={onClose}
                        className={`
                          flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200
                          ${isActive(child.path)
                            ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                          }
                        `}
                      >
                        <span className="flex-shrink-0">{child.icon}</span>
                        <span className="ml-3 flex-1 text-left">{child.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="text-xs text-gray-500 text-center">
              <p>© 2024 Corporate App</p>
              <p>Tüm hakları saklıdır.</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
