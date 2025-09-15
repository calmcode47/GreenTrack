'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface PageBackgroundProps {
  variant: 'home' | 'dashboard' | 'calculator' | 'gamification' | 'community' | 'learn' | 'login' | 'register' | 'achievements';
  className?: string;
}

const PageBackground: React.FC<PageBackgroundProps> = ({ variant, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const backgroundThemes = {
    home: {
      gradient: 'from-emerald-50/30 via-teal-50/20 to-blue-50/30',
      particleColors: ['#10b981', '#06b6d4', '#3b82f6'],
      shapeColor: 'rgba(16, 185, 129, 0.1)',
    },
    dashboard: {
      gradient: 'from-blue-50/30 via-purple-50/20 to-pink-50/30',
      particleColors: ['#3b82f6', '#8b5cf6', '#ec4899'],
      shapeColor: 'rgba(59, 130, 246, 0.1)',
    },
    calculator: {
      gradient: 'from-orange-50/30 via-red-50/20 to-pink-50/30',
      particleColors: ['#f97316', '#ef4444', '#ec4899'],
      shapeColor: 'rgba(249, 115, 22, 0.1)',
    },
    gamification: {
      gradient: 'from-purple-50/30 via-pink-50/20 to-red-50/30',
      particleColors: ['#8b5cf6', '#ec4899', '#ef4444'],
      shapeColor: 'rgba(139, 92, 246, 0.1)',
    },
    community: {
      gradient: 'from-green-50/30 via-blue-50/20 to-purple-50/30',
      particleColors: ['#22c55e', '#3b82f6', '#8b5cf6'],
      shapeColor: 'rgba(34, 197, 94, 0.1)',
    },
    learn: {
      gradient: 'from-indigo-50/30 via-purple-50/20 to-pink-50/30',
      particleColors: ['#6366f1', '#8b5cf6', '#ec4899'],
      shapeColor: 'rgba(99, 102, 241, 0.1)',
    },
    login: {
      gradient: 'from-cyan-50/30 via-blue-50/20 to-indigo-50/30',
      particleColors: ['#06b6d4', '#3b82f6', '#6366f1'],
      shapeColor: 'rgba(6, 182, 212, 0.1)',
    },
    register: {
      gradient: 'from-teal-50/30 via-green-50/20 to-blue-50/30',
      particleColors: ['#14b8a6', '#22c55e', '#3b82f6'],
      shapeColor: 'rgba(20, 184, 166, 0.1)',
    },
    achievements: {
      gradient: 'from-yellow-50/30 via-orange-50/20 to-red-50/30',
      particleColors: ['#eab308', '#f97316', '#ef4444'],
      shapeColor: 'rgba(234, 179, 8, 0.1)',
    },
  };

  const theme = backgroundThemes[variant];

  // Generate animated particles
  const particles = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    size: Math.random() * 6 + 2,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 20 + 15,
    delay: Math.random() * 5,
  }));

  // Generate floating geometric shapes
  const shapes = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    size: Math.random() * 80 + 40,
    x: Math.random() * 100,
    y: Math.random() * 100,
    rotation: Math.random() * 360,
    duration: Math.random() * 25 + 20,
    delay: Math.random() * 3,
    shape: ['circle', 'square', 'triangle'][Math.floor(Math.random() * 3)],
  }));

  const renderShape = (shape: any) => {
    const baseClasses = "absolute border border-white/10 backdrop-blur-sm";
    
    switch (shape.shape) {
      case 'circle':
        return (
          <motion.div
            key={shape.id}
            className={`${baseClasses} rounded-full bg-white/5`}
            style={{
              width: shape.size,
              height: shape.size,
              left: `${shape.x}%`,
              top: `${shape.y}%`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: shape.duration,
              repeat: Infinity,
              delay: shape.delay,
              ease: 'linear',
            }}
          />
        );
      case 'square':
        return (
          <motion.div
            key={shape.id}
            className={`${baseClasses} bg-white/5`}
            style={{
              width: shape.size,
              height: shape.size,
              left: `${shape.x}%`,
              top: `${shape.y}%`,
            }}
            animate={{
              rotate: [shape.rotation, shape.rotation + 360],
              scale: [1, 1.3, 1],
              opacity: [0.1, 0.4, 0.1],
            }}
            transition={{
              duration: shape.duration,
              repeat: Infinity,
              delay: shape.delay,
              ease: 'easeInOut',
            }}
          />
        );
      case 'triangle':
        return (
          <motion.div
            key={shape.id}
            className={`${baseClasses} bg-white/5`}
            style={{
              width: shape.size,
              height: shape.size,
              left: `${shape.x}%`,
              top: `${shape.y}%`,
              clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
            }}
            animate={{
              rotate: [shape.rotation, shape.rotation - 360],
              scale: [1, 1.4, 1],
              opacity: [0.1, 0.5, 0.1],
            }}
            transition={{
              duration: shape.duration,
              repeat: Infinity,
              delay: shape.delay,
              ease: 'easeInOut',
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={`fixed inset-0 -z-10 overflow-hidden ${className}`}>
      {/* Base gradient background */}
      <motion.div
        className={`absolute inset-0 bg-gradient-to-br ${theme.gradient}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2 }}
      />

      {/* Animated mesh gradient */}
      <motion.div
        className="absolute inset-0 opacity-30"
        style={{
          background: `
            radial-gradient(circle at 20% 80%, ${theme.shapeColor} 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, ${theme.shapeColor} 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, ${theme.shapeColor} 0%, transparent 50%)
          `,
        }}
        animate={{
          background: [
            `radial-gradient(circle at 20% 80%, ${theme.shapeColor} 0%, transparent 50%),
             radial-gradient(circle at 80% 20%, ${theme.shapeColor} 0%, transparent 50%),
             radial-gradient(circle at 40% 40%, ${theme.shapeColor} 0%, transparent 50%)`,
            `radial-gradient(circle at 80% 80%, ${theme.shapeColor} 0%, transparent 50%),
             radial-gradient(circle at 20% 20%, ${theme.shapeColor} 0%, transparent 50%),
             radial-gradient(circle at 60% 60%, ${theme.shapeColor} 0%, transparent 50%)`,
            `radial-gradient(circle at 20% 80%, ${theme.shapeColor} 0%, transparent 50%),
             radial-gradient(circle at 80% 20%, ${theme.shapeColor} 0%, transparent 50%),
             radial-gradient(circle at 40% 40%, ${theme.shapeColor} 0%, transparent 50%)`,
          ],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Floating particles */}
      {particles.map((particle, index) => (
        <motion.div
          key={particle.id}
          className="absolute rounded-full blur-sm"
          style={{
            width: particle.size,
            height: particle.size,
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            background: theme.particleColors[index % theme.particleColors.length] + '40',
          }}
          animate={{
            y: [-30, -60, -30],
            x: [-15, 15, -15],
            scale: [1, 1.5, 1],
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Geometric shapes */}
      {shapes.map(renderShape)}

      {/* Animated wave pattern */}
      <div className="absolute bottom-0 left-0 right-0 h-40">
        <svg
          className="absolute bottom-0 w-full h-20"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M0,60 Q300,20 600,60 T1200,60 V120 H0 Z"
            fill="rgba(255,255,255,0.05)"
            animate={{
              d: [
                "M0,60 Q300,20 600,60 T1200,60 V120 H0 Z",
                "M0,40 Q300,80 600,40 T1200,40 V120 H0 Z",
                "M0,60 Q300,20 600,60 T1200,60 V120 H0 Z",
              ],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </svg>
      </div>

      {/* Grid pattern overlay */}
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Cpath d='M0 0h1v1H0V0zm20 0h1v1h-1V0zm0 20h1v1h-1v-1zM0 20h1v1H0v-1z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
    </div>
  );
};

export default PageBackground;