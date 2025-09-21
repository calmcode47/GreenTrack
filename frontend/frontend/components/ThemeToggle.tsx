'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
  variant?: 'button' | 'switch' | 'dropdown';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'button',
  size = 'md',
  showLabel = false,
  className = ''
}) => {
  const { theme, toggleTheme, setTheme } = useTheme();

  const sizeClasses = {
    sm: 'w-8 h-8 p-1',
    md: 'w-10 h-10 p-2',
    lg: 'w-12 h-12 p-3'
  };

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  if (variant === 'switch') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        {showLabel && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Dark Mode
          </span>
        )}
        <motion.button
          onClick={toggleTheme}
          className={`relative inline-flex ${sizeClasses[size]} bg-gray-200 dark:bg-gray-700 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800`}
          whileTap={{ scale: 0.95 }}
        >
          <motion.div
            className="absolute inset-1 bg-white rounded-full shadow-md flex items-center justify-center"
            animate={{
              x: theme === 'dark' ? '100%' : '0%',
            }}
            transition={{
              type: 'spring',
              stiffness: 500,
              damping: 30
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={theme}
                initial={{ opacity: 0, rotate: -180 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 180 }}
                transition={{ duration: 0.2 }}
              >
                {theme === 'dark' ? (
                  <Moon className={`${iconSizes[size]} text-gray-800`} />
                ) : (
                  <Sun className={`${iconSizes[size]} text-yellow-500`} />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.button>
      </div>
    );
  }

  if (variant === 'dropdown') {
    const [isOpen, setIsOpen] = React.useState(false);

    const themes = [
      { id: 'light', label: 'Light', icon: Sun },
      { id: 'dark', label: 'Dark', icon: Moon },
    ];

    return (
      <div className={`relative ${className}`}>
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className={`${sizeClasses[size]} bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={theme}
              initial={{ opacity: 0, rotate: -90 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 90 }}
              transition={{ duration: 0.2 }}
            >
              {theme === 'dark' ? (
                <Moon className={`${iconSizes[size]} text-gray-300`} />
              ) : (
                <Sun className={`${iconSizes[size]} text-yellow-500`} />
              )}
            </motion.div>
          </AnimatePresence>
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-full mt-2 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg overflow-hidden z-50"
            >
              {themes.map((themeOption) => {
                const Icon = themeOption.icon;
                return (
                  <motion.button
                    key={themeOption.id}
                    onClick={() => {
                      setTheme(themeOption.id as 'light' | 'dark');
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center space-x-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                      theme === themeOption.id
                        ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                    whileHover={{ x: 2 }}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{themeOption.label}</span>
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Backdrop */}
        {isOpen && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
        )}
      </div>
    );
  }

  // Default button variant
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <motion.button
        onClick={toggleTheme}
        className={`${sizeClasses[size]} bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 group overflow-hidden relative`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      >
        {/* Background animation */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 opacity-0 group-hover:opacity-10 dark:from-blue-400 dark:via-purple-500 dark:to-pink-500"
          animate={{
            background: [
              'linear-gradient(45deg, #fbbf24, #f97316, #ec4899)',
              'linear-gradient(135deg, #fbbf24, #f97316, #ec4899)',
              'linear-gradient(225deg, #fbbf24, #f97316, #ec4899)',
              'linear-gradient(315deg, #fbbf24, #f97316, #ec4899)',
            ],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'linear',
          }}
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={theme}
            initial={{ opacity: 0, rotate: -180, scale: 0.5 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 180, scale: 0.5 }}
            transition={{
              duration: 0.3,
              ease: 'easeInOut'
            }}
            className="relative z-10"
          >
            {theme === 'dark' ? (
              <Moon className={`${iconSizes[size]} text-gray-300 group-hover:text-blue-400 transition-colors`} />
            ) : (
              <Sun className={`${iconSizes[size]} text-yellow-500 group-hover:text-orange-500 transition-colors`} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Ripple effect */}
        <motion.div
          className="absolute inset-0 bg-white/20 rounded-xl scale-0"
          animate={{ scale: [0, 1, 0] }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            repeatDelay: 2
          }}
        />
      </motion.button>

      {showLabel && (
        <motion.span
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          {theme === 'dark' ? 'Dark' : 'Light'} Mode
        </motion.span>
      )}
    </div>
  );
};

export default ThemeToggle;