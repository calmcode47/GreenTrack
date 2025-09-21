'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface FloatingElement {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  color: string;
  type: 'circle' | 'square' | 'triangle' | 'diamond';
}

const ProfileBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const elementsRef = useRef<FloatingElement[]>([]);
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

    const createElements = () => {
      const elements: FloatingElement[] = [];
      const elementCount = Math.floor((window.innerWidth * window.innerHeight) / 8000);
      
      for (let i = 0; i < elementCount; i++) {
        const types = ['circle', 'square', 'triangle', 'diamond'] as const;
        elements.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          size: Math.random() * 8 + 4,
          opacity: Math.random() * 0.6 + 0.2,
          color: `hsl(${120 + Math.random() * 60}, 75%, 65%)`, // Green to emerald hues
          type: types[Math.floor(Math.random() * types.length)]
        });
      }
      elementsRef.current = elements;
    };

    const drawElement = (ctx: CanvasRenderingContext2D, element: FloatingElement) => {
      ctx.save();
      ctx.translate(element.x, element.y);
      ctx.globalAlpha = element.opacity;
      ctx.fillStyle = element.color;
      
      switch (element.type) {
        case 'circle':
          ctx.beginPath();
          ctx.arc(0, 0, element.size / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'square':
          ctx.fillRect(-element.size / 2, -element.size / 2, element.size, element.size);
          break;
        case 'triangle':
          ctx.beginPath();
          ctx.moveTo(0, -element.size / 2);
          ctx.lineTo(element.size / 2, element.size / 2);
          ctx.lineTo(-element.size / 2, element.size / 2);
          ctx.closePath();
          ctx.fill();
          break;
        case 'diamond':
          ctx.beginPath();
          ctx.moveTo(0, -element.size / 2);
          ctx.lineTo(element.size / 2, 0);
          ctx.lineTo(0, element.size / 2);
          ctx.lineTo(-element.size / 2, 0);
          ctx.closePath();
          ctx.fill();
          break;
      }
      ctx.restore();
    };

    const drawElements = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw forest gradient background
      const gradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        Math.max(canvas.width, canvas.height) / 2
      );
      gradient.addColorStop(0, 'rgba(20, 50, 30, 0.7)');
      gradient.addColorStop(0.5, 'rgba(30, 70, 40, 0.8)');
      gradient.addColorStop(1, 'rgba(40, 90, 50, 0.7)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Update and draw elements
      elementsRef.current.forEach((element, index) => {
        element.x += element.vx;
        element.y += element.vy;

        if (element.x < 0 || element.x > canvas.width) element.vx *= -1;
        if (element.y < 0 || element.y > canvas.height) element.vy *= -1;

        const dx = mouseRef.current.x - element.x;
        const dy = mouseRef.current.y - element.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < 150) {
          const force = (150 - distance) / 150;
          element.vx -= (dx / distance) * force * 0.008;
          element.vy -= (dy / distance) * force * 0.008;
        }

        drawElement(ctx, element);

        // Draw animated connections with wave effect
        elementsRef.current.slice(index + 1).forEach((otherElement) => {
          const dx = element.x - otherElement.x;
          const dy = element.y - otherElement.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 120) {
            const wave = Math.sin(Date.now() * 0.005 + index * 0.3) * 0.5 + 0.5;
            const alpha = (0.4 * (1 - distance / 120)) * wave;
            
            // Draw curved connection
            ctx.beginPath();
            const midX = (element.x + otherElement.x) / 2;
            const midY = (element.y + otherElement.y) / 2;
            const controlX = midX + Math.sin(Date.now() * 0.002 + index) * 20;
            const controlY = midY + Math.cos(Date.now() * 0.002 + index) * 20;
            
            ctx.moveTo(element.x, element.y);
            ctx.quadraticCurveTo(controlX, controlY, otherElement.x, otherElement.y);
            ctx.strokeStyle = `rgba(34, 197, 94, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
            
            // Add moving particles along the curve
            if (distance < 80) {
              const t = (Date.now() * 0.001 + index) % 1;
              const particleX = element.x + (otherElement.x - element.x) * t;
              const particleY = element.y + (otherElement.y - element.y) * t;
              
              ctx.beginPath();
              ctx.arc(particleX, particleY, 2, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(34, 197, 94, ${alpha * 0.6})`;
              ctx.fill();
            }
          }
        });
      });
    };

    const animate = () => {
      drawElements();
      animationRef.current = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleResize = () => {
      resizeCanvas();
      createElements();
    };

    resizeCanvas();
    createElements();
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
      {/* Canvas for floating elements */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ zIndex: 1 }}
      />
      
      {/* Forest gradient orbs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br from-green-500/40 to-emerald-500/40 rounded-full blur-3xl animate-blob"></div>
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-gradient-to-br from-emerald-500/40 to-green-600/40 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-gradient-to-br from-green-600/40 to-emerald-600/40 rounded-full blur-3xl animate-blob animation-delay-4000"></div>
      <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-gradient-to-br from-green-700/30 to-emerald-700/30 rounded-full blur-2xl animate-pulse"></div>
      
      {/* Floating Tech Elements */}
      {[
        { icon: '⚡', delay: 0, x: '15%', y: '20%', size: 'text-4xl' },
        { icon: '🔋', delay: 2, x: '85%', y: '25%', size: 'text-3xl' },
        { icon: '⚡', delay: 4, x: '20%', y: '75%', size: 'text-4xl' },
        { icon: '🔋', delay: 6, x: '80%', y: '80%', size: 'text-3xl' },
        { icon: '⚡', delay: 8, x: '50%', y: '15%', size: 'text-2xl' },
        { icon: '🔋', delay: 10, x: '10%', y: '50%', size: 'text-3xl' },
        { icon: '⚡', delay: 12, x: '90%', y: '55%', size: 'text-2xl' }
      ].map((item, i) => (
        <motion.div
          key={`tech-icon-${i}`}
          className={`absolute ${item.size} opacity-60 text-green-400`}
          style={{
            left: item.x,
            top: item.y,
          }}
          animate={{
            y: [0, -60, 0],
            rotate: [0, 180, 360],
            scale: [1, 1.5, 1],
            opacity: [0.6, 1, 0.6],
            x: [0, Math.cos(item.delay) * 20, 0],
            skewX: [0, 10, 0],
          }}
          transition={{
            duration: 8 + Math.random() * 6,
            repeat: Infinity,
            delay: item.delay,
            ease: "easeInOut",
          }}
        >
          {item.icon}
        </motion.div>
      ))}

      {/* Floating Hexagons */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={`hexagon-${i}`}
          className="absolute opacity-40"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${30 + Math.random() * 40}px`,
            height: `${30 + Math.random() * 40}px`,
          }}
          animate={{
            rotate: [0, 120, 240, 360],
            scale: [1, 1.8, 1],
            y: [0, -40, 0],
            x: [0, Math.cos(i) * 30, 0],
            opacity: [0.4, 0.8, 0.4],
            skewY: [0, 15, 0],
          }}
          transition={{
            duration: 12 + Math.random() * 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.6,
          }}
        >
          <div className="w-full h-full bg-green-400/60" style={{
            clipPath: 'polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%)'
          }} />
        </motion.div>
      ))}

      {/* Forest grid pattern */}
      <div className="absolute inset-0 opacity-[0.2]">
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(34, 197, 94, 0.25) 1px, transparent 1px),
            linear-gradient(90deg, rgba(34, 197, 94, 0.25) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Forest light rays */}
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={`forest-ray-${i}`}
          className="absolute w-px opacity-25"
          style={{
            left: `${8 + i * 9}%`,
            top: '0%',
            height: '100%',
            background: `linear-gradient(to bottom, rgba(34, 197, 94, 0.6), transparent 70%)`
          }}
          animate={{
            opacity: [0.2, 0.4, 0.2],
            scaleX: [0.5, 2.5, 0.5],
            rotate: [0, 2, 0],
          }}
          transition={{
            duration: 8 + i * 1,
            repeat: Infinity,
            delay: i * 1,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Forest floating particles */}
      {[...Array(25)].map((_, i) => (
        <motion.div
          key={`forest-particle-${i}`}
          className="absolute w-2 h-2 bg-green-300/70 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -80, 0],
            x: [0, Math.cos(i) * 30, 0],
            opacity: [0.7, 1, 0.7],
            scale: [0.8, 1.6, 0.8],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 8 + Math.random() * 4,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Floating Triangles */}
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={`triangle-${i}`}
          className="absolute w-0 h-0"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            borderLeft: '15px solid transparent',
            borderRight: '15px solid transparent',
            borderBottom: '25px solid rgba(34, 197, 94, 0.4)',
          }}
          animate={{
            y: [0, -80, 0],
            x: [0, Math.sin(i) * 35, 0],
            rotate: [0, 180, 360],
            scale: [1, 1.6, 1],
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{
            duration: 14 + Math.random() * 6,
            repeat: Infinity,
            delay: i * 1.2,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Spinning Squares */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={`spinning-square-${i}`}
          className="absolute w-12 h-12 bg-green-500/50"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            rotate: [0, 360, 720],
            scale: [1, 1.4, 1],
            y: [0, -50, 0],
            x: [0, Math.cos(i) * 25, 0],
            opacity: [0.5, 0.9, 0.5],
            borderRadius: ['0%', '50%', '0%'],
          }}
          transition={{
            duration: 16 + Math.random() * 8,
            repeat: Infinity,
            delay: i * 1.5,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Floating Dots with Trail */}
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={`trail-dot-${i}`}
          className="absolute w-3 h-3 bg-green-400/70 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            boxShadow: '0 0 10px rgba(34, 197, 94, 0.5)',
          }}
          animate={{
            y: [0, -120, 0],
            x: [0, Math.sin(i * 0.5) * 40, 0],
            scale: [0.5, 1.2, 0.5],
            opacity: [0.7, 1, 0.7],
            rotate: [0, 360, 720],
          }}
          transition={{
            duration: 18 + Math.random() * 10,
            repeat: Infinity,
            delay: i * 0.4,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Forest wave gradient */}
      <div className="absolute bottom-0 left-0 w-full h-48 overflow-hidden">
        <svg
          className="absolute bottom-0 w-full h-full"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="forest-wave-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(20, 50, 30, 0.4)" />
              <stop offset="50%" stopColor="rgba(30, 70, 40, 0.4)" />
              <stop offset="100%" stopColor="rgba(40, 90, 50, 0.4)" />
            </linearGradient>
          </defs>
          <path
            d="M0,60 C300,120 900,0 1200,60 L1200,120 L0,120 Z"
            fill="url(#forest-wave-gradient)"
            className="animate-wave"
          >
            <animateTransform
              attributeName="transform"
              attributeType="XML"
              type="translate"
              values="0 0; -100 0; 0 0"
              dur="15s"
              repeatCount="indefinite"
            />
          </path>
        </svg>
      </div>
    </div>
  );
};

export default ProfileBackground;