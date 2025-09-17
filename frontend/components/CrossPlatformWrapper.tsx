'use client';

import React, { useEffect, useState } from 'react';

interface PlatformInfo {
  isWindows: boolean;
  isMac: boolean;
  isLinux: boolean;
  isTouch: boolean;
  isHighDPI: boolean;
  prefersReducedMotion: boolean;
  prefersDarkMode: boolean;
  screenWidth: number;
  screenHeight: number;
  supportsBackdropFilter?: boolean;
  supportsContainerQueries?: boolean;
  browserEngine?: string;
  performanceLevel?: 'low' | 'medium' | 'high';
}

interface CrossPlatformWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export const CrossPlatformWrapper: React.FC<CrossPlatformWrapperProps> = ({ 
  children, 
  className = '' 
}) => {
  const [platformInfo, setPlatformInfo] = useState<PlatformInfo>({
    isWindows: false,
    isMac: false,
    isLinux: false,
    isTouch: false,
    isHighDPI: false,
    prefersReducedMotion: false,
    prefersDarkMode: false,
    screenWidth: 1920,
    screenHeight: 1080,
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const detectPlatform = () => {
        const userAgent = navigator.userAgent.toLowerCase();
        const platform = navigator.platform.toLowerCase();
        
        return {
          isWindows: platform.includes('win') || userAgent.includes('windows'),
          isMac: platform.includes('mac') || userAgent.includes('macintosh'),
          isLinux: platform.includes('linux'),
          isTouch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
          isHighDPI: window.devicePixelRatio > 1,
          prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          prefersDarkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
          screenWidth: window.innerWidth,
          screenHeight: window.innerHeight,
        };
      };

      const updatePlatformInfo = () => {
        setPlatformInfo(detectPlatform());
      };

      // Initial detection
      updatePlatformInfo();

      // Listen for changes
      const mediaQueries = [
        window.matchMedia('(prefers-reduced-motion: reduce)'),
        window.matchMedia('(prefers-color-scheme: dark)'),
      ];

      mediaQueries.forEach(mq => {
        mq.addEventListener('change', updatePlatformInfo);
      });

      window.addEventListener('resize', updatePlatformInfo);
      window.addEventListener('orientationchange', updatePlatformInfo);

      return () => {
        mediaQueries.forEach(mq => {
          mq.removeEventListener('change', updatePlatformInfo);
        });
        window.removeEventListener('resize', updatePlatformInfo);
        window.removeEventListener('orientationchange', updatePlatformInfo);
      };
    }
  }, []);

  // Generate platform-specific classes
  const getPlatformClasses = () => {
    const classes = [];
    
    if (platformInfo.isWindows) classes.push('platform-windows');
    if (platformInfo.isMac) classes.push('platform-mac');
    if (platformInfo.isLinux) classes.push('platform-linux');
    if (platformInfo.isTouch) classes.push('touch-device');
    if (platformInfo.isHighDPI) classes.push('high-dpi');
    if (platformInfo.prefersReducedMotion) classes.push('reduced-motion');
    if (platformInfo.prefersDarkMode) classes.push('dark-mode-preferred');
    
    // Responsive classes
    if (platformInfo.screenWidth < 640) classes.push('screen-mobile');
    else if (platformInfo.screenWidth < 768) classes.push('screen-tablet');
    else if (platformInfo.screenWidth < 1024) classes.push('screen-desktop-sm');
    else classes.push('screen-desktop');
    
    return classes.join(' ');
  };

  const combinedClassName = `${getPlatformClasses()} ${className}`.trim();

  return (
    <div className={combinedClassName} data-platform-info={JSON.stringify(platformInfo)}>
      {children}
    </div>
  );
};

