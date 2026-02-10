import tailwindcssAnimate from 'tailwindcss-animate';

function withOpacity(variableName) {
  return ({ opacityValue }) => {
    if (opacityValue !== undefined) {
      return `rgba(var(${variableName}), ${opacityValue})`;
    }
    return `rgb(var(${variableName}))`;
  };
}

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: withOpacity('--color-accent-rgb'),
          text:    'var(--color-accent-text)',
          dim:     'var(--color-accent-dim)',
          glow:    'var(--color-accent-glow)',
        },

        surface: {
          bg:      'var(--color-bg)',
          card:    'var(--color-card)',
          overlay: 'var(--color-overlay)',
        },
        text: {
          primary:   'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted:     'var(--color-text-muted)',
        },
        border: {
          DEFAULT: withOpacity('--color-border-rgb'),
          subtle:  'var(--color-border-subtle)',
          strong:  'var(--color-border-strong)',
        },

        fitbod: {
          bg:        'var(--color-bg)',
          card:      'var(--color-card)',
          accent:    withOpacity('--color-accent-rgb'),
          secondary: 'var(--color-overlay)',
          muted:     'var(--color-text-muted)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'card-light': '0 4px 20px -2px rgba(0, 0, 0, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'card-dark':  '0 10px 40px -10px rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [tailwindcssAnimate],
}
