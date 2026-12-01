/** Tailwind build config — replaces the cdn.tailwindcss.com script and the
 *  inline `tailwind.config` blocks that used to be in every page.
 *  Rebuild with `npm run build:css` whenever you add or change classes. */
module.exports = {
  content: ['./*.html', './components/**/*.html', './assets/js/**/*.js'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#1a365d',
        secondary: '#f97316',
        dark: '#0f172a',
        light: '#f8fafc',
      },
    },
  },
  plugins: [],
};
