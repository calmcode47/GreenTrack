'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const GamesBackground = () => {
  const [time, setTime] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(Date.now() * 0.001);
    }, 16); // 60fps
    
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      clearInterval(timer);
      window.removeEventListener('mousemove', handleMouseMove);
    };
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
      {/* Epic Gaming Universe Background */}
      <motion.div 
        className="absolute inset-0"
        animate={{
          background: [
            'radial-gradient(circle at 20% 20%, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #e94560 100%)',
            'radial-gradient(circle at 80% 30%, #0f0f23 0%, #16213e 25%, #0f3460 50%, #16537e 75%, #f39c12 100%)',
            'radial-gradient(circle at 50% 80%, #1a1a2e 0%, #16213e 25%, #533483 50%, #0f3460 75%, #27ae60 100%)',
            'radial-gradient(circle at 30% 70%, #0f0f23 0%, #533483 25%, #16537e 50%, #e94560 75%, #f39c12 100%)',
            'radial-gradient(circle at 20% 20%, #1a1a2e 0%, #16213e 25%, #0f3460 50%, #533483 75%, #e94560 100%)',
          ],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      {/* Matrix-style Digital Rain */}
      <div className="absolute inset-0">
        {Array.from({ length: 50 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-green-400 font-mono text-sm opacity-60"
            style={{
              left: `${Math.random() * 100}%`,
              top: '-20px',
            }}
            animate={{
              y: ['0vh', '120vh'],
            }}
            transition={{
              duration: Math.random() * 5 + 3,
              delay: Math.random() * 5,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            {['0', '1', '⭐', '🎮', '🏆', '💎', '🚀'][Math.floor(Math.random() * 7)]}
          </motion.div>
        ))}
      </div>

      {/* 3D Hexagonal Gaming Grid */}
      <div className="absolute inset-0 opacity-20">
        <svg width="100%" height="100%">
          <defs>
            <pattern
              id="hexGrid"
              x="0"
              y="0"
              width="60"
              height="60"
              patternUnits="userSpaceOnUse"
            >
              <motion.polygon
                points="30,5 50,17 50,42 30,54 10,42 10,17"
                fill="none"
                stroke="url(#gridGradient)"
                strokeWidth="1.5"
                animate={{
                  opacity: [0.2, 0.8, 0.2],
                  strokeWidth: [1, 2, 1],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: Math.random() * 2,
                }}
              />
            </pattern>
            <linearGradient id="gridGradient">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="50%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#hexGrid)" />
        </svg>
      </div>

      {/* Neon Gaming Orbs with Mouse Interaction */}
      {Array.from({ length: 15 }).map((_, i) => {
        const colors = ['#ff006e', '#8338ec', '#3a86ff', '#06ffa5', '#ffbe0b', '#fb5607'];
        const size = Math.random() * 150 + 50;
        return (
          <motion.div
            key={i}
            className="absolute rounded-full opacity-40"
            style={{
              width: size,
              height: size,
              background: `radial-gradient(circle, ${colors[i % colors.length]}80, ${colors[(i + 1) % colors.length]}40, transparent)`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              filter: 'blur(2px)',
              boxShadow: `0 0 ${size/2}px ${colors[i % colors.length]}60`,
            }}
            animate={{
              x: [0, mousePosition.x * 0.05, -mousePosition.x * 0.03, 0],
              y: [0, mousePosition.y * 0.03, -mousePosition.y * 0.05, 0],
              scale: [1, 1.8, 0.4, 1],
              rotate: [0, 360, -180, 0],
            }}
            transition={{
              duration: Math.random() * 8 + 6,
              delay: i * 0.3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );
      })}

      {/* Cyber Lightning Network */}
      <svg className="absolute inset-0 w-full h-full opacity-60">
        {Array.from({ length: 12 }).map((_, i) => {
          const startX = Math.random() * 100;
          const startY = Math.random() * 100;
          const endX = Math.random() * 100;
          const endY = Math.random() * 100;
          const midX1 = (startX + endX) / 2 + (Math.random() - 0.5) * 40;
          const midY1 = (startY + endY) / 2 + (Math.random() - 0.5) * 40;
          const midX2 = (startX + endX) / 2 + (Math.random() - 0.5) * 40;
          const midY2 = (startY + endY) / 2 + (Math.random() - 0.5) * 40;
          
          return (
            <motion.path
              key={i}
              d={`M ${startX} ${startY} Q ${midX1} ${midY1} ${midX2} ${midY2} T ${endX} ${endY}`}
              fill="none"
              stroke="url(#cyberGradient)"
              strokeWidth="2"
              strokeLinecap="round"
              filter="drop-shadow(0 0 10px #3b82f6)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ 
                pathLength: [0, 1, 0], 
                opacity: [0, 1, 0.3, 0],
                stroke: [
                  "url(#cyberGradient)",
                  "url(#cyberGradient2)", 
                  "url(#cyberGradient3)",
                  "url(#cyberGradient)"
                ]
              }}
              transition={{
                duration: 1.5,
                delay: i * 0.2,
                repeat: Infinity,
                repeatDelay: Math.random() * 3 + 2,
                ease: "easeInOut",
              }}
            />
          );
        })}
        <defs>
          <linearGradient id="cyberGradient">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="50%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="cyberGradient2">
            <stop offset="0%" stopColor="#06ffa5" />
            <stop offset="50%" stopColor="#3a86ff" />
            <stop offset="100%" stopColor="#ff006e" />
          </linearGradient>
          <linearGradient id="cyberGradient3">
            <stop offset="0%" stopColor="#ffbe0b" />
            <stop offset="50%" stopColor="#fb5607" />
            <stop offset="100%" stopColor="#8338ec" />
          </linearGradient>
        </defs>
      </svg>

      {/* Cyber Energy Nodes */}
      {Array.from({ length: 15 }).map((_, i) => {
        const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#06ffa5', '#ffbe0b'];
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        
        return (
          <div key={i} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
            {/* Energy Field */}
            <motion.div
              className="absolute -inset-4 rounded-full opacity-30"
              style={{
                background: `radial-gradient(circle, ${colors[i % 5]}40, transparent 70%)`,
                filter: `drop-shadow(0 0 15px ${colors[i % 5]})`
              }}
              animate={{
                scale: [0.8, 1.8, 0.8],
                opacity: [0.2, 0.7, 0.2],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                delay: i * 0.3,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            
            {/* Core Node */}
            <motion.div
              className="w-4 h-4 rounded-full relative"
              style={{
                background: `radial-gradient(circle, ${colors[i % 5]}, ${colors[i % 5]}80)`,
                boxShadow: `0 0 20px ${colors[i % 5]}`
              }}
              animate={{
                scale: [0.5, 1.5, 0.5],
                opacity: [0.4, 1, 0.4],
                rotate: [0, 360],
              }}
              transition={{
                duration: 2.5,
                delay: i * 0.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {/* Inner Light */}
              <motion.div
                className="absolute inset-1 rounded-full bg-white/60"
                animate={{
                  opacity: [0.3, 0.9, 0.3],
                  scale: [0.6, 1.2, 0.6],
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.1,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </motion.div>
          </div>
        );
      })}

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

      {/* Cyber Energy Streams */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i}>
            {/* Main Energy Stream */}
            <motion.div
              className="absolute h-2 opacity-40"
              style={{
                top: `${15 + i * 15}%`,
                width: '200%',
                background: `linear-gradient(90deg, transparent, ${
                  ['#3b82f6', '#8b5cf6', '#ec4899', '#06ffa5', '#ffbe0b', '#ff006e'][i]
                }80, ${
                  ['#3b82f6', '#8b5cf6', '#ec4899', '#06ffa5', '#ffbe0b', '#ff006e'][i]
                }, transparent)`,
                filter: `drop-shadow(0 0 10px ${
                  ['#3b82f6', '#8b5cf6', '#ec4899', '#06ffa5', '#ffbe0b', '#ff006e'][i]
                })`,
                borderRadius: '2px'
              }}
              animate={{
                x: ['-100%', '100%'],
                scaleY: [1, 3, 1],
                opacity: [0.2, 0.8, 0.2],
              }}
              transition={{
                duration: 4 + i * 1.5,
                delay: i * 0.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            
            {/* Energy Particles along Stream */}
            {Array.from({ length: 3 }).map((_, j) => (
              <motion.div
                key={`particle-${i}-${j}`}
                className="absolute w-3 h-3 rounded-full"
                style={{
                  top: `${15 + i * 15}%`,
                  left: `${j * 30 + 10}%`,
                  background: ['#3b82f6', '#8b5cf6', '#ec4899', '#06ffa5', '#ffbe0b', '#ff006e'][i],
                  boxShadow: `0 0 15px ${['#3b82f6', '#8b5cf6', '#ec4899', '#06ffa5', '#ffbe0b', '#ff006e'][i]}`
                }}
                animate={{
                  x: ['-50vw', '150vw'],
                  scale: [0.5, 1.5, 0.5],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 5 + i * 1.5,
                  delay: i * 0.8 + j * 0.5,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            ))}
          </div>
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

      {/* Cyber Holographic Rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        {Array.from({ length: 4 }).map((_, i) => {
          const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#06ffa5'];
          const size = 120 + i * 60;
          
          return (
            <div key={i} className="absolute">
              {/* Main Ring */}
              <motion.div
                className="absolute rounded-full"
                style={{
                  width: size,
                  height: size,
                  left: -size/2,
                  top: -size/2,
                  border: `2px solid ${colors[i]}40`,
                  boxShadow: `0 0 20px ${colors[i]}30, inset 0 0 20px ${colors[i]}20`,
                }}
                animate={{
                  rotate: [0, 360],
                  borderColor: [`${colors[i]}40`, `${colors[i]}80`, `${colors[i]}40`],
                }}
                transition={{
                  rotate: {
                    duration: 12 + i * 4,
                    repeat: Infinity,
                    ease: "linear",
                  },
                  borderColor: {
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
                }}
              />
              
              {/* Ring Segments */}
              {Array.from({ length: 8 }).map((_, j) => (
                <motion.div
                  key={j}
                  className="absolute w-2 h-2 rounded-full"
                  style={{
                    left: (size/2) * Math.cos((j * Math.PI * 2) / 8) - 4,
                    top: (size/2) * Math.sin((j * Math.PI * 2) / 8) - 4,
                    background: colors[i],
                    boxShadow: `0 0 10px ${colors[i]}`,
                    transform: `translate(-50%, -50%)`,
                  }}
                  animate={{
                    scale: [0.5, 1.5, 0.5],
                    opacity: [0.4, 1, 0.4],
                  }}
                  transition={{
                    duration: 2,
                    delay: j * 0.2 + i * 0.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              ))}
              
              {/* Energy Trails */}
              <motion.div
                className="absolute rounded-full border-2"
                style={{
                  width: size + 10,
                  height: size + 10,
                  left: -(size + 10)/2,
                  top: -(size + 10)/2,
                  borderColor: 'transparent',
                  borderTopColor: colors[i],
                  filter: `drop-shadow(0 0 15px ${colors[i]})`,
                }}
                animate={{
                  rotate: [0, -360],
                }}
                transition={{
                  duration: 8 + i * 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Floating Cyber Orbs */}
      {Array.from({ length: 8 }).map((_, i) => {
        const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#06ffa5', '#ffbe0b', '#ff006e', '#00f5ff', '#7c3aed'];
        const x = Math.random() * 90 + 5;
        const y = Math.random() * 90 + 5;
        const size = 40 + Math.random() * 30;
        
        return (
          <div key={i} className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
            {/* Energy Halo */}
            <motion.div
              className="absolute rounded-full opacity-20"
              style={{
                width: size * 2.5,
                height: size * 2.5,
                left: -size * 1.25,
                top: -size * 1.25,
                background: `radial-gradient(circle, ${colors[i]}60, transparent 70%)`,
                filter: `blur(10px)`,
              }}
              animate={{
                scale: [0.8, 1.5, 0.8],
                opacity: [0.1, 0.4, 0.1],
                rotate: [0, 360],
              }}
              transition={{
                duration: 6 + i * 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
            
            {/* Outer Ring */}
            <motion.div
              className="absolute rounded-full border-2"
              style={{
                width: size * 1.8,
                height: size * 1.8,
                left: -size * 0.9,
                top: -size * 0.9,
                borderColor: `${colors[i]}50`,
                boxShadow: `0 0 20px ${colors[i]}40`,
              }}
              animate={{
                rotate: [0, -360],
                borderColor: [`${colors[i]}50`, `${colors[i]}90`, `${colors[i]}50`],
              }}
              transition={{
                rotate: {
                  duration: 8,
                  repeat: Infinity,
                  ease: "linear",
                },
                borderColor: {
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              }}
            />
            
            {/* Main Orb */}
            <motion.div
              className="rounded-full relative overflow-hidden"
              style={{
                width: size,
                height: size,
                left: -size/2,
                top: -size/2,
                background: `radial-gradient(circle at 30% 30%, ${colors[i]}, ${colors[i]}80, ${colors[i]}40)`,
                boxShadow: `0 0 30px ${colors[i]}80, inset 0 0 20px ${colors[i]}40`,
              }}
              animate={{
                y: [0, -20, 0],
                scale: [1, 1.1, 1],
                boxShadow: [
                  `0 0 30px ${colors[i]}80, inset 0 0 20px ${colors[i]}40`,
                  `0 0 50px ${colors[i]}90, inset 0 0 30px ${colors[i]}60`,
                  `0 0 30px ${colors[i]}80, inset 0 0 20px ${colors[i]}40`
                ],
              }}
              transition={{
                duration: 4 + Math.random() * 3,
                delay: i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {/* Inner Shine */}
              <motion.div
                className="absolute inset-2 rounded-full bg-white/30"
                animate={{
                  opacity: [0.2, 0.6, 0.2],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              
              {/* Highlight */}
              <div 
                className="absolute top-2 left-2 w-3 h-3 rounded-full bg-white/70 blur-sm"
              />
            </motion.div>
            
            {/* Energy Particles */}
            {Array.from({ length: 4 }).map((_, j) => (
              <motion.div
                key={j}
                className="absolute w-1 h-1 rounded-full"
                style={{
                  background: colors[i],
                  boxShadow: `0 0 8px ${colors[i]}`,
                  left: (size * 0.7) * Math.cos((j * Math.PI * 2) / 4),
                  top: (size * 0.7) * Math.sin((j * Math.PI * 2) / 4),
                }}
                animate={{
                  scale: [0, 1.5, 0],
                  opacity: [0, 1, 0],
                  x: [(size * 0.7) * Math.cos((j * Math.PI * 2) / 4), (size * 1.5) * Math.cos((j * Math.PI * 2) / 4)],
                  y: [(size * 0.7) * Math.sin((j * Math.PI * 2) / 4), (size * 1.5) * Math.sin((j * Math.PI * 2) / 4)],
                }}
                transition={{
                  duration: 2,
                  delay: j * 0.3 + i * 0.2,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            ))}
          </div>
        );
      })}
      
      {/* Central Energy Core */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        {Array.from({ length: 3 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: 40 + i * 25,
              height: 40 + i * 25,
              left: -(20 + i * 12.5),
              top: -(20 + i * 12.5),
              border: `2px solid ${
                ['#3b82f6', '#8b5cf6', '#ec4899'][i]
              }60`,
              boxShadow: `0 0 25px ${
                ['#3b82f6', '#8b5cf6', '#ec4899'][i]
              }40`,
            }}
            animate={{
              scale: [1, 1.8, 1],
              opacity: [0.3, 0.8, 0.3],
              rotate: [0, 360],
            }}
            transition={{
              duration: 3 + i * 1.5,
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

export default GamesBackground;