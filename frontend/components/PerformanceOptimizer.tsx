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

        // Calculate performance level
        let performanceScore = 0;
        
        // CPU score (0-40 points)
        performanceScore += Math.min(hardwareConcurrency * 5, 40);
        
        // Memory score (0-30 points)
        performanceScore += Math.min(deviceMemory * 5, 30);
        
        // Network score (0-20 points)
        if (effectiveType === '4g') performanceScore += 20;
        else if (effectiveType === '3g') performanceScore += 15;
        else if (effectiveType === '2g') performanceScore += 5;
        else performanceScore += 10;
        
        // Screen penalty for high resolution
        const screenArea = screenSize.width * screenSize.height;
        if (screenArea > 2073600) performanceScore -= 10; // 1920x1080
        if (pixelRatio > 2) performanceScore -= 5;
        
        // Data saver penalty
        if (saveData) performanceScore -= 15;

        let performanceLevel: 'low' | 'medium' | 'high';
        if (performanceScore >= 70) performanceLevel = 'high';
        else if (performanceScore >= 40) performanceLevel = 'medium';
        else performanceLevel = 'low';

        // Optimization decisions
        const shouldReduceAnimations = performanceLevel === 'low' || 
                                     saveData || 
                                     window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        const shouldOptimizeImages = performanceLevel === 'low' || 
                                   saveData || 
                                   effectiveType === '2g' || 
                                   effectiveType === 'slow-2g';
        
        const shouldLazyLoad = performanceLevel !== 'high' || saveData;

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

// Performance monitoring component
export const PerformanceMonitor: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const metrics = usePerformanceOptimization();

  useEffect(() => {
    // Apply performance-based optimizations to the document
    const html = document.documentElement;
    
    // Add performance classes
    html.classList.toggle('performance-low', metrics.performanceLevel === 'low');
    html.classList.toggle('performance-medium', metrics.performanceLevel === 'medium');
    html.classList.toggle('performance-high', metrics.performanceLevel === 'high');
    
    // Add optimization classes
    html.classList.toggle('reduce-animations', metrics.shouldReduceAnimations);
    html.classList.toggle('optimize-images', metrics.shouldOptimizeImages);
    html.classList.toggle('lazy-load', metrics.shouldLazyLoad);
    html.classList.toggle('save-data', metrics.saveData);
    
    // Set CSS custom properties for dynamic optimization
    html.style.setProperty('--performance-level', metrics.performanceLevel);
    html.style.setProperty('--animation-duration', 
      metrics.shouldReduceAnimations ? '0.1s' : '0.3s'
    );
    html.style.setProperty('--transition-duration', 
      metrics.shouldReduceAnimations ? '0.1s' : '0.2s'
    );
    
    // Log performance metrics in development
    if (process.env.NODE_ENV === 'development') {
      console.log('Performance Metrics:', metrics);
    }
  }, [metrics]);

  return <>{children}</>;
};

export default PerformanceMonitor;