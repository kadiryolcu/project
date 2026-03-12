/** @type {import('tailwindcss').Config} */
// Tailwind CSS konfigürasyonu - kurumsal tasarım için
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", // Tüm React component'lerini tarar
  ],
  theme: {
    extend: {
      colors: {
        // Kurumsal renk paleti
        primary: {
          50: '#eff6ff',
          100: '#dbeafe', 
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        secondary: {
          50: '#f8fafc',
          100: '#f1f5f9',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
        },
        success: {
          50: '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
        },
        warning: {
          50: '#fffbeb',
          500: '#f59e0b',
          600: '#d97706',
        },
        error: {
          50: '#fef2f2',
          500: '#ef4444',
          600: '#dc2626',
        }
      },
      fontFamily: {
        // Kurumsal font ailesi
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        // Ek spacing değerleri
        '18': '4.5rem',
        '88': '22rem',
      },
    },
  },
  plugins: [
    // Tailwind plugin'leri buraya eklenebilir
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
