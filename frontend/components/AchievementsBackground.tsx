'use client';

import React from 'react';
import { motion } from 'framer-motion';

const AchievementsBackground = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* White background */}
      <div className="absolute inset-0 bg-white"></div>
      
      {/* Minimal animations - subtle dots */}
      <div className="absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`dot-${i}`}
            className="absolute w-2 h-2 rounded-full bg-gray-200"
            style={{
              left: `${10 + i * 12}%`,
              top: `${15 + (i % 4) * 20}%`,
            }}
            animate={{
              y: [0, -10, 0],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 3 + i,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
        
        {/* Minimal horizontal lines */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`line-${i}`}
            className="absolute h-px bg-gradient-to-r from-transparent via-gray-300 to-transparent"
            style={{
              left: '10%',
              right: '10%',
              top: `${30 + i * 30}%`
            }}
            animate={{
              opacity: [0.2, 0.5, 0.2],
              scaleX: [0.97, 1, 0.97]
            }}
            transition={{
              duration: 6 + i * 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
        
        {/* Subtle corner accent */}
        <motion.div
          className="absolute top-10 right-10 w-20 h-20 border-t border-r border-gray-200"
          animate={{
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        <motion.div
          className="absolute bottom-10 left-10 w-20 h-20 border-b border-l border-gray-200"
          animate={{
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4
          }}
        />
      </div>
    </div>
  );
};

export default AchievementsBackground;