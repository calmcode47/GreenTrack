'use client';

import { lazy, Suspense, ComponentType, memo } from 'react';
import { usePerformanceOptimization } from './PerformanceOptimizer';

interface DynamicLoaderProps {
  fallback?: React.ComponentType;
  error?: React.ComponentType<{ error: Error }>;
  children: React.ReactNode;
}

const DefaultFallback = () => (
  <div className="flex items-center justify-center min-h-[200px]">
    <div className="animate-pulse space-y-4">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
    </div>
  </div>
);

const SimplifiedFallback = () => (
  <div className="flex items-center justify-center min-h-[200px]">
    <div className="text-gray-500">Loading...</div>
  </div>
);

// Performance-aware component wrapper
export const DynamicComponentLoader = memo<DynamicLoaderProps>(({ 
  fallback: CustomFallback, 
  error: CustomError,
  children 
}) => {
  const metrics = usePerformanceOptimization();
  
  const FallbackComponent = metrics.performanceLevel === 'low' 
    ? SimplifiedFallback 
    : (CustomFallback || DefaultFallback);

  const ErrorComponent = CustomError || (({ error }: { error: Error }) => (
    <div className="flex items-center justify-center min-h-[200px] text-red-500">
      <div>Failed to load component: {error.message}</div>
    </div>
  ));

  return (
    <Suspense fallback={<FallbackComponent />}>
      {children}
    </Suspense>
  );
});

DynamicComponentLoader.displayName = 'DynamicComponentLoader';

// Higher-order component for creating performance-aware dynamic imports
export function createDynamicComponent<T = {}>(
  importFn: () => Promise<{ default: ComponentType<T> }>,
  options?: {
    fallback?: ComponentType;
    simplified?: ComponentType<T>;
    ssr?: boolean;
  }
) {
  const { fallback, simplified, ssr = false } = options || {};

  const DynamicComponent = lazy(() => {
    // Add artificial delay for low-end devices to prevent overwhelming
    const metrics = performance.getEntriesByType('navigation')[0] as any;
    const connectionSpeed = (navigator as any)?.connection?.effectiveType || '4g';
    
    if (connectionSpeed === '2g' || connectionSpeed === 'slow-2g') {
      return new Promise(resolve => {
        setTimeout(() => resolve(importFn()), 100);
      });
    }
    
    return importFn();
  });

  const WrappedComponent = memo<T>((props) => {
    const metrics = usePerformanceOptimization();

    // Use simplified component for low-end devices if available
    if (metrics.shouldUseSimplifiedUI && simplified) {
      const SimplifiedComponent = simplified;
      return <SimplifiedComponent {...props} />;
    }

    return (
      <DynamicComponentLoader fallback={fallback}>
        <DynamicComponent {...props} />
      </DynamicComponentLoader>
    );
  });

  WrappedComponent.displayName = `Dynamic(${DynamicComponent.displayName || 'Component'})`;

  return WrappedComponent;
}

// Pre-configured dynamic components for common use cases
export const DynamicChartComponent = createDynamicComponent(
  () => import('react-chartjs-2').then(mod => ({ default: mod.Line })),
  {
    fallback: () => (
      <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-gray-500">Loading chart...</div>
      </div>
    )
  }
);

export const DynamicMotionDiv = createDynamicComponent(
  () => import('framer-motion').then(mod => ({ default: mod.motion.div })),
  {
    simplified: ({ children, ...props }: any) => <div {...props}>{children}</div>
  }
);

// Utility for preloading components based on performance
export const preloadComponent = (importFn: () => Promise<any>, condition?: boolean) => {
  const metrics = (window as any).__PERFORMANCE_METRICS__;
  
  // Only preload on high-performance devices
  if (metrics?.performanceLevel === 'high' && (condition !== false)) {
    // Use requestIdleCallback if available, otherwise setTimeout
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => importFn());
    } else {
      setTimeout(() => importFn(), 100);
    }
  }
};

// Performance monitoring for dynamic imports
export const trackComponentLoad = (componentName: string, startTime: number) => {
  const loadTime = performance.now() - startTime;
  
  if (process.env.NODE_ENV === 'development') {
    console.log(`📦 ${componentName} loaded in ${loadTime.toFixed(2)}ms`);
  }

  // Send to analytics if needed
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', 'component_load', {
      component_name: componentName,
      load_time: Math.round(loadTime),
    });
  }
};

export default DynamicComponentLoader;