// Hook for accessing platform information
export const usePlatform = () => {
  const [platformInfo, setPlatformInfo] = useState<PlatformInfo>({
    isWindows: false,
    isMac: false,
    isLinux: false,
    isTouch: false,
    isHighDPI: false,
    prefersReducedMotion: false,
    prefersDarkMode: false,
    screenWidth: 1920,
    screenHeight: 1080,
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const detectPlatform = () => {
        const userAgent = navigator.userAgent.toLowerCase();
        const platform = navigator.platform.toLowerCase();
        
        return {
          isWindows: platform.includes('win') || userAgent.includes('windows'),
          isMac: platform.includes('mac') || userAgent.includes('macintosh'),
          isLinux: platform.includes('linux'),
          isTouch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
          isHighDPI: window.devicePixelRatio > 1,
          prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          prefersDarkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
          screenWidth: window.innerWidth,
          screenHeight: window.innerHeight,
        };
      };

      const updatePlatformInfo = () => {
        setPlatformInfo(detectPlatform());
      };

      updatePlatformInfo();

      const mediaQueries = [
        window.matchMedia('(prefers-reduced-motion: reduce)'),
        window.matchMedia('(prefers-color-scheme: dark)'),
      ];

      mediaQueries.forEach(mq => {
        mq.addEventListener('change', updatePlatformInfo);
      });

      window.addEventListener('resize', updatePlatformInfo);
      window.addEventListener('orientationchange', updatePlatformInfo);

      return () => {
        mediaQueries.forEach(mq => {
          mq.removeEventListener('change', updatePlatformInfo);
        });
        window.removeEventListener('resize', updatePlatformInfo);
        window.removeEventListener('orientationchange', updatePlatformInfo);
      };
    }
  }, []);

  return platformInfo;
};

// Cross-platform button component
interface CrossPlatformButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const CrossPlatformButton: React.FC<CrossPlatformButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const platform = usePlatform();

  const getButtonClasses = () => {
    const baseClasses = 'btn-platform font-platform transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';
    
    const variantClasses = {
      primary: 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 focus:ring-green-500',
      secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
      outline: 'border-2 border-green-600 text-green-600 hover:bg-green-600 hover:text-white focus:ring-green-500',
    };

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };

    // Platform-specific adjustments
    let platformClasses = '';
    if (platform.isWindows) {
      platformClasses = 'rounded-windows shadow-windows font-windows';
    } else if (platform.isMac) {
      platformClasses = 'rounded-mac shadow-mac font-mac';
    } else {
      platformClasses = 'rounded-lg shadow-lg';
    }

    // Touch device adjustments
    if (platform.isTouch) {
      platformClasses += ' touch-target';
    }

    // Reduced motion adjustments
    if (platform.prefersReducedMotion) {
      platformClasses += ' animate-none-reduced';
    }

    return `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${platformClasses} ${className}`.trim();
  };

  return (
    <button className={getButtonClasses()} {...props}>
      {children}
    </button>
  );
};

// Cross-platform input component
interface CrossPlatformInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const CrossPlatformInput: React.FC<CrossPlatformInputProps> = ({
  label,
  error,
  className = '',
  ...props
}) => {
  const platform = usePlatform();

  const getInputClasses = () => {
    const baseClasses = 'w-full px-3 py-2 border focus:outline-none focus:ring-2 focus:ring-offset-1 transition-colors duration-200';
    
    let platformClasses = '';
    if (platform.isWindows) {
      platformClasses = 'rounded-windows border-windows-neutral-130 focus:border-windows-blue focus:ring-windows-blue font-windows';
    } else if (platform.isMac) {
      platformClasses = 'rounded-mac border-gray-300 focus:border-blue-500 focus:ring-blue-500 font-mac';
    } else {
      platformClasses = 'rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500';
    }

    if (error) {
      platformClasses += ' border-red-500 focus:border-red-500 focus:ring-red-500';
    }

    return `${baseClasses} ${platformClasses} ${className}`.trim();
  };

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700 font-platform">
          {label}
        </label>
      )}
      <input className={getInputClasses()} {...props} />
      {error && (
        <p className="text-sm text-red-600 font-platform">{error}</p>
      )}
    </div>
  );
};

// Cross-platform card component
interface CrossPlatformCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export const CrossPlatformCard: React.FC<CrossPlatformCardProps> = ({
  children,
  className = '',
  hover = true,
}) => {
  const platform = usePlatform();

  const getCardClasses = () => {
    const baseClasses = 'bg-white p-6 font-platform';
    
    let platformClasses = '';
    if (platform.isWindows) {
      platformClasses = 'rounded-windows shadow-windows border border-windows-neutral-30';
      if (hover) platformClasses += ' hover:shadow-windows-lg';
    } else if (platform.isMac) {
      platformClasses = 'rounded-mac shadow-mac';
      if (hover) platformClasses += ' hover:shadow-mac-lg';
    } else {
      platformClasses = 'rounded-lg shadow-lg';
      if (hover) platformClasses += ' hover:shadow-xl';
    }

    if (hover && !platform.prefersReducedMotion) {
      platformClasses += ' transition-shadow duration-200';
    }

    return `${baseClasses} ${platformClasses} ${className}`.trim();
  };

  return (
    <div className={getCardClasses()}>
      {children}
    </div>
  );
};

export default CrossPlatformWrapper;