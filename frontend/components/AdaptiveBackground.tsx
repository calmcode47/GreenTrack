'use client';

import React, { memo, lazy, Suspense } from 'react';
import { usePerformanceOptimization } from './PerformanceOptimizer';
import SimplifiedBackground from './SimplifiedBackground';

// Lazy load heavy background components
const GamesBackground = lazy(() => import('./GamesBackground'));
const DashboardBackground = lazy(() => import('./DashboardBackground'));
const ProfileBackground = lazy(() => import('./ProfileBackground'));
const AchievementsBackground = lazy(() => import('./AchievementsBackground'));
const CommunityBackground = lazy(() => import('./CommunityBackground'));
const LoginBackground = lazy(() => import('./LoginBackground'));
const LearnMoreBackground = lazy(() => import('./LearnMoreBackground'));

interface AdaptiveBackgroundProps {
  variant: 'games' | 'dashboard' | 'profile' | 'achievements' | 'community' | 'login' | 'learn';
  className?: string;
  fallback?: React.ReactNode;
}

const AdaptiveBackground = memo<AdaptiveBackgroundProps>(({
  variant,
  className = '',
  fallback = null
}) => {
  const metrics = usePerformanceOptimization();

  // Determine if we should use simplified backgrounds
  const useSimplified = metrics.shouldUseStaticBackgrounds || 
                       metrics.shouldUseSimplifiedUI || 
                       metrics.performanceLevel === 'low' ||
                       !metrics.supportsWebGL ||
                       (!metrics.hasDedicatedGPU && metrics.deviceMemory <= 4);

  // Fallback loading component
  const LoadingFallback = () => (
    fallback || <SimplifiedBackground variant={variant} className={className} />
  );

  // If using simplified mode, return lightweight component immediately
  if (useSimplified) {
    return <SimplifiedBackground variant={variant} className={className} />;
  }

  // For better performance devices, lazy load the appropriate background
  const BackgroundComponent = () => {
    switch (variant) {
      case 'games':
        return <GamesBackground />;
      case 'dashboard':
        return <DashboardBackground />;
      case 'profile':
        return <ProfileBackground />;
      case 'achievements':
        return <AchievementsBackground />;
      case 'community':
        return <CommunityBackground />;
      case 'login':
        return <LoginBackground />;
      case 'learn':
        return <LearnMoreBackground />;
      default:
        return <SimplifiedBackground variant={variant} className={className} />;
    }
  };

  return (
    <Suspense fallback={<LoadingFallback />}>
      <BackgroundComponent />
    </Suspense>
  );
});

AdaptiveBackground.displayName = 'AdaptiveBackground';

export default AdaptiveBackground;