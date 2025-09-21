'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { detectPlatform, setPlatformCSSVariables, getPlatformConfig } from '@/utils/platform';

interface WindowsTheme {
  isWindows: boolean;
  darkMode: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  platformConfig: any;
  toggleDarkMode: () => void;
}

const WindowsThemeContext = createContext<WindowsTheme | null>(null);

interface WindowsThemeProviderProps {
  children: React.ReactNode;
}

export function WindowsThemeProvider({ children }: WindowsThemeProviderProps) {
  const [platformInfo, setPlatformInfo] = useState(() => detectPlatform());
  const [darkMode, setDarkMode] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    // Initialize platform detection
    const info = detectPlatform();
    setPlatformInfo(info);
    setDarkMode(info.prefersDarkMode);
    setReducedMotion(info.prefersReducedMotion);

    // Set platform-specific CSS variables
    setPlatformCSSVariables();

    // Check for Windows high contrast mode
    const checkHighContrast = () => {
      const isHighContrast = 
        window.matchMedia('(prefers-contrast: high)').matches ||
        window.matchMedia('(-ms-high-contrast: active)').matches ||
        window.matchMedia('(-ms-high-contrast: white-on-black)').matches ||
        window.matchMedia('(-ms-high-contrast: black-on-white)').matches;
      
      setHighContrast(isHighContrast);
    };

    checkHighContrast();

    // Listen for theme changes
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const highContrastQuery = window.matchMedia('(prefers-contrast: high)');
    const msHighContrastQuery = window.matchMedia('(-ms-high-contrast: active)');

    const handleDarkModeChange = (e: MediaQueryListEvent) => {
      setDarkMode(e.matches);
      updateBodyClasses(e.matches, highContrast, reducedMotion);
    };

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
      updateBodyClasses(darkMode, highContrast, e.matches);
    };

    const handleHighContrastChange = () => {
      checkHighContrast();
      updateBodyClasses(darkMode, highContrast, reducedMotion);
    };

    // Add event listeners
    darkModeQuery.addEventListener('change', handleDarkModeChange);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);
    highContrastQuery.addEventListener('change', handleHighContrastChange);
    msHighContrastQuery.addEventListener('change', handleHighContrastChange);

    // Initial body classes update
    updateBodyClasses(info.prefersDarkMode, highContrast, info.prefersReducedMotion);

    // Cleanup
    return () => {
      darkModeQuery.removeEventListener('change', handleDarkModeChange);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
      highContrastQuery.removeEventListener('change', handleHighContrastChange);
      msHighContrastQuery.removeEventListener('change', handleHighContrastChange);
    };
  }, [darkMode, highContrast, reducedMotion]);

  const updateBodyClasses = (dark: boolean, contrast: boolean, motion: boolean) => {
    const body = document.body;
    const html = document.documentElement;
    
    // Dark mode
    body.classList.toggle('dark', dark);
    html.classList.toggle('dark', dark);
    
    // High contrast
    body.classList.toggle('high-contrast', contrast);
    html.classList.toggle('high-contrast', contrast);
    
    // Reduced motion
    body.classList.toggle('reduced-motion', motion);
    html.classList.toggle('reduced-motion', motion);
    
    // Windows-specific classes
    if (platformInfo.platform === 'windows') {
      body.classList.add('windows-ui');
      html.classList.add('windows-ui');
      
      // Apply Windows-specific styles
      html.style.setProperty('--windows-font-family', 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif');
      html.style.setProperty('--windows-accent-color', '#0078d4');
      html.style.setProperty('--windows-border-radius', '2px');
      html.style.setProperty('--windows-shadow', '0 1.6px 3.6px 0 rgba(0, 0, 0, 0.132), 0 0.3px 0.9px 0 rgba(0, 0, 0, 0.108)');
      
      if (contrast) {
        // High contrast mode colors
        html.style.setProperty('--windows-bg-color', 'Canvas');
        html.style.setProperty('--windows-text-color', 'CanvasText');
        html.style.setProperty('--windows-button-bg', 'ButtonFace');
        html.style.setProperty('--windows-button-text', 'ButtonText');
      } else if (dark) {
        // Dark mode colors
        html.style.setProperty('--windows-bg-color', '#2d2d30');
        html.style.setProperty('--windows-text-color', '#cccccc');
        html.style.setProperty('--windows-button-bg', '#0078d4');
        html.style.setProperty('--windows-button-text', '#ffffff');
      } else {
        // Light mode colors
        html.style.setProperty('--windows-bg-color', '#ffffff');
        html.style.setProperty('--windows-text-color', '#323130');
        html.style.setProperty('--windows-button-bg', '#0078d4');
        html.style.setProperty('--windows-button-text', '#ffffff');
      }
    }
  };

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    updateBodyClasses(newDarkMode, highContrast, reducedMotion);
  };

  const value: WindowsTheme = {
    isWindows: platformInfo.platform === 'windows',
    darkMode,
    highContrast,
    reducedMotion,
    platformConfig: getPlatformConfig(),
    toggleDarkMode,
  };

  return (
    <WindowsThemeContext.Provider value={value}>
      {children}
    </WindowsThemeContext.Provider>
  );
}

