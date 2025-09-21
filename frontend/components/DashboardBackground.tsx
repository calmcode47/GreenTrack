'use client';

import React from 'react';
import { motion } from 'framer-motion';

const DashboardBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* Base gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-gray-700 to-slate-600" />
      
      {/* Animated data visualization elements */}
      {[...Array(18)].map((_, i) => (
        <motion.div
          key={`data-viz-${i}`}
          className="absolute opacity-20"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            width: `${50 + Math.random() * 100}px`,
            height: `${50 + Math.random() * 100}px`,
          }}
          animate={{
            rotate: [0, 360],
            scale: [1, 1.2, 1],
            y: [0, -30, 0],
            x: [0, Math.sin(i) * 20, 0],
          }}
          transition={{
            duration: 18 + Math.random() * 12,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.3,
          }}
        >
          <div className={`w-full h-full ${
            i % 5 === 0 ? 'bg-slate-500/40 rounded-lg' :
            i % 5 === 1 ? 'bg-gray-500/40 rounded-full' :
            i % 5 === 2 ? 'bg-zinc-500/40 rotate-45 rounded-lg' :
            i % 5 === 3 ? 'bg-neutral-500/40 rounded-sm' :
            'bg-stone-500/40 rounded-lg'
          }`} />
        </motion.div>
      ))}

      {/* Floating chart elements */}
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={`chart-${i}`}
          className="absolute w-2 h-2 bg-slate-400/50 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -60, 0],
            x: [0, Math.cos(i) * 15, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [0.5, 1.5, 0.5],
          }}
          transition={{
            duration: 12 + Math.random() * 8,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Animated grid lines */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={`grid-${i}`}
          className="absolute h-px bg-gradient-to-r from-transparent via-slate-400/20 to-transparent"
          style={{
            left: `${5 + i * 8}%`,
            top: `${10 + Math.random() * 80}%`,
            width: `${80 + Math.random() * 120}px`,
            transform: `rotate(${Math.random() * 30}deg)`,
          }}
          animate={{
            opacity: [0.1, 0.5, 0.1],
            scaleX: [0.5, 1.5, 0.5],
          }}
          transition={{
            duration: 8 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.6,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Floating dashboard icons */}
      {[
        { icon: '📊', delay: 0 },
        { icon: '📈', delay: 1 },
        { icon: '📉', delay: 2 },
        { icon: '🎯', delay: 3 },
        { icon: '⚡', delay: 4 },
        { icon: '🔍', delay: 5 },
        { icon: '📋', delay: 6 },
        { icon: '🎨', delay: 7 }
      ].map((item, i) => (
        <motion.div
          key={`dashboard-icon-${i}`}
          className="absolute text-3xl opacity-25"
          style={{
            left: `${12 + i * 10}%`,
            top: `${20 + Math.random() * 60}%`,
          }}
          animate={{
            y: [0, -25, 0],
            rotate: [0, 10, -10, 0],
            opacity: [0.25, 0.6, 0.25],
          }}
          transition={{
            duration: 14 + Math.random() * 6,
            repeat: Infinity,
            delay: item.delay,
            ease: "easeInOut",
          }}
        >
          {item.icon}
        </motion.div>
      ))}

      {/* Animated gradient orbs */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={`dashboard-orb-${i}`}
          className="absolute rounded-full blur-3xl opacity-30"
          style={{
            width: `${180 + Math.random() * 120}px`,
            height: `${180 + Math.random() * 120}px`,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: [
              'radial-gradient(circle, rgba(100, 116, 139, 0.4), transparent)',
              'radial-gradient(circle, rgba(71, 85, 105, 0.4), transparent)',
              'radial-gradient(circle, rgba(51, 65, 85, 0.4), transparent)',
              'radial-gradient(circle, rgba(30, 41, 59, 0.4), transparent)',
              'radial-gradient(circle, rgba(15, 23, 42, 0.4), transparent)',
              'radial-gradient(circle, rgba(2, 6, 23, 0.4), transparent)'
            ][i % 6]
          }}
          animate={{
            x: [0, 100, -60, 0],
            y: [0, -90, 50, 0],
            scale: [1, 1.5, 0.8, 1],
          }}
          transition={{
            duration: 22 + i * 6,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 3.5,
          }}
        />
      ))}

      {/* Animated progress indicators */}
      {[...Array(10)].map((_, i) => (
        <motion.div
          key={`progress-indicator-${i}`}
          className="absolute h-1 bg-gradient-to-r from-slate-400/30 to-gray-400/30 rounded-full"
          style={{
            left: `${8 + i * 8}%`,
            top: `${25 + Math.random() * 50}%`,
            width: `${40 + Math.random() * 60}px`,
          }}
          animate={{
            scaleX: [0, 1, 0],
            opacity: [0.2, 0.7, 0.2],
          }}
          transition={{
            duration: 5 + i * 0.3,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Floating data points */}
      {[...Array(35)].map((_, i) => (
        <motion.div
          key={`data-point-${i}`}
          className="absolute w-1 h-1 bg-slate-300/60 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            scale: [0, 2, 0],
            opacity: [0, 1, 0],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: i * 0.08,
            ease: "easeOut",
          }}
        />
      ))}

      {/* Animated network connections */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={`connection-${i}`}
          className="absolute w-px bg-gradient-to-b from-slate-400/20 via-gray-400/40 to-slate-400/20"
          style={{
            left: `${15 + i * 15}%`,
            top: '0%',
            height: '100%',
          }}
          animate={{
            opacity: [0.1, 0.4, 0.1],
            scaleY: [0.5, 1.2, 0.5],
          }}
          transition={{
            duration: 6 + i * 0.8,
            repeat: Infinity,
            delay: i * 1.2,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

export default DashboardBackground;