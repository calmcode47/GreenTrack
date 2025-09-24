'use client';

import React, { useEffect, useState } from 'react';

interface PerformanceMetrics {
  deviceMemory: number;
  hardwareConcurrency: number;
  connectionType: string;
  effectiveType: string;
  downlink: number;
  rtt: number;
  saveData: boolean;
  pixelRatio: number;
  screenSize: { width: number; height: number };
  performanceLevel: 'low' | 'medium' | 'high';
  shouldReduceAnimations: boolean;
  shouldOptimizeImages: boolean;
  shouldLazyLoad: boolean;
  targetFrameRate: number;
  batteryLevel?: number;
  isCharging?: boolean;
  hasDedicatedGPU: boolean;
  gpuTier: 'low' | 'medium' | 'high';
  supportsWebGL: boolean;
  shouldUseSimplifiedUI: boolean;
  shouldDisableParticles: boolean;
  shouldUseStaticBackgrounds: boolean;
}

export const usePerformanceOptimization = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    deviceMemory: 4,
    hardwareConcurrency: 4,
    connectionType: 'unknown',
    effectiveType: '4g',
    downlink: 10,
    rtt: 100,
    saveData: false,
    pixelRatio: 1,
    screenSize: { width: 1920, height: 1080 },
    performanceLevel: 'medium',
    shouldReduceAnimations: false,
    shouldOptimizeImages: false,
    shouldLazyLoad: true,
    targetFrameRate: 60,
    batteryLevel: 1,
    isCharging: true,
    hasDedicatedGPU: false,
    gpuTier: 'medium',
    supportsWebGL: false,
    shouldUseSimplifiedUI: false,
    shouldDisableParticles: false,
    shouldUseStaticBackgrounds: false,
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const detectPerformance = () => {
        const nav = navigator as any;
        const connection = nav.connection || nav.mozConnection || nav.webkitConnection;
        
        // Device capabilities
        const deviceMemory = nav.deviceMemory || 4;
        const hardwareConcurrency = nav.hardwareConcurrency || 4;
        const pixelRatio = window.devicePixelRatio || 1;
        const screenSize = {
          width: window.screen.width,
          height: window.screen.height
        };

        // Network information
        const connectionType = connection?.type || 'unknown';
        const effectiveType = connection?.effectiveType || '4g';
        const downlink = connection?.downlink || 10;
        const rtt = connection?.rtt || 100;
        const saveData = connection?.saveData || false;

        // Battery information
        let batteryLevel = 1;
        let isCharging = true;
        if ('getBattery' in nav) {
          nav.getBattery().then((battery: any) => {
            batteryLevel = battery.level;
            isCharging = battery.charging;
          }).catch(() => {});
        }

        // GPU detection
        let supportsWebGL = false;
        let hasDedicatedGPU = false;
        let gpuTier: 'low' | 'medium' | 'high' = 'low';
        
        try {
          const canvas = document.createElement('canvas');
          const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
          if (gl) {
            supportsWebGL = true;
            const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
            if (debugInfo) {
              const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
              const vendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
              
              // Check for dedicated GPU
              const gpuLowerCase = renderer.toLowerCase();
              hasDedicatedGPU = (
                gpuLowerCase.includes('nvidia') || 
                gpuLowerCase.includes('amd') || 
                gpuLowerCase.includes('radeon') ||
                gpuLowerCase.includes('geforce') ||
                gpuLowerCase.includes('quadro') ||
                (gpuLowerCase.includes('intel') && gpuLowerCase.includes('arc'))
              );
              
              // GPU tier detection based on renderer info
              if (hasDedicatedGPU) {
                if (gpuLowerCase.includes('rtx') || gpuLowerCase.includes('rx 6') || gpuLowerCase.includes('rx 7')) {
                  gpuTier = 'high';
                } else if (gpuLowerCase.includes('gtx') || gpuLowerCase.includes('rx 5') || gpuLowerCase.includes('rx 4')) {
                  gpuTier = 'medium';
                }
              } else {
                // Integrated GPU detection
                if (gpuLowerCase.includes('iris') || gpuLowerCase.includes('vega')) {
                  gpuTier = 'medium';
                }
              }
            }
          }
        } catch (e) {
          // WebGL not supported or error
        }

        // Calculate comprehensive performance score
        let performanceScore = 0;
        
        // CPU score (0-30 points)
        performanceScore += Math.min(hardwareConcurrency * 4, 30);
        
        // Memory score (0-25 points)
        if (deviceMemory >= 8) performanceScore += 25;
        else if (deviceMemory >= 4) performanceScore += 15;
        else if (deviceMemory >= 2) performanceScore += 8;
        else performanceScore += 3;
        
        // GPU score (0-25 points)
        if (supportsWebGL) {
          performanceScore += 5;
          if (hasDedicatedGPU) {
            if (gpuTier === 'high') performanceScore += 20;
            else if (gpuTier === 'medium') performanceScore += 15;
            else performanceScore += 10;
          } else {
            if (gpuTier === 'medium') performanceScore += 10;
            else performanceScore += 5;
          }
        }
        
        // Network score (0-15 points)
        if (effectiveType === '4g') performanceScore += 15;
        else if (effectiveType === '3g') performanceScore += 10;
        else if (effectiveType === '2g') performanceScore += 3;
        else performanceScore += 7;
        
        // Screen resolution penalty
        const screenArea = screenSize.width * screenSize.height;
        if (screenArea > 4147200) performanceScore -= 15; // 4K
        else if (screenArea > 2073600) performanceScore -= 8; // 1920x1080
        if (pixelRatio > 2.5) performanceScore -= 10;
        else if (pixelRatio > 1.5) performanceScore -= 5;
        
        // Battery penalty for low power devices
        if (!isCharging && batteryLevel < 0.2) performanceScore -= 10;
        else if (!isCharging && batteryLevel < 0.5) performanceScore -= 5;
        
        // Data saver penalty
        if (saveData) performanceScore -= 12;
        
        // User preference penalty
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) performanceScore -= 8;

        // Determine performance level and target frame rate
        let performanceLevel: 'low' | 'medium' | 'high';
        let targetFrameRate: number;
        
        if (performanceScore >= 75) {
          performanceLevel = 'high';
          targetFrameRate = 60;
        } else if (performanceScore >= 45) {
          performanceLevel = 'medium';
          targetFrameRate = 30;
        } else {
          performanceLevel = 'low';
          targetFrameRate = 15;
        }
        
        // Further reduce frame rate for very low-end devices
        if (deviceMemory <= 2 || hardwareConcurrency <= 2) {
          targetFrameRate = Math.min(targetFrameRate, 20);
        }
        
        if (!supportsWebGL || (!hasDedicatedGPU && deviceMemory <= 4)) {
          targetFrameRate = Math.min(targetFrameRate, 24);
        }

        // Optimization decisions
        const shouldReduceAnimations = performanceLevel === 'low' || 
                                     saveData || 
                                     (!isCharging && batteryLevel < 0.3) ||
                                     window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        const shouldOptimizeImages = performanceLevel === 'low' || 
                                   saveData || 
                                   effectiveType === '2g' || 
                                   effectiveType === 'slow-2g' ||
                                   (!isCharging && batteryLevel < 0.4);
        
        const shouldLazyLoad = performanceLevel !== 'high' || saveData;
        
        const shouldUseSimplifiedUI = performanceLevel === 'low' || 
                                    (!supportsWebGL) ||
                                    (deviceMemory <= 3 && hardwareConcurrency <= 4);
        
        const shouldDisableParticles = performanceLevel === 'low' || 
                                     !supportsWebGL || 
                                     (!hasDedicatedGPU && deviceMemory <= 4) ||
                                     (!isCharging && batteryLevel < 0.3);
        
        const shouldUseStaticBackgrounds = performanceLevel === 'low' || 
                                         !supportsWebGL ||
                                         (!hasDedicatedGPU && deviceMemory <= 3) ||
                                         targetFrameRate <= 20;

        return {
          deviceMemory,
          hardwareConcurrency,
          connectionType,
          effectiveType,
          downlink,
          rtt,
          saveData,
          pixelRatio,
          screenSize,
          performanceLevel,
          shouldReduceAnimations,
          shouldOptimizeImages,
          shouldLazyLoad,
          targetFrameRate,
          batteryLevel,
          isCharging,
          hasDedicatedGPU,
          gpuTier,
          supportsWebGL,
          shouldUseSimplifiedUI,
          shouldDisableParticles,
          shouldUseStaticBackgrounds,
        };
      };

      const updateMetrics = () => {
        setMetrics(detectPerformance());
      };

      // Initial detection
      updateMetrics();

      // Listen for network changes
      const connection = (navigator as any).connection;
      if (connection) {
        connection.addEventListener('change', updateMetrics);
      }

      // Listen for preference changes
      const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionQuery.addEventListener('change', updateMetrics);

      return () => {
        if (connection) {
          connection.removeEventListener('change', updateMetrics);
        }
        reducedMotionQuery.removeEventListener('change', updateMetrics);
      };
    }
  }, []);

  return metrics;
};

