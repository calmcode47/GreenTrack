// Cross-platform compatibility utilities for Windows and macOS

export interface PlatformInfo {
  platform: 'windows' | 'macos' | 'linux' | 'unknown';
  browser: 'chrome' | 'firefox' | 'safari' | 'edge' | 'opera' | 'unknown';
  isMobile: boolean;
  isTouch: boolean;
  hasHover: boolean;
  prefersDarkMode: boolean;
  prefersReducedMotion: boolean;
  screenPixelRatio: number;
  supports: {
    webp: boolean;
    avif: boolean;
    serviceWorker: boolean;
    localStorage: boolean;
    sessionStorage: boolean;
    indexedDB: boolean;
    notifications: boolean;
    geolocation: boolean;
    clipboard: boolean;
  };
}

/**
 * Detects the user's platform and browser capabilities
 */
export function detectPlatform(): PlatformInfo {
  if (typeof window === 'undefined') {
    return getDefaultPlatformInfo();
  }

  const userAgent = navigator.userAgent.toLowerCase();
  
  // Platform detection
  let platform: PlatformInfo['platform'] = 'unknown';
  if (userAgent.includes('win')) platform = 'windows';
  else if (userAgent.includes('mac')) platform = 'macos';
  else if (userAgent.includes('linux')) platform = 'linux';

  // Browser detection
  let browser: PlatformInfo['browser'] = 'unknown';
  if (userAgent.includes('chrome') && !userAgent.includes('edg')) browser = 'chrome';
  else if (userAgent.includes('firefox')) browser = 'firefox';
  else if (userAgent.includes('safari') && !userAgent.includes('chrome')) browser = 'safari';
  else if (userAgent.includes('edg')) browser = 'edge';
  else if (userAgent.includes('opera') || userAgent.includes('opr')) browser = 'opera';

  // Device capabilities
  const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const hasHover = window.matchMedia('(hover: hover)').matches;
  const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const screenPixelRatio = window.devicePixelRatio || 1;

  // Feature support detection
  const supports = {
    webp: checkWebPSupport(),
    avif: checkAVIFSupport(),
    serviceWorker: 'serviceWorker' in navigator,
    localStorage: checkLocalStorageSupport(),
    sessionStorage: checkSessionStorageSupport(),
    indexedDB: 'indexedDB' in window,
    notifications: 'Notification' in window,
    geolocation: 'geolocation' in navigator,
    clipboard: navigator.clipboard !== undefined,
  };

  return {
    platform,
    browser,
    isMobile,
    isTouch,
    hasHover,
    prefersDarkMode,
    prefersReducedMotion,
    screenPixelRatio,
    supports,
  };
}

function getDefaultPlatformInfo(): PlatformInfo {
  return {
    platform: 'unknown',
    browser: 'unknown',
    isMobile: false,
    isTouch: false,
    hasHover: true,
    prefersDarkMode: false,
    prefersReducedMotion: false,
    screenPixelRatio: 1,
    supports: {
      webp: false,
      avif: false,
      serviceWorker: false,
      localStorage: false,
      sessionStorage: false,
      indexedDB: false,
      notifications: false,
      geolocation: false,
      clipboard: false,
    },
  };
}

function checkWebPSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/webp').indexOf('webp') > 0;
  } catch {
    return false;
  }
}

function checkAVIFSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    return canvas.toDataURL('image/avif').indexOf('avif') > 0;
  } catch {
    return false;
  }
}

function checkLocalStorageSupport(): boolean {
  try {
    localStorage.setItem('test', 'test');
    localStorage.removeItem('test');
    return true;
  } catch {
    return false;
  }
}

function checkSessionStorageSupport(): boolean {
  try {
    sessionStorage.setItem('test', 'test');
    sessionStorage.removeItem('test');
    return true;
  } catch {
    return false;
  }
}

/**
 * Platform-specific configurations
 */
