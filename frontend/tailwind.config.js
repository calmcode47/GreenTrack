/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Windows Fluent Design colors
        'windows-blue': '#0078d4',
        'windows-blue-hover': '#106ebe',
        'windows-blue-active': '#005a9e',
        'windows-neutral-10': '#faf9f8',
        'windows-neutral-20': '#f3f2f1',
        'windows-neutral-30': '#edebe9',
        'windows-neutral-40': '#e1dfdd',
        'windows-neutral-50': '#d2d0ce',
        'windows-neutral-60': '#c8c6c4',
        'windows-neutral-70': '#bebbb8',
        'windows-neutral-80': '#b3b0ad',
        'windows-neutral-90': '#a19f9d',
        'windows-neutral-100': '#979693',
        'windows-neutral-130': '#8a8886',
        'windows-neutral-160': '#605e5c',
        'windows-neutral-190': '#323130',
      },
      fontFamily: {
        'windows': ['Segoe UI', 'Tahoma', 'Geneva', 'Verdana', 'sans-serif'],
        'system': ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', 'sans-serif'],
      },
      fontSize: {
        'windows-xs': ['12px', { lineHeight: '16px' }],
        'windows-sm': ['14px', { lineHeight: '20px' }],
        'windows-base': ['14px', { lineHeight: '20px' }],
        'windows-lg': ['16px', { lineHeight: '24px' }],
        'windows-xl': ['18px', { lineHeight: '28px' }],
      },
      borderRadius: {
        'windows': '2px',
        'windows-lg': '4px',
      },
      boxShadow: {
        'windows': '0 1.6px 3.6px 0 rgba(0, 0, 0, 0.132), 0 0.3px 0.9px 0 rgba(0, 0, 0, 0.108)',
        'windows-lg': '0 3.2px 7.2px 0 rgba(0, 0, 0, 0.132), 0 0.6px 1.8px 0 rgba(0, 0, 0, 0.108)',
        'windows-xl': '0 6.4px 14.4px 0 rgba(0, 0, 0, 0.132), 0 1.2px 3.6px 0 rgba(0, 0, 0, 0.108)',
      },
      animation: {
        'windows-fadeIn': 'fadeIn 0.15s ease-out',
        'windows-slideIn': 'slideIn 0.15s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%': { transform: 'translateY(-4px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      screens: {
        'windows-sm': '480px',
        'windows-md': '768px',
        'windows-lg': '1024px',
        'windows-xl': '1440px',
      },
    },
  },
  plugins: [],
}