export function useWindowsTheme() {
  const context = useContext(WindowsThemeContext);
  if (!context) {
    throw new Error('useWindowsTheme must be used within a WindowsThemeProvider');
  }
  return context;
}

// Higher-order component for Windows-aware components
export function withWindowsTheme<T extends object>(
  Component: React.ComponentType<T>
) {
  return function WindowsThemeWrappedComponent(props: T) {
    const theme = useWindowsTheme();
    return <Component {...props} windowsTheme={theme} />;
  };
}

// Hook for conditional Windows styling
export function useWindowsStyles() {
  const theme = useWindowsTheme();
  
  const getWindowsClasses = (baseClasses: string, windowsClasses?: string) => {
    let classes = baseClasses;
    
    if (theme.isWindows && windowsClasses) {
      classes += ` ${windowsClasses}`;
    }
    
    if (theme.darkMode) {
      classes += ' dark';
    }
    
    if (theme.highContrast) {
      classes += ' high-contrast';
    }
    
    if (theme.reducedMotion) {
      classes += ' reduced-motion';
    }
    
    return classes;
  };

  const getWindowsButtonClasses = (variant: 'primary' | 'secondary' | 'subtle' = 'primary') => {
    if (!theme.isWindows) {
      return ''; // Use default styles for non-Windows
    }

    const baseClasses = 'font-windows transition-all duration-150 ease-out focus:outline-none focus:ring-2 focus:ring-windows-blue focus:ring-offset-1';
    
    const variantClasses = {
      primary: 'bg-windows-blue hover:bg-windows-blue-hover active:bg-windows-blue-active text-white border border-windows-blue',
      secondary: 'bg-windows-neutral-20 hover:bg-windows-neutral-30 active:bg-windows-neutral-40 text-windows-neutral-190 border border-windows-neutral-50',
      subtle: 'bg-transparent hover:bg-windows-neutral-20 active:bg-windows-neutral-30 text-windows-neutral-160 border border-transparent hover:border-windows-neutral-50',
    };

    return `${baseClasses} ${variantClasses[variant]} rounded-windows px-4 py-2`;
  };

  const getWindowsInputClasses = (hasError = false) => {
    if (!theme.isWindows) {
      return ''; // Use default styles for non-Windows
    }

    let classes = 'font-windows text-windows-base px-3 py-2 bg-white border-2 border-windows-neutral-130 rounded-windows text-windows-neutral-190 hover:border-windows-neutral-190 focus:border-windows-blue focus:outline-none focus:ring-1 focus:ring-windows-blue transition-colors duration-150 ease-out placeholder:text-windows-neutral-90';
    
    if (hasError) {
      classes += ' border-red-500 focus:border-red-500 focus:ring-red-500';
    }

    return classes;
  };

  const getWindowsCardClasses = (hover = true) => {
    if (!theme.isWindows) {
      return ''; // Use default styles for non-Windows
    }

    let classes = 'bg-white border border-windows-neutral-30 rounded-windows shadow-windows p-4 font-windows text-windows-neutral-190';
    
    if (hover) {
      classes += ' hover:shadow-windows-lg transition-shadow duration-150 ease-out';
    }

    return classes;
  };

  return {
    isWindows: theme.isWindows,
    getWindowsClasses,
    getWindowsButtonClasses,
    getWindowsInputClasses,
    getWindowsCardClasses,
  };
}

export default WindowsThemeProvider;