'use client';

import React, { memo, useMemo } from 'react';
import { usePerformanceOptimization } from './PerformanceOptimizer';

interface DataPoint {
  label: string;
  value: number;
  color?: string;
}

interface SimplifiedChartProps {
  data: DataPoint[];
  type?: 'bar' | 'line' | 'pie' | 'progress';
  title?: string;
  height?: number;
  className?: string;
}

const SimplifiedChart = memo<SimplifiedChartProps>(({ 
  data, 
  type = 'bar', 
  title, 
  height = 200,
  className = '' 
}) => {
  const metrics = usePerformanceOptimization();

  const maxValue = useMemo(() => Math.max(...data.map(d => d.value)), [data]);
  
  const colors = [
    '#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', 
    '#10b981', '#6366f1', '#f97316', '#ec4899', '#84cc16'
  ];

  // For very low-end devices, show text-only representation
  if (metrics.performanceLevel === 'low' && metrics.shouldUseSimplifiedUI) {
    return (
      <div className={`p-4 bg-white/5 border border-white/10 rounded-lg ${className}`}>
        {title && <h3 className="text-lg font-semibold mb-3 text-white">{title}</h3>}
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={item.label} className="flex justify-between items-center text-sm">
              <span className="text-white/80">{item.label}</span>
              <span className="text-white font-mono">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const renderBarChart = () => (
    <div className="space-y-3">
      {data.map((item, index) => {
        const percentage = (item.value / maxValue) * 100;
        const color = item.color || colors[index % colors.length];
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex justify-between items-center text-sm">
              <span className="text-white/80">{item.label}</span>
              <span className="text-white font-mono">{item.value}</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div 
                className="h-2 rounded-full transition-all duration-500"
                style={{ 
                  width: `${percentage}%`,
                  backgroundColor: color
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderLineChart = () => {
    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 100 - ((item.value / maxValue) * 80);
      return `${x},${y}`;
    }).join(' ');

    return (
      <div className="relative">
        <svg width="100%" height={height} className="overflow-visible">
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Line */}
          <polyline
            fill="none"
            stroke={colors[0]}
            strokeWidth="2"
            points={points}
            vectorEffect="non-scaling-stroke"
          />
          
          {/* Points */}
          {data.map((item, index) => {
            const x = (index / (data.length - 1)) * 100;
            const y = 100 - ((item.value / maxValue) * 80);
            return (
              <circle
                key={index}
                cx={`${x}%`}
                cy={`${y}%`}
                r="3"
                fill={colors[0]}
                className="drop-shadow-sm"
              />
            );
          })}
        </svg>
        
        {/* Labels */}
        <div className="flex justify-between mt-2 text-xs text-white/60">
          {data.map((item, index) => (
            <span key={index}>{item.label}</span>
          ))}
        </div>
      </div>
    );
  };

  const renderProgressChart = () => {
    const totalValue = data.reduce((sum, item) => sum + item.value, 0);
    
    return (
      <div className="space-y-4">
        {/* Progress rings */}
        <div className="flex justify-center">
          <div className="relative w-32 h-32">
            <svg className="transform -rotate-90 w-32 h-32">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="8"
                fill="transparent"
              />
              {data.map((item, index) => {
                const percentage = (item.value / totalValue) * 100;
                const circumference = 2 * Math.PI * 56;
                const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
                const rotation = data.slice(0, index).reduce((acc, prev) => 
                  acc + (prev.value / totalValue) * 360, 0
                );
                
                return (
                  <circle
                    key={index}
                    cx="64"
                    cy="64"
                    r="56"
                    stroke={item.color || colors[index % colors.length]}
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={strokeDasharray}
                    strokeLinecap="round"
                    className="transition-all duration-500"
                    style={{ 
                      transformOrigin: '64px 64px',
                      transform: `rotate(${rotation}deg)`
                    }}
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-white font-bold text-lg">{totalValue}</span>
            </div>
          </div>
        </div>
        
        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 text-sm">
          {data.map((item, index) => (
            <div key={item.label} className="flex items-center space-x-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: item.color || colors[index % colors.length] }}
              />
              <span className="text-white/80 truncate">{item.label}</span>
              <span className="text-white font-mono ml-auto">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderChart = () => {
    switch (type) {
      case 'line':
        return renderLineChart();
      case 'pie':
      case 'progress':
        return renderProgressChart();
      default:
        return renderBarChart();
    }
  };

  return (
    <div className={`p-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4 text-white">{title}</h3>}
      {renderChart()}
    </div>
  );
});

SimplifiedChart.displayName = 'SimplifiedChart';

export default SimplifiedChart;