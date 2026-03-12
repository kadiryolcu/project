// App.tsx - Ana uygulama component'i
import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import { initKeycloak, setupKeycloakEventListeners } from './services/authService';
import { useAuth } from './hooks/useAuth';

// Component'ler
import Login from './pages/Login';
import DashboardLayout from './components/Layout/DashboardLayout';
import Dashboard from './pages/Dashboard';

// React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: 1000,
      staleTime: 5 * 60 * 1000, // 5 dakika
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Protected route component'i
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="spinner h-8 w-8"></div>
        <span className="ml-3 text-gray-600">Yükleniyor...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public route component'i
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// App component'i
const App: React.FC = () => {
  const { isAuthenticated } = useAuth();

  // Keycloak'ı başlat
  React.useEffect(() => {
    const initializeApp = async () => {
      try {
        await initKeycloak();
        setupKeycloakEventListeners();
      } catch (error) {
        console.error('❌ Keycloak initialization failed:', error);
      }
    };

    initializeApp();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="App">
          {/* Toast container */}
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
            style={{ top: '70px' }}
          />

          {/* Routes */}
          <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
              <div className="spinner h-8 w-8"></div>
              <span className="ml-3 text-gray-600">Yükleniyor...</span>
            </div>
          }>
            <Routes>
              {/* Public routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />

              {/* Protected routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <Dashboard />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />

              {/* Default redirect */}
              <Route
                path="/"
                element={
                  <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />
                }
              />

              {/* 404 route */}
              <Route
                path="*"
                element={
                  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                      <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                      <p className="text-gray-600 mb-8">Sayfa bulunamadı</p>
                      <button
                        onClick={() => window.location.href = '/dashboard'}
                        className="btn-primary"
                      >
                        Ana Sayfaya Dön
                      </button>
                    </div>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </div>
      </Router>
    </QueryClientProvider>
  );
};

export default App;