export const platformConfig = {
  windows: {
    scrollbarWidth: 17,
    fontStack: ['Segoe UI', 'Tahoma', 'Geneva', 'Verdana', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Roboto', 'sans-serif'],
    animations: {
      duration: 150, // Shorter duration for Windows feel
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    },
    shortcuts: {
      copy: 'Ctrl+C',
      paste: 'Ctrl+V',
      undo: 'Ctrl+Z',
      redo: 'Ctrl+Y',
      selectAll: 'Ctrl+A',
    },
    ui: {
      borderRadius: '2px', // Windows-style sharp corners
      buttonHeight: '32px',
      inputHeight: '32px',
      shadowStyle: '0 1.6px 3.6px 0 rgba(0, 0, 0, 0.132), 0 0.3px 0.9px 0 rgba(0, 0, 0, 0.108)',
      focusRingColor: '#0078d4',
      accentColor: '#0078d4',
    },
    accessibility: {
      highContrastSupport: true,
      reducedMotionSupport: true,
      screenReaderOptimized: true,
    },
  },
  macos: {
    scrollbarWidth: 15,
    fontStack: ['-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'sans-serif'],
    animations: {
      duration: 250,
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    },
    shortcuts: {
      copy: '⌘C',
      paste: '⌘V',
      undo: '⌘Z',
      redo: '⌘⇧Z',
      selectAll: '⌘A',
    },
  },
  linux: {
    scrollbarWidth: 16,
    fontStack: ['system-ui', 'Ubuntu', 'Roboto', 'sans-serif'],
    animations: {
      duration: 300,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
    },
    shortcuts: {
      copy: 'Ctrl+C',
      paste: 'Ctrl+V',
      undo: 'Ctrl+Z',
      redo: 'Ctrl+Shift+Z',
      selectAll: 'Ctrl+A',
    },
  },
};

/**
 * Gets platform-specific configuration
 */
export function getPlatformConfig() {
  const platform = detectPlatform().platform;
  return platformConfig[platform] || platformConfig.windows;
}

/**
 * Platform-specific CSS variables
 */
export function setPlatformCSSVariables() {
  if (typeof window === 'undefined') return;

  const platformInfo = detectPlatform();
  const config = getPlatformConfig();
  const root = document.documentElement;

  // Set CSS variables
  root.style.setProperty('--scrollbar-width', `${config.scrollbarWidth}px`);
  root.style.setProperty('--animation-duration', `${config.animations.duration}ms`);
  root.style.setProperty('--animation-easing', config.animations.easing);
  root.style.setProperty('--pixel-ratio', platformInfo.screenPixelRatio.toString());

  // Set platform class
  root.classList.add(`platform-${platformInfo.platform}`);
  root.classList.add(`browser-${platformInfo.browser}`);
  
  if (platformInfo.isMobile) root.classList.add('mobile');
  if (platformInfo.isTouch) root.classList.add('touch');
  if (platformInfo.hasHover) root.classList.add('has-hover');
  if (platformInfo.prefersDarkMode) root.classList.add('prefers-dark');
  if (platformInfo.prefersReducedMotion) root.classList.add('prefers-reduced-motion');

  // High DPI displays
  if (platformInfo.screenPixelRatio > 1) {
    root.classList.add('high-dpi');
  }
}

/**
 * Cross-platform file path utilities
 */
export const pathUtils = {
  normalize: (path: string): string => {
    return path.replace(/\\/g, '/');
  },
  
  join: (...paths: string[]): string => {
    return paths
      .map(path => path.replace(/^\/+|\/+$/g, ''))
      .filter(path => path.length > 0)
      .join('/');
  },
  
  getExtension: (filename: string): string => {
    const lastDot = filename.lastIndexOf('.');
    return lastDot === -1 ? '' : filename.slice(lastDot + 1).toLowerCase();
  },
};

/**
 * Cross-platform keyboard event handling
 */
export function normalizeKeyboardEvent(event: KeyboardEvent) {
  const platform = detectPlatform().platform;
  const isMac = platform === 'macos';
  
  return {
    ...event,
    cmdOrCtrl: isMac ? event.metaKey : event.ctrlKey,
    alt: event.altKey,
    shift: event.shiftKey,
    meta: event.metaKey,
    ctrl: event.ctrlKey,
  };
}

/**
 * Cross-platform clipboard utilities
 */
export const clipboardUtils = {
  async write(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        return true;
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        const success = document.execCommand('copy');
        document.body.removeChild(textArea);
        return success;
      }
    } catch {
      return false;
    }
  },

  async read(): Promise<string | null> {
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        return await navigator.clipboard.readText();
      }
      return null;
    } catch {
      return null;
    }
  },
};

/**
 * Performance optimization utilities
 */
export const performanceUtils = {
  // Debounce function for event handlers
  debounce: <T extends (...args: any[]) => any>(func: T, delay: number): T => {
    let timeoutId: NodeJS.Timeout;
    return ((...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    }) as T;
  },

  // Throttle function for scroll and resize handlers
  throttle: <T extends (...args: any[]) => any>(func: T, delay: number): T => {
    let inThrottle: boolean;
    return ((...args: Parameters<T>) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), delay);
      }
    }) as T;
  },

  // Request animation frame wrapper
  rafSchedule: (callback: () => void): number => {
    return requestAnimationFrame(callback);
  },

  // Intersection Observer helper
  createIntersectionObserver: (
    callback: IntersectionObserverCallback,
    options: IntersectionObserverInit = {}
  ): IntersectionObserver | null => {
    if (typeof window !== 'undefined' && 'IntersectionObserver' in window) {
      return new IntersectionObserver(callback, options);
    }
    return null;
  },
};

/**
 * Storage utilities with fallbacks
 */
export const storageUtils = {
  get: (key: string, defaultValue: any = null): any => {
    try {
      if (typeof window !== 'undefined' && localStorage) {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
      }
    } catch {
      // Fallback to memory storage or cookies
    }
    return defaultValue;
  },

  set: (key: string, value: any): boolean => {
    try {
      if (typeof window !== 'undefined' && localStorage) {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      }
    } catch {
      // Fallback to memory storage or cookies
    }
    return false;
  },

  remove: (key: string): boolean => {
    try {
      if (typeof window !== 'undefined' && localStorage) {
        localStorage.removeItem(key);
        return true;
      }
    } catch {
      // Handle storage not available
    }
    return false;
  },
};