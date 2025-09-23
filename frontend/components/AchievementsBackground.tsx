'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// Modern floating particle system
class ModernParticle {
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.reset();
  }

  canvas: HTMLCanvasElement;
  x: number = 0;
  y: number = 0;
  vx: number = 0;
  vy: number = 0;
  size: number = 0;
  opacity: number = 0;
  hue: number = 0;
  pulse: number = 0;
  pulseSpeed: number = 0;
  life: number = 0;
  maxLife: number = 0;

  reset() {
    this.x = Math.random() * this.canvas.width;
    this.y = this.canvas.height + 50;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = -Math.random() * 2 - 0.5;
    this.size = Math.random() * 6 + 3;
    this.opacity = Math.random() * 0.7 + 0.3;
    this.hue = Math.random() < 0.3 ? 220 + Math.random() * 40 : // Blues
               Math.random() < 0.6 ? 280 + Math.random() * 40 : // Purples
               160 + Math.random() * 40; // Greens
    this.pulse = 0;
    this.pulseSpeed = Math.random() * 0.05 + 0.02;
    this.maxLife = Math.random() * 300 + 200;
    this.life = this.maxLife;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.pulse += this.pulseSpeed;
    
    // Add subtle floating motion
    this.vx += (Math.random() - 0.5) * 0.05;
    
    this.life--;

    if (this.life <= 0 || this.y < -50 || this.x < -50 || this.x > this.canvas.width + 50) {
      this.reset();
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    const alpha = (this.life / this.maxLife) * this.opacity;
    const pulseSize = this.size + Math.sin(this.pulse) * (this.size * 0.3);
    
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'screen';
    
    // Modern glowing particle with gradient
    const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, pulseSize * 1.5);
    gradient.addColorStop(0, `hsl(${this.hue}, 80%, 70%)`);
    gradient.addColorStop(0.5, `hsl(${this.hue}, 70%, 60%)`);
    gradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.x, this.y, pulseSize * 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Bright inner core
    ctx.globalAlpha = alpha * 0.8;
    ctx.fillStyle = `hsl(${this.hue}, 90%, 80%)`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, pulseSize * 0.4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  }
}

