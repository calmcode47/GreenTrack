'use client';

import React, { memo } from 'react';
import { usePerformanceOptimization } from './PerformanceOptimizer';

interface SimplifiedCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'emerald' | 'blue' | 'purple' | 'orange';
  hover?: boolean;
}

const SimplifiedCard = memo<SimplifiedCardProps>(({ 
  children, 
  className = '', 
  variant = 'default',
  hover = false
}) => {
  const metrics = usePerformanceOptimization();

  const getCardStyles = () => {
    // For very low-end devices, use minimal styling
    if (metrics.performanceLevel === 'low' || metrics.shouldUseSimplifiedUI) {
      return {
        default: 'bg-white/5 border border-white/10',
        emerald: 'bg-emerald-900/20 border border-emerald-500/20',
        blue: 'bg-blue-900/20 border border-blue-500/20',
        purple: 'bg-purple-900/20 border border-purple-500/20',
        orange: 'bg-orange-900/20 border border-orange-500/20',
      };
    }

    // For better performance devices, use enhanced styling
    return {
      default: 'bg-white/10 backdrop-blur-sm border border-white/20 shadow-lg',
      emerald: 'bg-emerald-900/30 backdrop-blur-sm border border-emerald-500/30 shadow-lg shadow-emerald-500/10',
      blue: 'bg-blue-900/30 backdrop-blur-sm border border-blue-500/30 shadow-lg shadow-blue-500/10',
      purple: 'bg-purple-900/30 backdrop-blur-sm border border-purple-500/30 shadow-lg shadow-purple-500/10',
      orange: 'bg-orange-900/30 backdrop-blur-sm border border-orange-500/30 shadow-lg shadow-orange-500/10',
    };
  };

  const styles = getCardStyles();
  const hoverClass = hover && metrics.performanceLevel !== 'low' 
    ? 'hover:scale-105 hover:shadow-xl transition-all duration-200' 
    : '';

  return (
    <div className={`rounded-lg p-6 ${styles[variant]} ${hoverClass} ${className}`}>
      {children}
    </div>
  );
});

SimplifiedCard.displayName = 'SimplifiedCard';

export default SimplifiedCard;