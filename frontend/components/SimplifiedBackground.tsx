'use client';

import React, { memo } from 'react';

interface SimplifiedBackgroundProps {
  variant?: 'games' | 'dashboard' | 'profile' | 'achievements' | 'community' | 'login' | 'learn';
  className?: string;
}

const SimplifiedBackground = memo<SimplifiedBackgroundProps>(({ 
  variant = 'dashboard', 
  className = '' 
}) => {
  // Static gradient backgrounds optimized for performance
  const getBackgroundStyle = () => {
    switch (variant) {
      case 'games':
        return {
          background: 'linear-gradient(135deg, #1f2937 0%, #059669 25%, #3b82f6 50%, #8b5cf6 75%, #22c55e 100%)'
        };
      case 'dashboard':
        return {
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)'
        };
      case 'profile':
        return {
          background: 'linear-gradient(135deg, #1e1b4b 0%, #3730a3 50%, #7c3aed 100%)'
        };
      case 'achievements':
        return {
          background: 'linear-gradient(135deg, #14532d 0%, #166534 50%, #22c55e 100%)'
        };
      case 'community':
        return {
          background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%)'
        };
      case 'login':
        return {
          background: 'linear-gradient(135deg, #581c87 0%, #7c3aed 50%, #a855f7 100%)'
        };
      case 'learn':
        return {
          background: 'linear-gradient(135deg, #92400e 0%, #d97706 50%, #f59e0b 100%)'
        };
      default:
        return {
          background: 'linear-gradient(135deg, #1f2937 0%, #374151 50%, #6b7280 100%)'
        };
    }
  };

  return (
    <div 
      className={`fixed inset-0 overflow-hidden ${className}`} 
      style={{ zIndex: -10, ...getBackgroundStyle() }}
    >
      {/* Optional subtle pattern overlay for texture */}
      <div 
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.2) 2px, transparent 2px),
                           radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px, 25px 25px'
        }}
      />
      
      {/* Minimal accent elements that don't animate */}
      <div className="absolute top-20 left-10 w-2 h-2 bg-white/10 rounded-full" />
      <div className="absolute top-40 right-20 w-1 h-1 bg-white/20 rounded-full" />
      <div className="absolute bottom-32 left-32 w-1.5 h-1.5 bg-white/15 rounded-full" />
      <div className="absolute bottom-20 right-16 w-2 h-2 bg-white/10 rounded-full" />
    </div>
  );
});

SimplifiedBackground.displayName = 'SimplifiedBackground';

export default SimplifiedBackground;