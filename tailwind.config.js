/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#0B0D12',
        surface: '#12161F',
        card: '#161B26',
        borderSubtle: '#242C3D',
        primary: {
          DEFAULT: '#6366F1',
          hover: '#4F46E5',
        },
        accent: {
          DEFAULT: '#22D3EE',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
