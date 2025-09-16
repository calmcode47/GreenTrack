import { useState, useEffect } from 'react';
import * as React from 'react';

interface BreakpointValues {
  mobile: boolean;
  tablet: boolean;
  desktop: boolean;
  largeDesktop: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  screenSize: 'mobile' | 'tablet' | 'desktop' | 'large';
  orientation: 'portrait' | 'landscape';
  width: number;
  height: number;
}

const breakpoints = {
  mobile: 640,
  tablet: 768,
  desktop: 1024,
  largeDesktop: 1440,
};

export const useResponsive = (): BreakpointValues => {
  const [screenData, setScreenData] = useState<BreakpointValues>({
    mobile: false,
    tablet: false,
    desktop: false,
    largeDesktop: false,
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    screenSize: 'desktop',
    orientation: 'landscape',
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const calculateScreenData = (): BreakpointValues => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      const mobile = width <= breakpoints.mobile;
      const tablet = width > breakpoints.mobile && width <= breakpoints.tablet;
      const desktop = width > breakpoints.tablet && width <= breakpoints.desktop;
      const largeDesktop = width > breakpoints.desktop;
      
      let screenSize: 'mobile' | 'tablet' | 'desktop' | 'large';
      if (mobile) screenSize = 'mobile';
      else if (tablet) screenSize = 'tablet';
      else if (desktop) screenSize = 'desktop';
      else screenSize = 'large';
      
      const orientation = width > height ? 'landscape' : 'portrait';
      
      return {
        mobile,
        tablet,
        desktop,
        largeDesktop,
        isMobile: mobile,
        isTablet: tablet,
        isDesktop: desktop || largeDesktop,
        screenSize,
        orientation,
        width,
        height,
      };
    };

    const handleResize = () => {
      setScreenData(calculateScreenData());
    };

    // Initial calculation
    if (typeof window !== 'undefined') {
      setScreenData(calculateScreenData());
      window.addEventListener('resize', handleResize);
      window.addEventListener('orientationchange', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('orientationchange', handleResize);
      };
    }
  }, []);

  return screenData;
};

// Device detection utilities
export const useDeviceDetection = () => {
  const [deviceInfo, setDeviceInfo] = useState({
    isTouchDevice: false,
    isIOS: false,
    isAndroid: false,
    isSafari: false,
    isChrome: false,
    isFirefox: false,
    hasHover: true,
    prefersReducedMotion: false,
    prefersDarkMode: false,
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userAgent = navigator.userAgent;
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      
      setDeviceInfo({
        isTouchDevice: hasTouch,
        isIOS: /iPad|iPhone|iPod/.test(userAgent),
        isAndroid: /Android/.test(userAgent),
        isSafari: /Safari/.test(userAgent) && !/Chrome/.test(userAgent),
        isChrome: /Chrome/.test(userAgent),
        isFirefox: /Firefox/.test(userAgent),
        hasHover: window.matchMedia('(hover: hover)').matches,
        prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        prefersDarkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
      });
    }
  }, []);

  return deviceInfo;
};

// Responsive utilities for conditional rendering
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const mediaQuery = window.matchMedia(query);
      setMatches(mediaQuery.matches);

      const handleChange = (event: MediaQueryListEvent) => {
        setMatches(event.matches);
      };

      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [query]);

  return matches;
};

// Responsive component helper
export const ResponsiveComponent = ({ 
  mobile, 
  tablet, 
  desktop, 
  children, 
  fallback = null 
}: {
  mobile?: React.ReactNode;
  tablet?: React.ReactNode;
  desktop?: React.ReactNode;
  children?: React.ReactNode;
  fallback?: React.ReactNode;
}) => {
  const { isMobile, isTablet, isDesktop } = useResponsive();

  if (mobile && isMobile) return React.createElement(React.Fragment, null, mobile);
  if (tablet && isTablet) return React.createElement(React.Fragment, null, tablet);
  if (desktop && isDesktop) return React.createElement(React.Fragment, null, desktop);
  if (children) return React.createElement(React.Fragment, null, children);
  return React.createElement(React.Fragment, null, fallback);
};

export default useResponsive;