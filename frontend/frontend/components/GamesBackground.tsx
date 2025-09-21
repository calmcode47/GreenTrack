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

  // Enhanced floating orbs with more variety
  const orbs = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    size: Math.random() * 200 + 120,
    delay: i * 0.8,
    duration: Math.random() * 25 + 20,
    initialX: Math.random() * 100,
    initialY: Math.random() * 100,
  }));

  // Gaming-themed floating icons
  const gameIcons = ['🎮', '🏆', '⭐', '💎', '🚀', '⚡', '🎯', '🔥', '🌟', '🎪'];
  
  // Energy streams for live background
  const energyStreams = Array.from({ length: 6 }, (_, i) => ({
    id: i,
    delay: i * 2,
    color: ['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'][i],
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
          
          {/* Energy Particles */}
          {Array.from({ length: 3 }).map((_, j) => (
            <motion.div
              key={`particle-${stream.id}-${j}`}
              className="absolute w-2 h-2 rounded-full"
              style={{
                top: `${15 + stream.id * 15}%`,
                left: `${j * 30 + 10}%`,
                background: stream.color,
                boxShadow: `0 0 15px ${stream.color}`
              }}
              animate={{
                x: ['-50vw', '150vw'],
                scale: [0.5, 2, 0.5],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 10 + stream.id * 2,
                delay: stream.delay + j * 0.5,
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
      
      {/* Pulsing Gaming Grid */}
      <div className="absolute inset-0 opacity-10">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={`grid-${i}`}
            className="absolute"
            style={{
              left: `${(i % 10) * 10}%`,
              top: 0,
              width: '1px',
              height: '100%',
              background: 'linear-gradient(to bottom, transparent, #22c55e, transparent)',
            }}
            animate={{
              opacity: [0.1, 0.5, 0.1],
              scaleY: [1, 1.2, 1],
            }}
            transition={{
              duration: 4,
              delay: i * 0.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
        {Array.from({ length: 15 }).map((_, i) => (
          <motion.div
            key={`grid-h-${i}`}
            className="absolute"
            style={{
              top: `${(i % 15) * 6.67}%`,
              left: 0,
              height: '1px',
              width: '100%',
              background: 'linear-gradient(to right, transparent, #3b82f6, transparent)',
            }}
            animate={{
              opacity: [0.1, 0.4, 0.1],
              scaleX: [1, 1.3, 1],
            }}
            transition={{
              duration: 5,
              delay: i * 0.3,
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

      {/* Interactive Mouse Effects */}
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full opacity-10 pointer-events-none"
        style={{
          background: `radial-gradient(circle, 
            #22c55e20 0%, 
            #3b82f620 25%, 
            #8b5cf620 50%, 
            #f59e0b20 75%, 
            transparent 100%
          )`,
          left: mousePosition.x - 300,
          top: mousePosition.y - 300,
          filter: 'blur(20px)',
        }}
        animate={{
          scale: [1, 1.2, 1],
          rotate: [0, 360],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      
      {/* Central Energy Burst */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-32 origin-bottom"
            style={{
              background: `linear-gradient(to top, 
                ${['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b'][i % 4]}, 
                transparent
              )`,
              transform: `rotate(${i * 45}deg)`,
            }}
            animate={{
              scaleY: [0, 1, 0],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: 2,
              delay: i * 0.2 + Math.sin(time) * 0.5,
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