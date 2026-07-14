import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        border: 'var(--border)',
      },
      boxShadow: {
        'soft-elevation': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'premium': '0 10px 40px -10px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
      keyframes: {
        'slide-up': {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'popover-in': {
          '0%': { opacity: '0', transform: 'translateY(-6px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'drawer-in': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        'shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-5px)' },
          '40%': { transform: 'translateX(5px)' },
          '60%': { transform: 'translateX(-3px)' },
          '80%': { transform: 'translateX(3px)' },
        },
        'wiggle': {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '15%': { transform: 'rotate(10deg)' },
          '30%': { transform: 'rotate(-10deg)' },
          '45%': { transform: 'rotate(6deg)' },
          '60%': { transform: 'rotate(-6deg)' },
          '75%': { transform: 'rotate(3deg)' },
          '90%': { transform: 'rotate(-3deg)' },
        },
        'slide-out': {
          '0%': { maxHeight: '200px', opacity: '1', transform: 'translateX(0)', padding: 'inherit' },
          '100%': { maxHeight: '0', opacity: '0', transform: 'translateX(-20px)', padding: '0', margin: '0', border: '0' },
        },
        'item-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      },
      animation: {
        'slide-up': 'slide-up 240ms cubic-bezier(0.23, 1, 0.32, 1)',
        'fade-in': 'fade-in 180ms cubic-bezier(0.23, 1, 0.32, 1)',
        'fade-up': 'fade-up 220ms cubic-bezier(0.23, 1, 0.32, 1) both',
        'scale-in': 'scale-in 180ms cubic-bezier(0.23, 1, 0.32, 1) both',
        'popover-in': 'popover-in 180ms cubic-bezier(0.23, 1, 0.32, 1) both',
        'drawer-in': 'drawer-in 320ms cubic-bezier(0.32, 0.72, 0, 1) both',
        'toast-in': 'toast-in 220ms cubic-bezier(0.23, 1, 0.32, 1) both',
        'shake': 'shake 220ms cubic-bezier(0.77, 0, 0.175, 1)',
        'wiggle': 'wiggle 2s ease-in-out infinite',
        'slide-out': 'slide-out 0.3s ease-in-out forwards',
        'item-in': 'item-in 220ms cubic-bezier(0.23, 1, 0.32, 1) forwards',
      }
    },
  },
  plugins: [],
}
export default config
