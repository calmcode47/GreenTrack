'use client';
import React, { useState, useRef, useEffect } from 'react';
import { motion, useAnimation, useInView } from 'framer-motion';

interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'glow' | 'flip' | 'float' | 'pulse' | 'tilt';
  delay?: number;
  hoverScale?: number;
  backgroundColor?: string;
  borderColor?: string;
  glowColor?: string;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  className = '',
  variant = 'default',
  delay = 0,
  hoverScale = 1.05,
  backgroundColor = 'bg-white dark:bg-gray-800',
  borderColor = 'border-gray-200 dark:border-gray-700',
  glowColor = 'rgba(34, 197, 94, 0.5)',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { once: true, margin: '-100px' });
  const controls = useAnimation();

  useEffect(() => {
    if (isInView) {
      controls.start('visible');
    }
  }, [isInView, controls]);

  const variants = {
    hidden: { 
      opacity: 0, 
      y: variant === 'flip' ? 0 : 60,
      scale: 0.8,
      rotateY: variant === 'flip' ? -90 : 0,
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      rotateY: 0,
      transition: {
        duration: 0.8,
        delay: delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }
    }
  };

  const hoverVariants = {
    scale: isHovered ? hoverScale : 1,
    rotateX: variant === 'tilt' && isHovered ? 5 : 0,
    rotateY: variant === 'tilt' && isHovered ? 5 : 0,
    y: variant === 'float' && isHovered ? -10 : 0,
    boxShadow: isHovered 
      ? `0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px ${glowColor}`
      : '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
    transition: {
      duration: 0.3,
      ease: 'easeOut'
    }
  };

  const glowEffect = variant === 'glow' && isHovered ? {
    boxShadow: `0 0 30px ${glowColor}`,
  } : {};

  const pulseEffect = variant === 'pulse' ? {
    scale: [1, 1.02, 1],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut'
    }
  } : {};

  return (
    <motion.div
      ref={cardRef}
      variants={variants}
      initial="hidden"
      animate={controls}
      whileHover={hoverVariants}
      className={`
        relative overflow-hidden rounded-2xl border backdrop-blur-sm
        ${backgroundColor} ${borderColor} ${className}
        transition-all duration-300 cursor-pointer
      `}
      style={glowEffect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...(variant === 'pulse' && pulseEffect)}
    >
      {/* Animated border gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 via-blue-500/20 to-purple-500/20 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      
      {/* Shimmer effect */}
      <div className={`
        absolute -inset-0.5 bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl opacity-0
        ${isHovered ? 'opacity-100' : ''}
        transition-opacity duration-300 -z-10 blur-sm
      `} />
      
      {/* Content */}
      <div className="relative z-10 p-6">
        {children}
      </div>
      
      {/* Ripple effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full hover:translate-x-full transition-transform duration-700 ease-out rounded-2xl" />
    </motion.div>
  );
};

export const FeatureCard: React.FC<{
  icon: string;
  title: string;
  description: string;
  delay?: number;
  gradient?: string;
}> = ({ icon, title, description, delay = 0, gradient = 'from-green-500 to-blue-500' }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <AnimatedCard
      variant="tilt"
      delay={delay}
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-2xl`} />
      
      <motion.div
        className="text-6xl mb-6 inline-block"
        animate={{
          rotate: isHovered ? [0, -10, 10, 0] : 0,
          scale: isHovered ? 1.1 : 1,
        }}
        transition={{ duration: 0.5 }}
      >
        {icon}
      </motion.div>
      
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
        {title}
      </h3>
      
      <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
        {description}
      </p>
      
      {/* Animated decoration */}
      <motion.div
        className="absolute top-4 right-4 w-2 h-2 bg-green-500 rounded-full"
        animate={{
          scale: isHovered ? [1, 1.5, 1] : 1,
          opacity: isHovered ? [1, 0.5, 1] : 0.3,
        }}
        transition={{
          duration: 1,
          repeat: isHovered ? Infinity : 0,
        }}
      />
    </AnimatedCard>
  );
};

