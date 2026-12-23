/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#101B35',
          50: '#EEF1F8',
          100: '#D4DCEE',
          200: '#A9B9DD',
          600: '#1B2D58',
          700: '#152345',
          800: '#101B35',
          900: '#0A1123',
        },
        royal: {
          DEFAULT: '#3157C8',
          50: '#EDF2FE',
          100: '#D8E3FC',
          200: '#B5CAF9',
          500: '#3157C8',
          600: '#2747AA',
          700: '#1F3A8B',
        },
        cyan: {
          brand: '#42C9D5',
          soft: '#E6F9FB',
          dark: '#1D8F9A',
        },
        surface: {
          bg: '#F7F9FC',
          card: '#FFFFFF',
          border: '#E8EDF4',
          muted: '#F1F5F9',
        },
        ink: {
          DEFAULT: '#1D2939',
          secondary: '#475467',
          muted: '#667085',
        },
        success: {
          DEFAULT: '#239B72',
          soft: '#E9F7F2',
          dark: '#1A7556',
        },
        warning: {
          DEFAULT: '#E6A23C',
          soft: '#FDF5E7',
          dark: '#B87B1F',
        },
        danger: {
          DEFAULT: '#D94F4F',
          soft: '#FDECEC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 27, 53, 0.04), 0 1px 3px rgba(16, 27, 53, 0.06)',
        elevated: '0 4px 16px rgba(16, 27, 53, 0.08)',
        panel: '0 10px 30px rgba(16, 27, 53, 0.12)',
      },
      borderRadius: {
        card: '10px',
        control: '8px',
      },
    },
  },
  plugins: [],
};
