'use client';

import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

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
  const prefersReducedMotion = useReducedMotion();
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
      // Clear but do not paint an opaque gradient so themed layers beneath are visible
      ctx.clearRect(0, 0, canvas.width, canvas.height);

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
    <div
      className="fixed left-0 right-0 bottom-0 overflow-hidden pointer-events-none"
      style={{ top: 'calc(var(--nav-height, 64px) + var(--bg-shift-profile, 16px))' }}
    >
      {/* Aurora gradient sweep to match profile theme */}
      <motion.div
        className="absolute -inset-1 blur-2xl"
        style={{
          background:
            'linear-gradient(120deg, rgba(16,185,129,0.18), rgba(59,130,246,0.16), rgba(168,85,247,0.16))',
          backgroundSize: '200% 200%',
          zIndex: 0
        }}
        animate={prefersReducedMotion ? undefined : { backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
        transition={prefersReducedMotion ? undefined : { duration: 24, repeat: Infinity, ease: 'linear' }}
      />
      {/* Canvas for floating elements */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ zIndex: 1 }}
      />
      
      {/* Soft gradient orbs (reduced and refined) */}
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-gradient-to-br from-emerald-400/35 to-teal-500/30 rounded-full blur-3xl animate-blob"></div>
      <div className="absolute -top-32 -right-32 w-80 h-80 bg-gradient-to-br from-teal-400/30 to-blue-500/25 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
      <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-gradient-to-br from-green-500/30 to-emerald-600/25 rounded-full blur-3xl animate-blob animation-delay-4000"></div>
      
      {/* Floating leaves (on-theme, minimal) */}
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={`leaf-${i}`}
          className="absolute text-emerald-400/70"
          style={{
            left: `${(i * 91) % 100}%`,
            top: `${(i * 37) % 100}%`,
            filter: 'drop-shadow(0 0 6px rgba(16,185,129,0.35))'
          }}
          animate={prefersReducedMotion ? undefined : { y: [0, -50, 0], x: [0, (i % 2 ? -1 : 1) * 20, 0], rotate: [0, (i % 2 ? -15 : 15), 0], opacity: [0.5, 0.9, 0.5] }}
          transition={prefersReducedMotion ? undefined : { duration: 10 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M5 21c8 0 14-6 14-14 0-1-.1-2-.3-3-1 .2-2 .3-3 .3C8 4 2 10 2 18c0 1 .1 2 .3 3 1-.2 2-.3 2.7-.3z" />
          </svg>
        </motion.div>
      ))}

      {/* Soft masked grid for structure */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #000 1px, transparent 1px), linear-gradient(to bottom, #000 1px, transparent 1px)',
          backgroundSize: '48px 48px, 48px 48px',
          maskImage:
            'radial-gradient(800px 800px at 50% 30%, rgba(0,0,0,0.8), transparent 70%)',
          WebkitMaskImage:
            'radial-gradient(800px 800px at 50% 30%, rgba(0,0,0,0.8), transparent 70%)',
        }}
      />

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

      {/* Light rays */}
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={`forest-ray-${i}`}
          className="absolute w-px opacity-25"
          style={{
            left: `${8 + i * 9}%`,
            top: '0%',
            height: '100%',
            background: `linear-gradient(to bottom, rgba(34, 197, 94, 0.45), transparent 70%)`
          }}
          animate={prefersReducedMotion ? undefined : { opacity: [0.2, 0.4, 0.2], scaleX: [0.5, 2.2, 0.5], rotate: [0, 2, 0] }}
          transition={prefersReducedMotion ? undefined : { duration: 10 + i * 1, repeat: Infinity, delay: i * 1, ease: 'easeInOut' }}
        />
      ))}

      {/* Tiny sparkle specks */}
      {[...Array(12)].map((_, i) => (
        <motion.span
          key={`speck-prof-${i}`}
          className="absolute w-1 h-1 rounded-full bg-emerald-300"
          style={{
            left: `${(i * 83) % 100}%`,
            top: `${(i * 41) % 100}%`,
            opacity: 0.35,
          }}
          animate={prefersReducedMotion ? undefined : { y: [0, -10, 0], opacity: [0.2, 0.6, 0.2] }}
          transition={prefersReducedMotion ? undefined : { duration: 7 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.25 }}
        />
      ))}

      {/* Parallax hills/waves for depth */}
      <div className="absolute inset-x-0 top-0 h-36 opacity-60">
        <svg className="w-full h-full" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden>
          <motion.path
            fill="url(#gradTopProf)"
            d="M0,64 C240,96 320,0 600,32 C880,64 1000,128 1440,96 L1440,0 L0,0 Z"
            animate={prefersReducedMotion ? undefined : { d: [
              'M0,64 C240,96 320,0 600,32 C880,64 1000,128 1440,96 L1440,0 L0,0 Z',
              'M0,80 C220,40 360,40 620,20 C900,0 980,120 1440,80 L1440,0 L0,0 Z',
              'M0,64 C240,96 320,0 600,32 C880,64 1000,128 1440,96 L1440,0 L0,0 Z'
            ]}}
            transition={prefersReducedMotion ? undefined : { duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="gradTopProf" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.28" />
            </linearGradient>
          </defs>
        </svg>
      </div>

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

      {/* Bottom flowing wave */}
      <div className="absolute inset-x-0 bottom-0 h-48 opacity-90">
        <svg className="w-full h-full" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden>
          <motion.path
            fill="url(#gradBottomProf)"
            d="M0,160 C300,140 360,200 700,180 C1000,160 1140,140 1440,160 L1440,200 L0,200 Z"
            animate={prefersReducedMotion ? undefined : { d: [
              'M0,160 C300,140 360,200 700,180 C1000,160 1140,140 1440,160 L1440,200 L0,200 Z',
              'M0,180 C260,160 420,180 720,160 C1040,140 1180,160 1440,180 L1440,200 L0,200 Z',
              'M0,160 C300,140 360,200 700,180 C1000,160 1140,140 1440,160 L1440,200 L0,200 Z'
            ]}}
            transition={prefersReducedMotion ? undefined : { duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="gradBottomProf" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.22" />
              <stop offset="50%" stopColor="#34d399" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.2" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}
;

export default ProfileBackground;