export const StatCard: React.FC<{
  value: string;
  label: string;
  delay?: number;
  color?: string;
}> = ({ value, label, delay = 0, color = 'text-green-600' }) => {
  const [count, setCount] = useState(0);
  const cardRef = useRef(null);
  const isInView = useInView(cardRef, { once: true });
  
  useEffect(() => {
    if (isInView) {
      const target = parseInt(value.replace(/[^0-9]/g, ''));
      const increment = target / 100;
      let current = 0;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          setCount(target);
          clearInterval(timer);
        } else {
          setCount(Math.floor(current));
        }
      }, 50);
      
      return () => clearInterval(timer);
    }
  }, [isInView, value]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: isInView ? 1 : 0, scale: isInView ? 1 : 0.5 }}
      transition={{ delay, duration: 0.8, ease: 'backOut' }}
      className="text-center group"
    >
      <motion.div
        className={`text-5xl md:text-6xl font-bold mb-2 ${color} group-hover:scale-110 transition-transform duration-300`}
        animate={{
          textShadow: [
            '0 0 0px rgba(34, 197, 94, 0)',
            '0 0 20px rgba(34, 197, 94, 0.5)',
            '0 0 0px rgba(34, 197, 94, 0)',
          ],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {value.includes('k') || value.includes('M') ? value : count.toLocaleString()}
      </motion.div>
      
      <div className="text-lg opacity-90 group-hover:opacity-100 transition-opacity">
        {label}
      </div>
    </motion.div>
  );
};

export const TestimonialCard: React.FC<{
  quote: string;
  author: string;
  role: string;
  avatar: string;
  delay?: number;
}> = ({ quote, author, role, avatar, delay = 0 }) => {
  return (
    <AnimatedCard
      variant="float"
      delay={delay}
      className="group relative overflow-hidden"
    >
      {/* Quote decoration */}
      <div className="absolute top-4 left-4 text-6xl text-green-200 dark:text-green-800 opacity-20 group-hover:opacity-40 transition-opacity">
        "
      </div>
      
      <div className="relative z-10 pt-8">
        <p className="text-gray-600 dark:text-gray-300 mb-6 italic leading-relaxed text-lg">
          {quote}
        </p>
        
        <div className="flex items-center space-x-4">
          <motion.div
            className="text-4xl"
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
          >
            {avatar}
          </motion.div>
          
          <div>
            <div className="font-semibold text-gray-900 dark:text-white text-lg">
              {author}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              {role}
            </div>
          </div>
        </div>
      </div>
      
      {/* Animated background pattern */}
      <div className="absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,197,94,0.1),transparent_50%)]" />
      </div>
    </AnimatedCard>
  );
};

export const InfoCard: React.FC<{
  title: string;
  children: React.ReactNode;
  icon?: string;
  delay?: number;
  variant?: 'info' | 'success' | 'warning' | 'error';
}> = ({ title, children, icon, delay = 0, variant = 'info' }) => {
  const variantStyles = {
    info: 'border-blue-200 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-800',
    success: 'border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800',
    warning: 'border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20 dark:border-yellow-800',
    error: 'border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800',
  };

  const iconColors = {
    info: 'text-blue-600 dark:text-blue-400',
    success: 'text-green-600 dark:text-green-400',
    warning: 'text-yellow-600 dark:text-yellow-400',
    error: 'text-red-600 dark:text-red-400',
  };

  return (
    <AnimatedCard
      delay={delay}
      className={variantStyles[variant]}
      variant="pulse"
    >
      <div className="flex items-start space-x-3">
        {icon && (
          <motion.div
            className={`text-2xl ${iconColors[variant]} mt-1`}
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {icon}
          </motion.div>
        )}
        
        <div className="flex-1">
          <h3 className={`font-semibold mb-2 ${iconColors[variant]}`}>
            {title}
          </h3>
          <div className="text-gray-700 dark:text-gray-300">
            {children}
          </div>
        </div>
      </div>
    </AnimatedCard>
  );
};