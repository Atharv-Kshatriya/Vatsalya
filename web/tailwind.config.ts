/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
          deep: 'var(--color-primary-deep)'
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          text: 'var(--color-accent-text)'
        },
        success: 'var(--color-success)',
        danger: {
          DEFAULT: 'var(--color-danger)',
          tint: 'var(--tint-danger)'
        },
        cream: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        line: 'var(--color-border)',
        ink: {
          DEFAULT: 'var(--color-text)',
          muted: 'var(--color-text-muted)'
        },
        mint: 'var(--tint-mint)',
        sky: 'var(--tint-sky)',
        peach: 'var(--tint-peach)'
      },
      fontFamily: {
        display: ['Poppins', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        body: ['Noto Sans', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        script: ['Kalam', 'cursive']
      },
      borderRadius: {
        card: 'var(--radius-card)',
        input: 'var(--radius-input)'
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        raised: 'var(--shadow-raised)'
      }
    }
  },
  plugins: []
};