// Performance-aware image component
interface OptimizedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  width,
  height,
  priority = false,
  className = '',
  ...props
}) => {
  const metrics = usePerformanceOptimization();
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(!metrics.shouldLazyLoad || priority);

  useEffect(() => {
    if (!metrics.shouldLazyLoad || priority) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '50px' }
    );

    const imgElement = document.querySelector(`[data-src="${src}"]`);
    if (imgElement) {
      observer.observe(imgElement);
    }

    return () => observer.disconnect();
  }, [src, metrics.shouldLazyLoad, priority]);

  const getOptimizedSrc = () => {
    if (!metrics.shouldOptimizeImages) return src;
    
    // Add optimization parameters based on performance
    const url = new URL(src, window.location.origin);
    
    if (metrics.performanceLevel === 'low') {
      url.searchParams.set('quality', '60');
      url.searchParams.set('format', 'webp');
    } else if (metrics.performanceLevel === 'medium') {
      url.searchParams.set('quality', '80');
      url.searchParams.set('format', 'webp');
    }
    
    if (width && height) {
      url.searchParams.set('w', width.toString());
      url.searchParams.set('h', height.toString());
    }
    
    return url.toString();
  };

  const handleLoad = () => {
    setIsLoaded(true);
  };

  if (!isInView) {
    return (
      <div
        data-src={src}
        className={`bg-gray-200 animate-pulse ${className}`}
        style={{ width, height }}
      />
    );
  }

  return (
    <img
      src={getOptimizedSrc()}
      alt={alt}
      width={width}
      height={height}
      className={`transition-opacity duration-300 ${
        isLoaded ? 'opacity-100' : 'opacity-0'
      } ${className}`}
      onLoad={handleLoad}
      loading={priority ? 'eager' : 'lazy'}
      {...props}
    />
  );
};

