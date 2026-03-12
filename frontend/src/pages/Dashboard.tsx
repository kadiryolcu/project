// Dashboard page - kurumsal ana dashboard sayfası
import React from 'react';
import { useApi } from '../hooks/useApi';
import { Book, User, DashboardStats } from '../types';
import { api } from '../services/api';
import {
  BookOpenIcon,
  UsersIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  PlusIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Dashboard: React.FC = () => {
  // Dashboard stats için API çağrısı
  const {
    data: dashboardStats,
    loading: statsLoading,
    error: statsError,
    execute: fetchStats
  } = useApi<DashboardStats>(
    () => api.get('/dashboard/stats'),
    { immediate: true }
  );

  // Son kitaplar için API çağrısı
  const {
    data: recentBooks,
    loading: booksLoading
  } = useApi<Book[]>(
    () => api.get('/books?pageSize=5&sortBy=createdDate&sortOrder=desc'),
    { immediate: true }
  );

  // Son kullanıcılar için API çağrısı
  const {
    data: recentUsers,
    loading: usersLoading
  } = useApi<User[]>(
    () => api.get('/users?pageSize=5&sortBy=createdDate&sortOrder=desc'),
    { immediate: true }
  );

  // Chart verisi (örnek veri)
  const chartData = [
    { name: 'Oca', books: 65, users: 28 },
    { name: 'Şub', books: 59, users: 35 },
    { name: 'Mar', books: 80, users: 42 },
    { name: 'Nis', books: 81, users: 38 },
    { name: 'May', books: 56, users: 45 },
    { name: 'Haz', books: 55, users: 52 },
  ];

  // Stats card component'i
  const StatsCard: React.FC<{
    title: string;
    value: number;
    icon: React.ReactNode;
    color: string;
    trend?: {
      value: number;
      isUp: boolean;
    };
  }> = ({ title, value, icon, color, trend }) => (
    <div className="card hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {value.toLocaleString('tr-TR')}
          </p>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${
              trend.isUp ? 'text-success-600' : 'text-error-600'
            }`}>
              {trend.isUp ? (
                <ArrowTrendingUpIcon className="h-4 w-4 mr-1" />
              ) : (
                <ArrowTrendingUpIcon className="h-4 w-4 mr-1 rotate-180" />
              )}
              {trend.value}%
            </div>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );

  // Loading state
  if (statsLoading || booksLoading || usersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="spinner h-8 w-8"></div>
        <span className="ml-3 text-gray-600">Yükleniyor...</span>
      </div>
    );
  }

  // Error state
  if (statsError) {
    return (
      <div className="text-center py-12">
        <div className="text-error-600 mb-4">
          <ChartBarIcon className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Veri yüklenemedi
        </h3>
        <p className="text-gray-600 mb-4">
          Dashboard verileri yüklenirken bir hata oluştu.
        </p>
        <button
          onClick={() => fetchStats()}
          className="btn-primary"
        >
          Tekrar Dene
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Toplam Kitap"
          value={dashboardStats?.totalBooks || 0}
          icon={<BookOpenIcon className="h-6 w-6 text-white" />}
          color="bg-primary-500"
          trend={{ value: 12, isUp: true }}
        />
        <StatsCard
          title="Aktif Kitap"
          value={dashboardStats?.activeBooks || 0}
          icon={<BookOpenIcon className="h-6 w-6 text-white" />}
          color="bg-success-500"
          trend={{ value: 8, isUp: true }}
        />
        <StatsCard
          title="Toplam Kullanıcı"
          value={dashboardStats?.totalUsers || 0}
          icon={<UsersIcon className="h-6 w-6 text-white" />}
          color="bg-secondary-500"
          trend={{ value: 3, isUp: false }}
        />
        <StatsCard
          title="Aktif Kullanıcı"
          value={dashboardStats?.activeUsers || 0}
          icon={<UsersIcon className="h-6 w-6 text-white" />}
          color="bg-warning-500"
          trend={{ value: 15, isUp: true }}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">
              Aylık İstatistikler
            </h3>
            <p className="text-sm text-gray-600">
              Son 6 aydaki kitap ve kullanıcı artışı
            </p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="books" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="Kitaplar"
                />
                <Line 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#22c55e" 
                  strokeWidth={2}
                  name="Kullanıcılar"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">
              Kategori Dağılımı
            </h3>
            <p className="text-sm text-gray-600">
              Kitap kategorilerine göre dağılım
            </p>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="books" fill="#3b82f6" name="Kitaplar" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Books */}
        <div className="card">
          <div className="card-header flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Son Eklenen Kitaplar
              </h3>
              <p className="text-sm text-gray-600">
                En son eklenen 5 kitap
              </p>
            </div>
            <button className="btn-secondary text-sm">
              <PlusIcon className="h-4 w-4 mr-1" />
              Kitap Ekle
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="table-header">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kitap Adı
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Yazar
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tarih
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentBooks?.map((book) => (
                  <tr key={book.id} className="table-row">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {book.title}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {book.author}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(book.createdDate).toLocaleDateString('tr-TR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Users */}
        <div className="card">
          <div className="card-header flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Son Kaydolan Kullanıcılar
              </h3>
              <p className="text-sm text-gray-600">
                En son kaydolan 5 kullanıcı
              </p>
            </div>
            <button className="btn-secondary text-sm">
              <EyeIcon className="h-4 w-4 mr-1" />
              Tümünü Gör
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="table-header">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Kullanıcı
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    E-posta
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tarih
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentUsers?.map((user) => (
                  <tr key={user.id} className="table-row">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {user.firstName} {user.lastName}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {user.email}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(user.createdDate).toLocaleDateString('tr-TR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
