/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Dark charcoal scale (used for text / dark accents)
        navy: {
          DEFAULT: '#242321',
          50: '#F7F5F2',
          100: '#EFEAE4',
          200: '#E3DDD5',
          300: '#CFC7BC',
          400: '#A8A29A',
          500: '#77736D',
          600: '#57534E',
          700: '#3D3A37',
          800: '#2D2B29',
          900: '#171717',
        },
        // Orange scale (primary brand accent)
        royal: {
          DEFAULT: '#F47721',
          50: '#FFF7F1',
          100: '#FFF0E5',
          200: '#FEDCC6',
          300: '#FDC29A',
          400: '#F89A5A',
          500: '#F47721',
          600: '#DF6417',
          700: '#C45412',
          800: '#A34410',
          900: '#7A320C',
        },
        light: '#F1EEE8',
        card: '#FFFFFF',
        ink: '#242321',
        muted: '#4B4843',
        line: '#E9E3DA',
        gold: '#F47721',
        sun: '#F47721',
        cream: '#F1EEE8',
        sand: '#E9E3DA',
      },
      fontFamily: {
        sans: ['Manrope', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'Cambria', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(36, 35, 33, 0.04), 0 10px 28px -18px rgba(36, 35, 33, 0.18)',
        lift: '0 8px 20px rgba(36, 35, 33, 0.06), 0 24px 48px -24px rgba(244, 119, 33, 0.22)',
        ring: '0 0 0 4px rgba(244, 119, 33, 0.14)',
        sun: '0 10px 24px -10px rgba(244, 119, 33, 0.45)',
      },
      backgroundImage: {
        'navy-fade': 'linear-gradient(180deg, #F1EEE8 0%, #F8F5F0 100%)',
        'royal-fade': 'linear-gradient(135deg, #F47721 0%, #DF6417 100%)',
        'sun-fade': 'linear-gradient(135deg, #F47721 0%, #F89A5A 100%)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.97) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out both',
        'fade-in': 'fadeIn 0.4s ease-out both',
        'scale-in': 'scaleIn 0.22s ease-out both',
        'slide-in': 'slideInRight 0.28s ease-out both',
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
};

