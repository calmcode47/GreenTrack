'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const AchievementsBackground = () => {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div
      className="fixed left-0 right-0 bottom-0 overflow-hidden pointer-events-none"
      style={{ top: 'calc(var(--nav-height, 64px) + var(--bg-shift, 48px))' }}
    >
      {/* Base subtle radial tint over white */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1200px 600px at 80% 0%, rgba(16,185,129,0.08), transparent 60%), radial-gradient(900px 500px at 10% 100%, rgba(59,130,246,0.06), transparent 60%), #ffffff',
        }}
      />

      {/* Aurora gradient sweep */}
      <motion.div
        className="absolute -inset-1 blur-2xl"
        style={{
          background:
            'linear-gradient(120deg, rgba(16,185,129,0.12), rgba(59,130,246,0.12), rgba(168,85,247,0.12))',
          backgroundSize: '200% 200%'
        }}
        animate={prefersReducedMotion ? undefined : { backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
        transition={prefersReducedMotion ? undefined : { duration: 20, repeat: Infinity, ease: 'linear' }}
      />

      {/* Soft grid (very faint) */}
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

      {/* Animated gradient blobs */}
      <div className="absolute inset-0">
        {[
          { left: '10%', top: '20%', size: 260, from: '#34d399', to: '#22c55e', delay: 0 },
          { left: '70%', top: '10%', size: 320, from: '#60a5fa', to: '#22d3ee', delay: 2 },
          { left: '50%', top: '70%', size: 280, from: '#a78bfa', to: '#f472b6', delay: 3.5 },
        ].map((b, i) => (
          <motion.div
            key={`blob-${i}`}
            className="absolute rounded-full blur-3xl mix-blend-multiply"
            style={{
              left: b.left,
              top: b.top,
              width: b.size,
              height: b.size,
              background: `linear-gradient(135deg, ${b.from}, ${b.to})`,
              opacity: 0.25,
            }}
            animate={prefersReducedMotion ? undefined : { y: [0, -20, 0], x: [0, 10, 0], scale: [1, 1.05, 1] }}
            transition={prefersReducedMotion ? undefined : { duration: 18 + i * 4, repeat: Infinity, ease: 'easeInOut', delay: b.delay }}
          />
        ))}
      </div>

      {/* Flowing top and bottom waves (SVG) */}
      <div className="absolute inset-x-0 top-0 h-40 opacity-60">
        <svg className="w-full h-full" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden>
          <motion.path
            fill="url(#gradTop)"
            d="M0,64 C240,96 320,0 600,32 C880,64 1000,128 1440,96 L1440,0 L0,0 Z"
            animate={prefersReducedMotion ? undefined : { d: [
              'M0,64 C240,96 320,0 600,32 C880,64 1000,128 1440,96 L1440,0 L0,0 Z',
              'M0,80 C220,40 360,40 620,20 C900,0 980,120 1440,80 L1440,0 L0,0 Z',
              'M0,64 C240,96 320,0 600,32 C880,64 1000,128 1440,96 L1440,0 L0,0 Z'
            ]}}
            transition={prefersReducedMotion ? undefined : { duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="gradTop" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#60a5fa" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0.3" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-48 opacity-60">
        <svg className="w-full h-full" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden>
          <motion.path
            fill="url(#gradBottom)"
            d="M0,160 C300,140 360,200 700,180 C1000,160 1140,140 1440,160 L1440,200 L0,200 Z"
            animate={prefersReducedMotion ? undefined : { d: [
              'M0,160 C300,140 360,200 700,180 C1000,160 1140,140 1440,160 L1440,200 L0,200 Z',
              'M0,180 C260,160 420,180 720,160 C1040,140 1180,160 1440,180 L1440,200 L0,200 Z',
              'M0,160 C300,140 360,200 700,180 C1000,160 1140,140 1440,160 L1440,200 L0,200 Z'
            ]}}
            transition={prefersReducedMotion ? undefined : { duration: 16, repeat: Infinity, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="gradBottom" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#34d399" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#f472b6" stopOpacity="0.25" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Rotating glow rings for depth */}
      <div className="absolute inset-0 flex items-start justify-center pt-24">
        {[120, 240, 360].map((size, i) => (
          <motion.div
            key={`ring-${size}`}
            className="rounded-full border opacity-30"
            style={{
              width: size,
              height: size,
              borderColor: i % 2 === 0 ? 'rgba(16,185,129,0.35)' : 'rgba(59,130,246,0.35)',
              boxShadow: '0 0 60px rgba(59,130,246,0.15), inset 0 0 40px rgba(16,185,129,0.12)'
            }}
            animate={prefersReducedMotion ? undefined : { rotate: i % 2 === 0 ? 360 : -360 }}
            transition={prefersReducedMotion ? undefined : { duration: 80 - i * 10, repeat: Infinity, ease: 'linear' }}
          />
        ))}
      </div>

      {/* Gentle vignette for focus */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1000px 600px at 50% 0%, rgba(0,0,0,0.03), transparent 70%)',
        }}
      />

      {/* Tiny floating specks for "live" feel */}
      <div className="absolute inset-0">
        {[...Array(10)].map((_, i) => (
          <motion.span
            key={`speck-${i}`}
            className="absolute w-1 h-1 rounded-full bg-emerald-300"
            style={{
              left: `${(i * 97) % 100}%`,
              top: `${(i * 37) % 100}%`,
              opacity: 0.35,
            }}
            animate={prefersReducedMotion ? undefined : { y: [0, -12, 0], opacity: [0.2, 0.6, 0.2] }}
            transition={prefersReducedMotion ? undefined : { duration: 6 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
          />
        ))}
      </div>

      {/* Sparkle bursts near top heading area */}
      <div className="absolute inset-0">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`burst-${i}`}
            className="absolute rounded-full"
            style={{
              left: `${15 + i * 13}%`,
              top: `${12 + (i % 3) * 6}%`,
              width: 6,
              height: 6,
              background: 'radial-gradient(circle, rgba(255,255,255,0.9), rgba(56,189,248,0.6), transparent)',
              filter: 'drop-shadow(0 0 8px rgba(59,130,246,0.6))'
            }}
            animate={prefersReducedMotion ? undefined : { scale: [0.6, 1.6, 0.6], opacity: [0.3, 0.9, 0.3] }}
            transition={prefersReducedMotion ? undefined : { duration: 3.6 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.2 }}
          />
        ))}
      </div>
    </div>
  );
};

export default AchievementsBackground;