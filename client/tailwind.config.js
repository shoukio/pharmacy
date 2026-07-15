export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB'
        },
        secondary: {
          DEFAULT: '#10B981'
        },
        accent: {
          DEFAULT: '#38BDF8'
        },
        background: '#F8FAFC',
        card: '#FFFFFF',
        text: {
          DEFAULT: '#0F172A',
          muted: '#64748B'
        },
        success: '#22C55E',
        warning: '#F59E0B',
        danger: '#EF4444',
        border: '#E2E8F0'
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Helvetica Neue']
      },
      borderRadius: {
        lg: '16px',
        xl: '20px'
      },
      boxShadow: {
        soft: '0 8px 24px rgba(15, 23, 42, 0.06)',
        glass: '0 6px 20px rgba(2,6,23,0.06)'
      },
      spacing: {
        18: '4.5rem'
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        lift: {
          '0%': { transform: 'translateY(0)', boxShadow: '0 4px 12px rgba(2,6,23,0.04)' },
          '100%': { transform: 'translateY(-6px)', boxShadow: '0 12px 34px rgba(2,6,23,0.08)' }
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        pulseSlow: {
          '0%': { opacity: '1' },
          '50%': { opacity: '0.6' },
          '100%': { opacity: '1' }
        }
      },
      animation: {
        'fade-in': 'fadeIn 300ms ease-out',
        lift: 'lift 220ms ease-out both',
        shimmer: 'shimmer 1.6s linear infinite',
        'pulse-slow': 'pulseSlow 1600ms ease-in-out infinite'
      }
    }
  },
  plugins: []
};