const AchievementsBackground = () => {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [particles, setParticles] = useState<ModernParticle[]>([]);
  const animationFrameRef = useRef<number>();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [time, setTime] = useState(0);

  // Modern floating particle system
  useEffect(() => {
    if (prefersReducedMotion || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Good amount of particles for modern effect
    const particleCount = Math.min(20, Math.floor(window.innerWidth / 75));
    const newParticles = Array.from({ length: particleCount }, () => new ModernParticle(canvas));
    setParticles(newParticles);

    // Smooth animation loop
    const animate = (timestamp: number) => {
      setTime(timestamp * 0.001);
      
      // Dark fade for contrast
      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      newParticles.forEach(particle => {
        particle.update();
        particle.draw(ctx);
      });
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate(0);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [prefersReducedMotion]);

  // Mouse interaction
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    if (!prefersReducedMotion) {
      window.addEventListener('mousemove', handleMouseMove);
      return () => window.removeEventListener('mousemove', handleMouseMove);
    }
  }, [prefersReducedMotion]);

  return (
    <div
      className="fixed left-0 right-0 bottom-0 overflow-hidden pointer-events-none"
      style={{ top: 'calc(var(--nav-height, 64px) + var(--bg-shift, 48px))' }}
    >
      {/* Modern gradient base - Dark to light */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(circle at 30% 20%, rgba(59, 130, 246, 0.15) 0%, transparent 50%),
            radial-gradient(circle at 70% 80%, rgba(139, 92, 246, 0.12) 0%, transparent 50%),
            radial-gradient(circle at 20% 70%, rgba(16, 185, 129, 0.1) 0%, transparent 50%),
            linear-gradient(135deg, #0f172a 0%, #1e293b 25%, #334155 50%, #475569 75%, #64748b 100%)
          `
        }}
        animate={{
          backgroundPosition: [
            '0% 0%, 100% 100%, 0% 100%',
            '100% 0%, 0% 100%, 100% 0%',
            '0% 0%, 100% 100%, 0% 100%'
          ]
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />

      {/* Animated mesh overlay */}
      <motion.div
        className="absolute inset-0 opacity-40"
        style={{
          background: `
            conic-gradient(from ${time * 20}deg at 50% 50%, 
              rgba(59, 130, 246, 0.1) 0deg, 
              rgba(139, 92, 246, 0.08) 120deg, 
              rgba(16, 185, 129, 0.1) 240deg, 
              rgba(59, 130, 246, 0.1) 360deg
            )
          `,
          filter: 'blur(60px)'
        }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
      />

      {/* Glowing particle canvas */}
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0"
          style={{ mixBlendMode: 'screen' }}
        />
      )}

      {/* Interactive mouse glow */}
      {!prefersReducedMotion && (
        <motion.div
          className="absolute w-72 h-72 pointer-events-none"
          style={{
            left: mousePos.x - 144,
            top: mousePos.y - 144,
            background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.1) 50%, transparent 70%)',
            borderRadius: '50%',
            filter: 'blur(30px)'
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
        />
      )}

      {/* Modern floating elements */}
      <div className="absolute inset-0">
        {/* Achievement-themed trophy icons */}
        {[...Array(6)].map((_, i) => {
          const trophyIcons = ['🏆', '🥇', '🎖️', '⭐', '💎', '🎯'];
          return (
            <motion.div
              key={`trophy-${i}`}
              className="absolute text-4xl opacity-20"
              style={{
                left: `${15 + (i * 18) % 75}%`,
                top: `${20 + (i * 15) % 65}%`,
                filter: 'drop-shadow(0 0 10px rgba(59, 130, 246, 0.3))'
              }}
              animate={{
                y: [0, -25, 0],
                rotate: [0, 15, -15, 0],
                scale: [0.8, 1.2, 0.8],
                opacity: [0.15, 0.4, 0.15]
              }}
              transition={{
                duration: 8 + i * 1.2,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 1.5
              }}
            >
              {trophyIcons[i]}
            </motion.div>
          );
        })}

        {/* Floating achievement ribbons */}
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={`ribbon-${i}`}
            className="absolute"
            style={{
              left: `${25 + i * 20}%`,
              top: `${30 + i * 15}%`,
              width: '80px',
              height: '4px',
              background: i % 2 === 0 ? 
                'linear-gradient(90deg, transparent 0%, rgba(255, 215, 0, 0.4) 20%, rgba(255, 215, 0, 0.6) 50%, rgba(255, 215, 0, 0.4) 80%, transparent 100%)' :
                'linear-gradient(90deg, transparent 0%, rgba(192, 192, 192, 0.4) 20%, rgba(192, 192, 192, 0.6) 50%, rgba(192, 192, 192, 0.4) 80%, transparent 100%)',
              borderRadius: '2px',
              boxShadow: i % 2 === 0 ? '0 0 15px rgba(255, 215, 0, 0.2)' : '0 0 15px rgba(192, 192, 192, 0.2)'
            }}
            animate={{
              scaleX: [0.7, 1.3, 0.7],
              opacity: [0.3, 0.8, 0.3],
              rotate: [0, 5, -5, 0]
            }}
            transition={{
              duration: 6 + i * 0.8,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.7
            }}
          />
        ))}

        {/* Sleek geometric shapes */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`shape-${i}`}
            className="absolute"
            style={{
              left: `${20 + (i * 15) % 70}%`,
              top: `${15 + (i * 12) % 70}%`,
              width: i % 2 === 0 ? '3px' : '2px',
              height: i % 2 === 0 ? '40px' : '25px',
              background: i % 3 === 0 ? 
                'linear-gradient(to bottom, rgba(59, 130, 246, 0.4), transparent)' :
                i % 3 === 1 ?
                'linear-gradient(to bottom, rgba(139, 92, 246, 0.4), transparent)' :
                'linear-gradient(to bottom, rgba(16, 185, 129, 0.4), transparent)',
              borderRadius: '2px',
              filter: 'blur(0.5px)'
            }}
            animate={{
              scaleY: [0.6, 1.2, 0.6],
              opacity: [0.3, 0.7, 0.3],
              x: [0, Math.sin(i) * 10, 0]
            }}
            transition={{
              duration: 4 + i * 0.3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.2
            }}
          />
        ))}

        {/* Glowing accent dots */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={`dot-${i}`}
            className="absolute rounded-full"
            style={{
              left: `${10 + (i * 8) % 85}%`,
              top: `${10 + (i * 7) % 85}%`,
              width: i % 3 === 0 ? '6px' : i % 3 === 1 ? '4px' : '3px',
              height: i % 3 === 0 ? '6px' : i % 3 === 1 ? '4px' : '3px',
              background: i % 3 === 0 ? 
                'rgba(59, 130, 246, 0.6)' :
                i % 3 === 1 ?
                'rgba(139, 92, 246, 0.5)' :
                'rgba(16, 185, 129, 0.5)',
              boxShadow: `0 0 10px ${i % 3 === 0 ? 'rgba(59, 130, 246, 0.3)' : i % 3 === 1 ? 'rgba(139, 92, 246, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`
            }}
            animate={{
              scale: [0.8, 1.4, 0.8],
              opacity: [0.4, 0.9, 0.4],
              y: [0, -15, 0]
            }}
            transition={{
              duration: 3 + i * 0.2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.1
            }}
          />
        ))}

        {/* Animated progress rings */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`ring-${i}`}
            className="absolute rounded-full border-2 border-opacity-20"
            style={{
              left: `${35 + i * 25}%`,
              top: `${40 + i * 10}%`,
              width: `${60 + i * 20}px`,
              height: `${60 + i * 20}px`,
              borderColor: i === 0 ? 'rgba(59, 130, 246, 0.3)' : 
                          i === 1 ? 'rgba(139, 92, 246, 0.3)' : 
                          'rgba(16, 185, 129, 0.3)',
              boxShadow: `inset 0 0 20px ${i === 0 ? 'rgba(59, 130, 246, 0.1)' : 
                                           i === 1 ? 'rgba(139, 92, 246, 0.1)' : 
                                           'rgba(16, 185, 129, 0.1)'}`
            }}
            animate={{
              rotate: [0, 360],
              scale: [0.8, 1.1, 0.8],
              opacity: [0.2, 0.6, 0.2]
            }}
            transition={{
              duration: 15 + i * 3,
              repeat: Infinity,
              ease: 'linear',
              delay: i * 2
            }}
          />
        ))}

        {/* Floating level bars */}
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={`levelbar-${i}`}
            className="absolute rounded-full overflow-hidden"
            style={{
              left: `${20 + i * 15}%`,
              top: `${60 + (i % 2) * 20}%`,
              width: '60px',
              height: '6px',
              background: 'rgba(30, 41, 59, 0.3)',
              backdropFilter: 'blur(10px)'
            }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                background: i % 3 === 0 ? 
                  'linear-gradient(90deg, rgba(59, 130, 246, 0.8), rgba(59, 130, 246, 0.4))' :
                  i % 3 === 1 ?
                  'linear-gradient(90deg, rgba(139, 92, 246, 0.8), rgba(139, 92, 246, 0.4))' :
                  'linear-gradient(90deg, rgba(16, 185, 129, 0.8), rgba(16, 185, 129, 0.4))',
                boxShadow: `0 0 10px ${i % 3 === 0 ? 'rgba(59, 130, 246, 0.3)' : 
                                       i % 3 === 1 ? 'rgba(139, 92, 246, 0.3)' : 
                                       'rgba(16, 185, 129, 0.3)'}`
              }}
              animate={{
                width: ['0%', '100%', '0%'],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.8
              }}
            />
          </motion.div>
        ))}

        {/* Modern grid accent */}
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(rgba(59, 130, 246, 0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59, 130, 246, 0.3) 1px, transparent 1px)
            `,
            backgroundSize: '100px 100px',
            maskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.8), transparent 70%)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.8), transparent 70%)'
          }}
        />

        {/* Floating achievement text elements */}
        {[
          { text: 'ECO CHAMPION', x: 10, y: 15, delay: 0 },
          { text: 'CARBON NEUTRAL', x: 75, y: 25, delay: 2 },
          { text: 'GREEN WARRIOR', x: 20, y: 70, delay: 4 },
          { text: 'SUSTAINABILITY', x: 60, y: 85, delay: 1 },
          { text: 'PLANET HERO', x: 85, y: 60, delay: 3 }
        ].map((item, i) => (
          <motion.div
            key={`floating-text-${i}`}
            className="absolute text-sm font-bold tracking-wider opacity-5"
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              color: 'white',
              fontSize: '12px',
              fontWeight: '900',
              letterSpacing: '3px'
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.03, 0.08, 0.03],
              scale: [0.8, 1.1, 0.8]
            }}
            transition={{
              duration: 12 + i * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: item.delay
            }}
          >
            {item.text}
          </motion.div>
        ))}

        {/* Constellation connection lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
          <defs>
            <linearGradient id="constellation-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(59, 130, 246, 0.4)" />
              <stop offset="50%" stopColor="rgba(139, 92, 246, 0.3)" />
              <stop offset="100%" stopColor="rgba(16, 185, 129, 0.4)" />
            </linearGradient>
          </defs>
          
          {/* Animated constellation lines */}
          {[
            { x1: 15, y1: 20, x2: 35, y2: 40 },
            { x1: 60, y1: 30, x2: 80, y2: 25 },
            { x1: 25, y1: 75, x2: 45, y2: 85 },
            { x1: 70, y1: 60, x2: 85, y2: 80 },
            { x1: 20, y1: 50, x2: 60, y2: 70 }
          ].map((line, i) => (
            <motion.line
              key={`constellation-${i}`}
              x1={`${line.x1}%`}
              y1={`${line.y1}%`}
              x2={`${line.x2}%`}
              y2={`${line.y2}%`}
              stroke="url(#constellation-gradient)"
              strokeWidth="1"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{
                pathLength: [0, 1, 0],
                opacity: [0, 0.6, 0]
              }}
              transition={{
                duration: 8 + i * 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 2
              }}
            />
          ))}
        </svg>

        {/* Dynamic light beams */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`light-beam-${i}`}
            className="absolute"
            style={{
              left: `${20 + i * 30}%`,
              top: '-10%',
              width: '2px',
              height: '120%',
              background: i === 0 ? 
                'linear-gradient(to bottom, transparent 0%, rgba(59, 130, 246, 0.4) 40%, rgba(59, 130, 246, 0.8) 50%, rgba(59, 130, 246, 0.4) 60%, transparent 100%)' :
                i === 1 ?
                'linear-gradient(to bottom, transparent 0%, rgba(139, 92, 246, 0.4) 40%, rgba(139, 92, 246, 0.8) 50%, rgba(139, 92, 246, 0.4) 60%, transparent 100%)' :
                'linear-gradient(to bottom, transparent 0%, rgba(16, 185, 129, 0.4) 40%, rgba(16, 185, 129, 0.8) 50%, rgba(16, 185, 129, 0.4) 60%, transparent 100%)',
              transform: `rotate(${15 + i * 10}deg)`,
              filter: 'blur(1px)',
              opacity: 0.3
            }}
            animate={{
              scaleY: [0.5, 1.2, 0.5],
              opacity: [0.1, 0.4, 0.1],
              x: [0, Math.sin(i) * 20, 0]
            }}
            transition={{
              duration: 10 + i * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 3
            }}
          />
        ))}

        {/* Floating energy orbs */}
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={`energy-orb-${i}`}
            className="absolute rounded-full"
            style={{
              left: `${15 + i * 25}%`,
              top: `${25 + (i % 2) * 40}%`,
              width: `${80 + i * 20}px`,
              height: `${80 + i * 20}px`,
              background: i % 3 === 0 ? 
                'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, rgba(59, 130, 246, 0.05) 40%, transparent 70%)' :
                i % 3 === 1 ?
                'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, rgba(139, 92, 246, 0.05) 40%, transparent 70%)' :
                'radial-gradient(circle, rgba(16, 185, 129, 0.15) 0%, rgba(16, 185, 129, 0.05) 40%, transparent 70%)',
              filter: 'blur(2px)',
              border: i % 3 === 0 ? 
                '1px solid rgba(59, 130, 246, 0.2)' :
                i % 3 === 1 ?
                '1px solid rgba(139, 92, 246, 0.2)' :
                '1px solid rgba(16, 185, 129, 0.2)'
            }}
            animate={{
              scale: [0.8, 1.3, 0.8],
              opacity: [0.3, 0.7, 0.3],
              x: [0, Math.cos(i) * 30, 0],
              y: [0, Math.sin(i) * 20, 0]
            }}
            transition={{
              duration: 15 + i * 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 4
            }}
          />
        ))}

        {/* Sparkling particle effect */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={`sparkle-${i}`}
            className="absolute w-1 h-1 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: i % 3 === 0 ? 
                'rgba(59, 130, 246, 0.8)' :
                i % 3 === 1 ?
                'rgba(139, 92, 246, 0.8)' :
                'rgba(16, 185, 129, 0.8)',
              boxShadow: `0 0 ${4 + Math.random() * 8}px ${i % 3 === 0 ? 'rgba(59, 130, 246, 0.5)' : i % 3 === 1 ? 'rgba(139, 92, 246, 0.5)' : 'rgba(16, 185, 129, 0.5)'}`
            }}
            animate={{
              scale: [0, 2, 0],
              opacity: [0, 1, 0],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: 'easeInOut'
            }}
          />
        ))}

        {/* Pulsing achievement glow zones */}
        {[
          { x: 20, y: 30, color: 'rgba(59, 130, 246, 0.1)' },
          { x: 80, y: 45, color: 'rgba(139, 92, 246, 0.1)' },
          { x: 40, y: 75, color: 'rgba(16, 185, 129, 0.1)' }
        ].map((zone, i) => (
          <motion.div
            key={`glow-zone-${i}`}
            className="absolute rounded-full"
            style={{
              left: `${zone.x}%`,
              top: `${zone.y}%`,
              width: '200px',
              height: '200px',
              background: `radial-gradient(circle, ${zone.color} 0%, transparent 70%)`,
              filter: 'blur(30px)',
              transform: 'translate(-50%, -50%)'
            }}
            animate={{
              scale: [0.5, 1.5, 0.5],
              opacity: [0.2, 0.5, 0.2]
            }}
            transition={{
              duration: 12 + i * 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 3
            }}
          />
        ))}
      </div>

    </div>
  );
};

export default AchievementsBackground;
