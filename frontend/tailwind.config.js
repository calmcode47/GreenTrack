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
        'mac': ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'SF Pro Text', 'sans-serif'],
      },
      fontSize: {
        'windows-xs': ['12px', { lineHeight: '16px' }],
        'windows-sm': ['14px', { lineHeight: '20px' }],
        'windows-base': ['14px', { lineHeight: '20px' }],
        'windows-lg': ['16px', { lineHeight: '24px' }],
        'windows-xl': ['18px', { lineHeight: '28px' }],
        // Responsive font sizes
        'responsive-xs': 'clamp(0.75rem, 2vw, 0.875rem)',
        'responsive-sm': 'clamp(0.875rem, 2.5vw, 1rem)',
        'responsive-base': 'clamp(1rem, 3vw, 1.125rem)',
        'responsive-lg': 'clamp(1.125rem, 3.5vw, 1.25rem)',
        'responsive-xl': 'clamp(1.25rem, 4vw, 1.5rem)',
        'responsive-2xl': 'clamp(1.5rem, 5vw, 2rem)',
        'responsive-3xl': 'clamp(1.875rem, 6vw, 2.5rem)',
        'responsive-4xl': 'clamp(2.25rem, 7vw, 3rem)',
        'responsive-5xl': 'clamp(3rem, 8vw, 4rem)',
      },
      borderRadius: {
        'windows': '2px',
        'windows-lg': '4px',
        'mac': '8px',
        'mac-lg': '12px',
      },
      boxShadow: {
        'windows': '0 1.6px 3.6px 0 rgba(0, 0, 0, 0.132), 0 0.3px 0.9px 0 rgba(0, 0, 0, 0.108)',
        'windows-lg': '0 3.2px 7.2px 0 rgba(0, 0, 0, 0.132), 0 0.6px 1.8px 0 rgba(0, 0, 0, 0.108)',
        'windows-xl': '0 6.4px 14.4px 0 rgba(0, 0, 0, 0.132), 0 1.2px 3.6px 0 rgba(0, 0, 0, 0.108)',
        'mac': '0 4px 16px rgba(0, 0, 0, 0.12)',
        'mac-lg': '0 8px 32px rgba(0, 0, 0, 0.16)',
      },
      animation: {
        'windows-fadeIn': 'fadeIn 0.15s ease-out',
        'windows-slideIn': 'slideIn 0.15s ease-out',
        'mac-fadeIn': 'fadeIn 0.25s ease-out',
        'mac-slideIn': 'slideIn 0.25s ease-out',
        'cross-platform-fade': 'fadeIn var(--animation-duration, 0.2s) ease-out',
        'cross-platform-slide': 'slideIn var(--animation-duration, 0.2s) ease-out',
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
        'xs': '480px',
        'windows-sm': '480px',
        'windows-md': '768px',
        'windows-lg': '1024px',
        'windows-xl': '1440px',
        'touch': { 'raw': '(pointer: coarse)' },
        'no-touch': { 'raw': '(pointer: fine)' },
        'high-dpi': { 'raw': '(-webkit-min-device-pixel-ratio: 2), (min-resolution: 192dpi)' },
        'reduced-motion': { 'raw': '(prefers-reduced-motion: reduce)' },
        'dark-mode': { 'raw': '(prefers-color-scheme: dark)' },
      },
      spacing: {
        'touch': '44px', // Minimum touch target size
        'responsive-xs': 'clamp(0.25rem, 1vw, 0.5rem)',
        'responsive-sm': 'clamp(0.5rem, 2vw, 1rem)',
        'responsive-md': 'clamp(1rem, 3vw, 1.5rem)',
        'responsive-lg': 'clamp(1.5rem, 4vw, 2rem)',
        'responsive-xl': 'clamp(2rem, 5vw, 3rem)',
      },
      minHeight: {
        'touch': '44px',
      },
      minWidth: {
        'touch': '44px',
      },
    },
  },
  plugins: [
    // Custom plugin for platform-specific utilities
    function({ addUtilities, theme, variants }) {
      const newUtilities = {
        // Windows-specific utilities
        '.platform-windows .font-platform': {
          fontFamily: theme('fontFamily.windows'),
        },
        '.platform-mac .font-platform': {
          fontFamily: theme('fontFamily.mac'),
        },
        '.platform-windows .shadow-platform': {
          boxShadow: theme('boxShadow.windows'),
        },
        '.platform-mac .shadow-platform': {
          boxShadow: theme('boxShadow.mac'),
        },
        '.platform-windows .rounded-platform': {
          borderRadius: theme('borderRadius.windows'),
        },
        '.platform-mac .rounded-platform': {
          borderRadius: theme('borderRadius.mac'),
        },
        // Touch-friendly utilities
        '.touch-device .touch-target': {
          minHeight: theme('spacing.touch'),
          minWidth: theme('spacing.touch'),
        },
        // Reduced motion utilities
        '.reduced-motion .animate-none-reduced': {
          animation: 'none !important',
          transition: 'none !important',
        },
        // High DPI utilities
        '.high-dpi .crisp-edges': {
          imageRendering: 'crisp-edges',
        },
        // Cross-platform button styles
        '.btn-platform': {
          appearance: 'none',
          border: 'none',
          outline: 'none',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        },
        '.platform-windows .btn-platform': {
          fontFamily: theme('fontFamily.windows'),
          borderRadius: theme('borderRadius.windows'),
          boxShadow: theme('boxShadow.windows'),
        },
        '.platform-mac .btn-platform': {
          fontFamily: theme('fontFamily.mac'),
          borderRadius: theme('borderRadius.mac'),
          boxShadow: theme('boxShadow.mac'),
        },
        // Responsive grid utilities
        '.grid-responsive-1': {
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: 'clamp(1rem, 3vw, 2rem)',
        },
        '.grid-responsive-2': {
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 'clamp(1rem, 3vw, 2rem)',
        },
        '.grid-responsive-3': {
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 'clamp(1rem, 3vw, 2rem)',
        },
        '.grid-responsive-4': {
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 'clamp(1rem, 3vw, 2rem)',
        },
      }
      
      addUtilities(newUtilities, variants('responsive'))
    }
  ],
}
