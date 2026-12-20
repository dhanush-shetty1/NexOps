/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--color-background-canvas)',
        'canvas-alt': 'var(--color-background-canvas-alt)',
        sidebar: 'var(--color-background-sidebar)',
        surface: {
          base: 'var(--color-surface-base)',
          raised: 'var(--color-surface-raised)',
          elevated: 'var(--color-surface-elevated)',
          hover: 'var(--color-surface-hover)',
          active: 'var(--color-surface-active)',
          inset: 'var(--color-surface-inset)',
        },
        border: {
          subtle: 'var(--color-border-subtle)',
          DEFAULT: 'var(--color-border-default)',
          strong: 'var(--color-border-strong)',
          accent: 'var(--color-border-accent)',
          focus: 'var(--color-border-focus)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          muted: 'var(--color-text-muted)',
          disabled: 'var(--color-text-disabled)',
          inverse: 'var(--color-text-inverse)',
          accent: 'var(--color-text-accent)',
        },
        brand: {
          DEFAULT: 'var(--color-brand-default)',
          strong: 'var(--color-brand-strong)',
          soft: 'var(--color-brand-soft)',
          softer: 'var(--color-brand-softer)',
        },
        data: {
          teal: 'var(--color-data-teal)',
          blue: 'var(--color-data-blue)',
          violet: 'var(--color-data-violet)',
          amber: 'var(--color-data-amber)',
          orange: 'var(--color-data-orange)',
          red: 'var(--color-data-red)',
          green: 'var(--color-data-green)',
          pink: 'var(--color-data-pink)',
        },
      },
      borderRadius: {
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        glow: 'var(--shadow-glow-brand)',
        'glow-danger': 'var(--shadow-glow-danger)',
      },
      fontFamily: {
        sans: ['var(--typography-font-family-sans)'],
        display: ['var(--typography-font-family-display)'],
        mono: ['var(--typography-font-family-mono)'],
      },
    },
  },
  plugins: [],
};
