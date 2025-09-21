'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const GamesBackground = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [time, setTime] = useState(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    
    // Animate time for live effects
    const interval = setInterval(() => {
      setTime(Date.now() * 0.001);
    }, 50);
    
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(interval);
    };
  }, []);

  // Optimized floating orbs - reduced count for better performance
  const orbs = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    size: Math.random() * 150 + 100,
    delay: i * 1.2,
    duration: Math.random() * 20 + 15,
    initialX: Math.random() * 100,
    initialY: Math.random() * 100,
  }));

  // Reduced gaming-themed floating icons
  const gameIcons = ['🎮', '🏆', '⭐', '💎', '🚀', '⚡'];
  
  // Optimized energy streams - reduced count
  const energyStreams = Array.from({ length: 3 }, (_, i) => ({
    id: i,
    delay: i * 3,
    color: ['#22c55e', '#3b82f6', '#8b5cf6'][i],
  }));

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ zIndex: -10 }}>
      {/* Live Animated Gaming Background */}
      <motion.div 
        className="absolute inset-0"
        animate={{
          background: [
            'radial-gradient(circle at 20% 20%, #1f2937 0%, #1e40af 25%, #059669 50%, #7c3aed 75%, #dc2626 100%)',
            'radial-gradient(circle at 80% 30%, #1f2937 0%, #059669 25%, #3b82f6 50%, #f59e0b 75%, #8b5cf6 100%)',
            'radial-gradient(circle at 50% 80%, #1f2937 0%, #7c3aed 25%, #dc2626 50%, #1e40af 75%, #22c55e 100%)',
            'radial-gradient(circle at 30% 70%, #1f2937 0%, #f59e0b 25%, #8b5cf6 50%, #059669 75%, #3b82f6 100%)',
            'radial-gradient(circle at 20% 20%, #1f2937 0%, #1e40af 25%, #059669 50%, #7c3aed 75%, #dc2626 100%)',
          ],
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      {/* Live Energy Streams */}
      {energyStreams.map((stream) => (
        <div key={stream.id}>
          <motion.div
            className="absolute h-1 opacity-40"
            style={{
              top: `${15 + stream.id * 15}%`,
              width: '150%',
              background: `linear-gradient(90deg, transparent, ${stream.color}80, ${stream.color}, transparent)`,
              filter: `drop-shadow(0 0 10px ${stream.color})`,
              borderRadius: '2px'
            }}
            animate={{
              x: ['-100%', '100%'],
              scaleY: [1, 2, 1],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              duration: 8 + stream.id * 2,
              delay: stream.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          
          {/* Optimized Energy Particles - reduced count */}
          {Array.from({ length: 1 }).map((_, j) => (
            <motion.div
              key={`particle-${stream.id}-${j}`}
              className="absolute w-2 h-2 rounded-full"
              style={{
                top: `${15 + stream.id * 15}%`,
                left: `${j * 50 + 25}%`,
                background: stream.color,
                boxShadow: `0 0 10px ${stream.color}`
              }}
              animate={{
                x: ['-50vw', '150vw'],
                scale: [0.5, 1.5, 0.5],
                opacity: [0, 0.8, 0],
              }}
              transition={{
                duration: 12 + stream.id * 2,
                delay: stream.delay + j * 1,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}
        </div>
      ))}
      
      {/* Floating Gaming Icons */}
      {gameIcons.map((icon, i) => (
        <motion.div
          key={i}
          className="absolute text-3xl opacity-30"
          style={{
            left: `${Math.random() * 90 + 5}%`,
            top: `${Math.random() * 90 + 5}%`,
          }}
          animate={{
            y: [0, -40, 0],
            rotate: [0, 360],
            scale: [1, 1.5, 1],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: Math.random() * 8 + 6,
            delay: i * 0.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {icon}
        </motion.div>
      ))}
      
      {/* Simplified Gaming Grid - reduced complexity */}
      <div className="absolute inset-0 opacity-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={`grid-${i}`}
            className="absolute"
            style={{
              left: `${(i % 4) * 25}%`,
              top: 0,
              width: '1px',
              height: '100%',
              background: 'linear-gradient(to bottom, transparent, #22c55e, transparent)',
            }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              scaleY: [1, 1.1, 1],
            }}
            transition={{
              duration: 6,
              delay: i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Enhanced Floating Orbs */}
      {orbs.map((orb) => (
        <motion.div
          key={orb.id}
          className="absolute rounded-full opacity-25"
          style={{
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle at 30% 30%, ${
              orb.id % 4 === 0 
                ? '#22c55e' 
                : orb.id % 4 === 1
                ? '#3b82f6'
                : orb.id % 4 === 2
                ? '#8b5cf6'
                : '#f59e0b'
            }, ${
              orb.id % 4 === 0 
                ? '#22c55e80' 
                : orb.id % 4 === 1
                ? '#3b82f680'
                : orb.id % 4 === 2
                ? '#8b5cf680'
                : '#f59e0b80'
            }, transparent)`,
            left: `${orb.initialX}%`,
            top: `${orb.initialY}%`,
            boxShadow: `0 0 ${orb.size / 3}px ${
              orb.id % 4 === 0 
                ? '#22c55e40' 
                : orb.id % 4 === 1
                ? '#3b82f640'
                : orb.id % 4 === 2
                ? '#8b5cf640'
                : '#f59e0b40'
            }`,
          }}
          animate={{
            x: [0, Math.sin(time + orb.id) * 150, Math.cos(time + orb.id) * 100, 0],
            y: [0, Math.cos(time + orb.id) * 120, Math.sin(time + orb.id) * 80, 0],
            scale: [1, 1.4, 0.8, 1],
            rotate: [0, 360],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Inner glow effect */}
          <motion.div
            className="absolute inset-4 rounded-full opacity-60"
            style={{
              background: `radial-gradient(circle, ${
                orb.id % 4 === 0 
                  ? '#22c55e' 
                  : orb.id % 4 === 1
                  ? '#3b82f6'
                  : orb.id % 4 === 2
                  ? '#8b5cf6'
                  : '#f59e0b'
              }40, transparent)`,
            }}
            animate={{
              scale: [0.8, 1.2, 0.8],
              opacity: [0.4, 0.8, 0.4],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>
      ))}

      {/* Simplified Interactive Mouse Effects */}
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full opacity-5 pointer-events-none"
        style={{
          background: `radial-gradient(circle, 
            #22c55e20 0%, 
            #3b82f620 50%, 
            transparent 100%
          )`,
          left: mousePosition.x - 200,
          top: mousePosition.y - 200,
          filter: 'blur(15px)',
        }}
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
};

export default GamesBackground;