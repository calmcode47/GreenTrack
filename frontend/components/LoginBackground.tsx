'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const LoginBackground = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const orbs = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    size: Math.random() * 200 + 100,
    delay: i * 0.5,
    duration: Math.random() * 20 + 15,
    initialX: Math.random() * 100,
    initialY: Math.random() * 100,
  }));

  const gridLines = Array.from({ length: 20 }, (_, i) => i);

  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      {/* Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50" />
      
      {/* Animated Grid */}
      <div className="absolute inset-0 opacity-10">
        {gridLines.map((i) => (
          <motion.div
            key={`v-${i}`}
            className="absolute h-full w-px bg-blue-500"
            style={{ left: `${(i / 19) * 100}%` }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              scaleY: [1, 1.2, 1],
            }}
            transition={{
              duration: 4,
              delay: i * 0.1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
        {gridLines.map((i) => (
          <motion.div
            key={`h-${i}`}
            className="absolute w-full h-px bg-purple-500"
            style={{ top: `${(i / 19) * 100}%` }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              scaleX: [1, 1.2, 1],
            }}
            transition={{
              duration: 4,
              delay: i * 0.1,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Floating Orbs */}
      {orbs.map((orb) => (
        <motion.div
          key={orb.id}
          className="absolute rounded-full opacity-20"
          style={{
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle, ${
              orb.id % 3 === 0 
                ? 'rgba(59, 130, 246, 0.8)' 
                : orb.id % 3 === 1
                ? 'rgba(147, 51, 234, 0.8)'
                : 'rgba(236, 72, 153, 0.8)'
            }, transparent)`,
            left: `${orb.initialX}%`,
            top: `${orb.initialY}%`,
          }}
          animate={{
            x: [0, 100, -50, 0],
            y: [0, -80, 120, 0],
            scale: [1, 1.2, 0.8, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Interactive Cursor Effect */}
      <motion.div
        className="absolute w-96 h-96 rounded-full opacity-5"
        style={{
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.6), transparent)',
          left: mousePosition.x - 192,
          top: mousePosition.y - 192,
          pointerEvents: 'none',
        }}
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Floating Particles */}
      {Array.from({ length: 15 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-blue-400 rounded-full opacity-30"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -50, 0],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: Math.random() * 3 + 2,
            delay: Math.random() * 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default LoginBackground;