'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const RegisterBackground = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const geometricShapes = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    type: ['triangle', 'square', 'hexagon'][i % 3],
    size: Math.random() * 80 + 40,
    delay: i * 0.3,
    duration: Math.random() * 15 + 10,
    initialX: Math.random() * 100,
    initialY: Math.random() * 100,
  }));

  const renderShape = (shape: any) => {
    const baseClasses = "absolute opacity-15";
    const colors = [
      'border-emerald-400 bg-emerald-100',
      'border-teal-400 bg-teal-100', 
      'border-cyan-400 bg-cyan-100'
    ];

    switch (shape.type) {
      case 'triangle':
        return (
          <motion.div
            key={shape.id}
            className={`${baseClasses} ${colors[shape.id % 3]}`}
            style={{
              width: 0,
              height: 0,
              borderLeft: `${shape.size / 2}px solid transparent`,
              borderRight: `${shape.size / 2}px solid transparent`,
              borderBottom: `${shape.size}px solid currentColor`,
              left: `${shape.initialX}%`,
              top: `${shape.initialY}%`,
            }}
            animate={{
              rotate: [0, 120, 240, 360],
              scale: [1, 1.3, 0.7, 1],
              x: [0, 50, -30, 0],
              y: [0, -40, 60, 0],
            }}
            transition={{
              duration: shape.duration,
              delay: shape.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );
      case 'square':
        return (
          <motion.div
            key={shape.id}
            className={`${baseClasses} ${colors[shape.id % 3]} border-2`}
            style={{
              width: shape.size,
              height: shape.size,
              left: `${shape.initialX}%`,
              top: `${shape.initialY}%`,
            }}
            animate={{
              rotate: [0, 90, 180, 270, 360],
              scale: [1, 0.8, 1.2, 1],
              x: [0, -60, 40, 0],
              y: [0, 80, -50, 0],
            }}
            transition={{
              duration: shape.duration,
              delay: shape.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );
      case 'hexagon':
        return (
          <motion.div
            key={shape.id}
            className={`${baseClasses} ${colors[shape.id % 3]}`}
            style={{
              width: shape.size,
              height: shape.size * 0.866,
              background: 'currentColor',
              clipPath: 'polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)',
              left: `${shape.initialX}%`,
              top: `${shape.initialY}%`,
            }}
            animate={{
              rotate: [0, 60, 120, 180, 240, 300, 360],
              scale: [1, 1.1, 0.9, 1],
              x: [0, 70, -40, 0],
              y: [0, -60, 80, 0],
            }}
            transition={{
              duration: shape.duration,
              delay: shape.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50" />
      
      {/* Parallax Wave Effect */}
      <div className="absolute inset-0">
        {Array.from({ length: 5 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-full h-32 opacity-10"
            style={{
              top: `${20 + i * 15}%`,
              background: `linear-gradient(90deg, transparent, ${
                i % 2 === 0 ? 'rgba(16, 185, 129, 0.3)' : 'rgba(20, 184, 166, 0.3)'
              }, transparent)`,
              transform: `translateX(${scrollY * (0.1 + i * 0.05)}px)`,
            }}
            animate={{
              x: ['-100%', '100%'],
            }}
            transition={{
              duration: 20 + i * 5,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Geometric Shapes */}
      {geometricShapes.map((shape) => renderShape(shape))}

      {/* Floating Dots Pattern */}
      <div className="absolute inset-0 opacity-20">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-emerald-400 rounded-full"
            style={{
              left: `${(i % 10) * 10 + 5}%`,
              top: `${Math.floor(i / 10) * 20 + 10}%`,
            }}
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: 3,
              delay: i * 0.1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Animated Connecting Lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10">
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.line
            key={i}
            x1={`${i * 20}%`}
            y1="0%"
            x2={`${(i + 1) * 20}%`}
            y2="100%"
            stroke="url(#gradient)"
            strokeWidth="1"
            animate={{
              pathLength: [0, 1, 0],
              opacity: [0, 0.5, 0],
            }}
            transition={{
              duration: 4,
              delay: i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgb(16, 185, 129)" />
            <stop offset="50%" stopColor="rgb(20, 184, 166)" />
            <stop offset="100%" stopColor="rgb(6, 182, 212)" />
          </linearGradient>
        </defs>
      </svg>

      {/* Ripple Effect */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        {Array.from({ length: 4 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute border-2 border-emerald-300 rounded-full opacity-20"
            style={{
              width: 100 + i * 50,
              height: 100 + i * 50,
              left: -(50 + i * 25),
              top: -(50 + i * 25),
            }}
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.2, 0.1, 0.2],
            }}
            transition={{
              duration: 3,
              delay: i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default RegisterBackground;