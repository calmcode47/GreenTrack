'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  color: string;
  type: 'dot' | 'line' | 'square' | 'triangle' | 'star' | 'diamond';
}

const AchievementsBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>();
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createParticles = () => {
      const particles: Particle[] = [];
      const particleCount = Math.floor((window.innerWidth * window.innerHeight) / 8000);
      
      for (let i = 0; i < particleCount; i++) {
        const types = ['dot', 'line', 'square', 'triangle', 'star', 'diamond'] as const;
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          radius: Math.random() * 3 + 1,
          opacity: Math.random() * 0.6 + 0.2,
          color: `hsl(${Math.random() * 30 + 340}, 85%, 70%)`, // Red to crimson hues
          type: types[Math.floor(Math.random() * types.length)]
        });
      }
      particlesRef.current = particles;
    };

    const drawParticle = (ctx: CanvasRenderingContext2D, particle: Particle) => {
      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.globalAlpha = particle.opacity;
      
      switch (particle.type) {
        case 'dot':
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.arc(0, 0, particle.radius, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'line':
          ctx.strokeStyle = particle.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-particle.radius * 2, 0);
          ctx.lineTo(particle.radius * 2, 0);
          ctx.stroke();
          break;
        case 'square':
          ctx.fillStyle = particle.color;
          ctx.fillRect(-particle.radius, -particle.radius, particle.radius * 2, particle.radius * 2);
          break;
        case 'triangle':
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.moveTo(0, -particle.radius);
          ctx.lineTo(particle.radius, particle.radius);
          ctx.lineTo(-particle.radius, particle.radius);
          ctx.closePath();
          ctx.fill();
          break;
        case 'star':
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI) / 5;
            const x = Math.cos(angle) * particle.radius;
            const y = Math.sin(angle) * particle.radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fill();
          break;
        case 'diamond':
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.moveTo(0, -particle.radius);
          ctx.lineTo(particle.radius, 0);
          ctx.lineTo(0, particle.radius);
          ctx.lineTo(-particle.radius, 0);
          ctx.closePath();
          ctx.fill();
          break;
      }
      ctx.restore();
    };

    const drawParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw red gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        Math.max(canvas.width, canvas.height) / 2
      );
      gradient.addColorStop(0, 'rgba(139, 0, 0, 0.4)');
      gradient.addColorStop(0.5, 'rgba(178, 34, 34, 0.3)');
      gradient.addColorStop(1, 'rgba(220, 20, 60, 0.2)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      particlesRef.current.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > canvas.width) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.height) particle.vy *= -1;

        const dx = mouseRef.current.x - particle.x;
        const dy = mouseRef.current.y - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 100) {
          const force = (100 - distance) / 100;
          particle.vx -= (dx / distance) * force * 0.008;
          particle.vy -= (dy / distance) * force * 0.008;
        }

        drawParticle(ctx, particle);

        // Draw achievement network connections
        particlesRef.current.slice(index + 1).forEach((otherParticle) => {
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 60) {
            const alpha = 0.3 * (1 - distance / 60);
            
            // Draw achievement progress line
            ctx.beginPath();
            ctx.moveTo(particle.x, particle.y);
            ctx.lineTo(otherParticle.x, otherParticle.y);
            ctx.strokeStyle = `rgba(220, 20, 60, ${alpha})`;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 3]);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        });
      });
    };

    const animate = () => {
      drawParticles();
      animationRef.current = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleResize = () => {
      resizeCanvas();
      createParticles();
    };

    resizeCanvas();
    createParticles();
    animate();

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Canvas for red particles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ zIndex: 1 }}
      />
      
      {/* Red gradient orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br from-red-600/30 to-red-800/30 rounded-full blur-3xl"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-red-700/30 to-red-900/30 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-red-800/30 to-red-600/30 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-gradient-to-br from-red-500/20 to-red-700/20 rounded-full blur-2xl"></div>
      
      {/* Red geometric shapes */}
      {[...Array(8)].map((_, i) => (
        <div
          key={`red-shape-${i}`}
          className="absolute w-16 h-16 border-2 border-red-400/20"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            transform: `rotate(${Math.random() * 360}deg)`,
            clipPath: i % 2 === 0 ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)'
          }}
        />
      ))}

      {/* Red achievement rings */}
      {[...Array(6)].map((_, i) => (
        <div
          key={`red-ring-${i}`}
          className="absolute border-2 border-red-300/15 rounded-full"
          style={{
            left: `${15 + i * 12}%`,
            top: `${15 + i * 8}%`,
            width: `${60 + i * 15}px`,
            height: `${60 + i * 15}px`,
          }}
        />
      ))}

      {/* Red floating elements */}
      {[...Array(12)].map((_, i) => (
        <div
          key={`red-float-${i}`}
          className="absolute w-4 h-4 bg-red-400/30 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            boxShadow: '0 0 10px rgba(220, 20, 60, 0.3)',
          }}
        />
      ))}

      {/* Red grid pattern */}
      <div className="absolute inset-0 opacity-[0.1]">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(220, 20, 60, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(220, 20, 60, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Red light rays */}
      {[...Array(8)].map((_, i) => (
        <div
          key={`red-ray-${i}`}
          className="absolute w-px opacity-5"
          style={{
            left: `${10 + i * 11}%`,
            top: '0%',
            height: '100%',
            background: `linear-gradient(to bottom, rgba(220, 20, 60, 0.6), transparent 80%)`
          }}
        />
      ))}

      {/* Red achievement badges */}
      {[...Array(10)].map((_, i) => (
        <div
          key={`red-badge-${i}`}
          className="absolute w-8 h-8 bg-gradient-to-br from-red-400/40 to-red-600/40 rounded-full flex items-center justify-center"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            boxShadow: '0 0 15px rgba(220, 20, 60, 0.4)',
          }}
        >
          <div className="w-4 h-4 bg-red-300/60 rounded-full" />
        </div>
      ))}

      {/* Red progress bars */}
      {[...Array(6)].map((_, i) => (
        <div
          key={`red-progress-${i}`}
          className="absolute w-24 h-1 bg-red-400/20 rounded-full overflow-hidden"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
        >
          <div className="w-full h-full bg-gradient-to-r from-red-400 to-red-600 rounded-full" />
        </div>
      ))}

      {/* Red data streams */}
      {[...Array(9)].map((_, i) => (
        <div
          key={`red-stream-${i}`}
          className="absolute w-1 h-16 bg-gradient-to-b from-red-400/40 to-transparent"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
        />
      ))}

      {/* Red gradient wave */}
      <div className="absolute bottom-0 left-0 w-full h-48 overflow-hidden">
        <svg
          className="absolute bottom-0 w-full h-full"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="red-wave-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(220, 20, 60, 0.3)" />
              <stop offset="50%" stopColor="rgba(178, 34, 34, 0.3)" />
              <stop offset="100%" stopColor="rgba(139, 0, 0, 0.3)" />
            </linearGradient>
          </defs>
          <path
            d="M0,60 C300,120 900,0 1200,60 L1200,120 L0,120 Z"
            fill="url(#red-wave-gradient)"
          />
        </svg>
      </div>
    </div>
  );
};

export default AchievementsBackground;