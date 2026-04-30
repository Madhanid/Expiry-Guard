import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        rose: {
          300: '#fda4af',
          500: '#f43f5e',
          600: '#e11d48',
        },
        dark: {
          900: '#0f172a',
          800: '#1e293b',
        }
      },
    },
  },
  plugins: [],
}
export default config