// Performance-aware animation wrapper
interface OptimizedAnimationProps {
  children: React.ReactNode;
  animation: string;
  fallback?: React.ReactNode;
  className?: string;
}

export const OptimizedAnimation: React.FC<OptimizedAnimationProps> = ({
  children,
  animation,
  fallback,
  className = '',
}) => {
  const metrics = usePerformanceOptimization();

  if (metrics.shouldReduceAnimations) {
    return (
      <div className={className}>
        {fallback || children}
      </div>
    );
  }

  return (
    <div className={`${animation} ${className}`}>
      {children}
    </div>
  );
};

// Frame rate limiter hook
const useFrameRateLimiter = (targetFPS: number) => {
  useEffect(() => {
    let lastTime = 0;
    const interval = 1000 / targetFPS;
    
    const limitAnimations = () => {
      // Throttle requestAnimationFrame calls
      const originalRAF = window.requestAnimationFrame;
      window.requestAnimationFrame = (callback) => {
        return originalRAF((time) => {
          if (time - lastTime >= interval) {
            lastTime = time;
            callback(time);
          }
        });
      };
    };
    
    if (targetFPS < 60) {
      limitAnimations();
    }
    
    return () => {
      // Cleanup if needed
    };
  }, [targetFPS]);
};

// Performance monitoring component
export const PerformanceMonitor: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const metrics = usePerformanceOptimization();
  
  // Apply frame rate limiting
  useFrameRateLimiter(metrics.targetFrameRate);

  useEffect(() => {
    // Apply performance-based optimizations to the document
    const html = document.documentElement;
    
    // Remove all previous performance classes
    html.classList.remove('performance-low', 'performance-medium', 'performance-high');
    html.classList.remove('reduce-animations', 'optimize-images', 'lazy-load', 'save-data');
    html.classList.remove('simplified-ui', 'disable-particles', 'static-backgrounds');
    html.classList.remove('gpu-low', 'gpu-medium', 'gpu-high', 'no-webgl', 'dedicated-gpu');
    html.classList.remove('low-battery', 'not-charging');
    
    // Add performance level classes
    html.classList.add(`performance-${metrics.performanceLevel}`);
    
    // Add optimization classes
    if (metrics.shouldReduceAnimations) html.classList.add('reduce-animations');
    if (metrics.shouldOptimizeImages) html.classList.add('optimize-images');
    if (metrics.shouldLazyLoad) html.classList.add('lazy-load');
    if (metrics.saveData) html.classList.add('save-data');
    if (metrics.shouldUseSimplifiedUI) html.classList.add('simplified-ui');
    if (metrics.shouldDisableParticles) html.classList.add('disable-particles');
    if (metrics.shouldUseStaticBackgrounds) html.classList.add('static-backgrounds');
    
    // Add GPU-related classes
    html.classList.add(`gpu-${metrics.gpuTier}`);
    if (!metrics.supportsWebGL) html.classList.add('no-webgl');
    if (metrics.hasDedicatedGPU) html.classList.add('dedicated-gpu');
    
    // Add battery classes
    if (metrics.batteryLevel && metrics.batteryLevel < 0.3) html.classList.add('low-battery');
    if (!metrics.isCharging) html.classList.add('not-charging');
    
    // Set CSS custom properties for dynamic optimization
    html.style.setProperty('--performance-level', metrics.performanceLevel);
    html.style.setProperty('--target-fps', metrics.targetFrameRate.toString());
    html.style.setProperty('--animation-duration', 
      metrics.shouldReduceAnimations ? '0.05s' : metrics.performanceLevel === 'low' ? '0.15s' : '0.3s'
    );
    html.style.setProperty('--transition-duration', 
      metrics.shouldReduceAnimations ? '0.05s' : metrics.performanceLevel === 'low' ? '0.1s' : '0.2s'
    );
    html.style.setProperty('--blur-amount', 
      metrics.performanceLevel === 'low' ? '2px' : metrics.performanceLevel === 'medium' ? '5px' : '10px'
    );
    html.style.setProperty('--shadow-complexity', 
      metrics.performanceLevel === 'low' ? '0 2px 4px' : metrics.performanceLevel === 'medium' ? '0 4px 8px' : '0 8px 16px'
    );
    html.style.setProperty('--gradient-complexity', 
      metrics.performanceLevel === 'low' ? '2' : metrics.performanceLevel === 'medium' ? '3' : '5'
    );
    
    // Memory-based optimizations
    html.style.setProperty('--memory-level', metrics.deviceMemory.toString());
    if (metrics.deviceMemory <= 2) {
      html.classList.add('very-low-memory');
    } else if (metrics.deviceMemory <= 4) {
      html.classList.add('low-memory');
    }
    
    // Disable certain CSS features for low-end devices
    if (metrics.performanceLevel === 'low') {
      html.style.setProperty('--backdrop-filter', 'none');
      html.style.setProperty('--will-change', 'auto');
    } else {
      html.style.setProperty('--backdrop-filter', 'blur(10px)');
      html.style.setProperty('--will-change', 'transform');
    }
    
    // Log performance metrics in development
    if (process.env.NODE_ENV === 'development') {
      console.group('🚀 Performance Metrics');
      console.log('Performance Level:', metrics.performanceLevel);
      console.log('Target FPS:', metrics.targetFrameRate);
      console.log('Device Memory:', metrics.deviceMemory + 'GB');
      console.log('CPU Cores:', metrics.hardwareConcurrency);
      console.log('GPU Tier:', metrics.gpuTier);
      console.log('WebGL Support:', metrics.supportsWebGL);
      console.log('Dedicated GPU:', metrics.hasDedicatedGPU);
      console.log('Optimizations:', {
        reduceAnimations: metrics.shouldReduceAnimations,
        optimizeImages: metrics.shouldOptimizeImages,
        simplifiedUI: metrics.shouldUseSimplifiedUI,
        disableParticles: metrics.shouldDisableParticles,
        staticBackgrounds: metrics.shouldUseStaticBackgrounds,
      });
      console.groupEnd();
    }
  }, [metrics]);

  return <>{children}</>;
};

export default PerformanceMonitor;