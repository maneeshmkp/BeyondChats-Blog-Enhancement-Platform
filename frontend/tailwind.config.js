import forms from '@tailwindcss/forms';
import typography from '@tailwindcss/typography';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c3d66',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        // Typography scale based on 18px base
        'xs': ['14px', { lineHeight: '1.5' }],
        'sm': ['16px', { lineHeight: '1.6' }],
        'base': ['18px', { lineHeight: '1.7' }],
        'lg': ['20px', { lineHeight: '1.75' }],
        'xl': ['22px', { lineHeight: '1.8' }],
        '2xl': ['28px', { lineHeight: '1.8' }],
        '3xl': ['32px', { lineHeight: '1.3' }],
        '4xl': ['36px', { lineHeight: '1.2' }],
        '5xl': ['48px', { lineHeight: '1.1' }],
        // Heading sizes
        'h1': ['36px', { lineHeight: '1.3', fontWeight: '700' }],
        'h2': ['26px', { lineHeight: '1.4', fontWeight: '700' }],
        'h3': ['20px', { lineHeight: '1.5', fontWeight: '600' }],
        'h4': ['18px', { lineHeight: '1.6', fontWeight: '600' }],
      },
      spacing: {
        // Improved spacing system
        'xs': '0.375rem', // 6px
        'sm': '0.75rem',  // 12px
        'md': '1rem',     // 16px
        'lg': '1.5rem',   // 24px
        'xl': '2rem',     // 32px
        '2xl': '2.5rem',  // 40px
        '3xl': '3rem',    // 48px
      },
      maxWidth: {
        'readable': '70ch', // Optimal reading width
        'narrow': '55ch',
        'wide': '85ch',
      },
      lineHeight: {
        'tight': '1.2',
        'snug': '1.375',
        'normal': '1.5',
        'relaxed': '1.7',
        'loose': '1.8',
      },
    },
  },
  plugins: [
    forms,
    typography,
  ],
}
