// Craco konfigürasyonu - Tailwind CSS PostCSS plugin'i için
module.exports = {
  style: {
    postcss: {
      plugins: [
        require('tailwindcss'),
        require('autoprefixer'),
      ],
    },
  },
};
