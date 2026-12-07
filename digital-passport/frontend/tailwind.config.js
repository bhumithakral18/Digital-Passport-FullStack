/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif']
      },
      colors: {
        // Light & Warm Terracotta Palette crafted for crisp white surfaces
        terracotta: {
          50: '#FDF8F6',
          100: '#F9ECE6',
          200: '#F1D4C7',
          300: '#E5B29C',
          400: '#D68C6E',
          500: '#C86D4B', // Primary Light-Warm Terracotta Accent & Text
          600: '#B55B3B',
          700: '#97492E', // Readable Terracotta Body Text on White
          800: '#7B3C27', // Deep Terracotta Headings
          900: '#5C2C1D'
        }
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(200, 109, 75, 0.12)',
        card: '0 4px 20px -2px rgba(151, 73, 46, 0.08)'
      }
    }
  },
  plugins: []
};
