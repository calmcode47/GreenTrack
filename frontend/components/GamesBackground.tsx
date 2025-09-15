'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const GamesBackground = () => {
  const [time, setTime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(Date.now() * 0.001);
    }, 50);
    return () => clearInterval(timer);
  }, []);

  // Gaming-themed energy orbs
  const energyOrbs = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    size: Math.random() * 120 + 60,
    delay: i * 0.4,
    duration: Math.random() * 12 + 8,
    initialX: Math.random() * 100,
    initialY: Math.random() * 100,
    color: ['#10B981', '#14B8A6', '#22C55E', '#06B6D4', '#0891B2', '#059669'][i % 6],
  }));

  // Lightning effect lines
  const lightningPaths = Array.from({ length: 8 }, (_, i) => {
    const startX = Math.random() * 100;
    const startY = Math.random() * 50;
    const midX = Math.random() * 100;
    const midY = 20 + Math.random() * 60;
    const endX = Math.random() * 100;
    const endY = 50 + Math.random() * 50;
    
    return {
      id: i,
      path: `M ${startX} ${startY} Q ${midX} ${midY} ${endX} ${endY}`,
      delay: i * 0.3,
    };
  });

  return (
    <div className="fixed inset-0 overflow-hidden -z-10">
      {/* Dynamic Gradient Background */}
      <motion.div 
        className="absolute inset-0"
      animate={{
        background: [
          'linear-gradient(45deg, #10b981 0%, #059669 100%)',
          'linear-gradient(45deg, #14b8a6 0%, #0d9488 100%)',
          'linear-gradient(45deg, #06b6d4 0%, #0891b2 100%)',
          'linear-gradient(45deg, #22c55e 0%, #16a34a 100%)',
          'linear-gradient(45deg, #10b981 0%, #059669 100%)',
        ],
      }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Gaming Grid System */}
      <div className="absolute inset-0 opacity-10">
        <svg width="100%" height="100%">
          <defs>
            <pattern
              id="gameGrid"
              x="0"
              y="0"
              width="50"
              height="50"
              patternUnits="userSpaceOnUse"
            >
              <motion.rect
                width="50"
                height="50"
                fill="none"
                stroke="rgba(16, 185, 129, 0.3)"
                strokeWidth="1"
                animate={{
                  opacity: [0.3, 0.7, 0.3],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#gameGrid)" />
        </svg>
      </div>

      {/* Energy Orbs with Dynamic Colors */}
      {energyOrbs.map((orb) => (
        <motion.div
          key={orb.id}
          className="absolute rounded-full opacity-30 blur-sm"
          style={{
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle, ${orb.color}80, transparent)`,
            left: `${orb.initialX}%`,
            top: `${orb.initialY}%`,
            filter: 'blur(1px)',
          }}
          animate={{
            x: [0, 150, -100, 0],
            y: [0, -100, 80, 0],
            scale: [1, 1.4, 0.6, 1],
            rotate: [0, 360],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Lightning Effects */}
      <svg className="absolute inset-0 w-full h-full opacity-40">
        {lightningPaths.map((lightning) => (
          <motion.path
            key={lightning.id}
            d={lightning.path}
            fill="none"
            stroke="url(#lightningGradient)"
            strokeWidth="3"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: [0, 1, 0], opacity: [0, 1, 0] }}
            transition={{
              duration: 0.8,
              delay: lightning.delay,
              repeat: Infinity,
              repeatDelay: 3,
              ease: "easeInOut",
            }}
          />
        ))}
        <defs>
          <linearGradient id="lightningGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="50%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
      </svg>

      {/* Power-up Particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-3 h-3 rounded-full"
          style={{
            background: ['#10B981', '#14B8A6', '#22C55E', '#06B6D4', '#0891B2'][i % 5],
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            scale: [0, 1, 0],
            opacity: [0, 1, 0],
            rotate: [0, 360],
          }}
          transition={{
            duration: 2,
            delay: i * 0.2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Achievement Burst Effect */}
      <div className="absolute top-1/4 right-1/4">
        {Array.from({ length: 6 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-20 bg-gradient-to-t from-emerald-400 to-transparent origin-bottom"
            style={{
              transform: `rotate(${i * 60}deg)`,
            }}
            animate={{
              scaleY: [0, 1, 0],
              opacity: [0, 0.8, 0],
            }}
            transition={{
              duration: 1.5,
              delay: i * 0.1 + Math.sin(time + i) * 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Floating Gaming Icons */}
      <div className="absolute inset-0">
        {['🎮', '🏆', '⭐', '💎', '🚀', '⚡', '🎯', '🔥'].map((icon, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-20"
            style={{
              left: `${Math.random() * 90 + 5}%`,
              top: `${Math.random() * 90 + 5}%`,
            }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 20, -20, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: Math.random() * 4 + 3,
              delay: i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {icon}
          </motion.div>
        ))}
      </div>

      {/* Dynamic Wave Effects */}
      <div className="absolute inset-0">
        {Array.from({ length: 4 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-full h-1 opacity-20"
            style={{
              top: `${25 + i * 20}%`,
              background: `linear-gradient(90deg, transparent, ${
                ['#10B981', '#14B8A6', '#22C55E', '#06B6D4'][i]
              }, transparent)`,
            }}
            animate={{
              x: ['-100%', '200%'],
              scaleY: [1, 2, 1],
            }}
            transition={{
              duration: 6 + i * 2,
              delay: i * 1.5,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Pulsing Game Border */}
      <div className="absolute inset-4 border-2 border-white/10 rounded-lg">
        <motion.div
          className="absolute inset-0 border-2 rounded-lg"
          animate={{
            borderColor: ['#10B981', '#14B8A6', '#22C55E', '#06B6D4', '#10B981'],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ opacity: 0.3 }}
        />
      </div>

      {/* Spinning Rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        {Array.from({ length: 3 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute border-2 border-emerald-500/20 rounded-full"
            style={{
              width: 150 + i * 80,
              height: 150 + i * 80,
            }}
            animate={{
              rotate: [0, 360],
            }}
            transition={{
              duration: 15 + i * 5,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Energy Pulse from Center */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        {Array.from({ length: 5 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full border-2 border-emerald-400/30"
            style={{
              width: 50 + i * 30,
              height: 50 + i * 30,
              left: -(25 + i * 15),
              top: -(25 + i * 15),
            }}
            animate={{
              scale: [1, 2, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              duration: 2,
              delay: i * 0.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default GamesBackground;