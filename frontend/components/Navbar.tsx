'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname } from 'next/navigation';

const EnhancedNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  
  // Determine if we're on the home page
  const isHomePage = pathname === '/';
  
  // Get page-specific colors
  const getPageColors = () => {
    if (isHomePage && !isScrolled) {
      return {
        navbar: 'bg-transparent',
        text: 'text-white',
        logo: 'bg-white/15 backdrop-blur-sm',
        logoText: 'text-white',
        logoIcon: 'text-white',
        button: 'text-white/80 hover:text-white border border-white/20 hover:bg-white/10',
        primaryButton: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg',
        mobileButton: 'text-white hover:bg-white/10'
      };
    }
    
    // Different colors for different pages when scrolled or not home page
    switch (pathname) {
      case '/dashboard':
        return {
          navbar: 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-lg border-b border-emerald-200/50 dark:border-emerald-700/50',
          text: 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 dark:text-gray-300 dark:hover:text-emerald-400 dark:hover:bg-emerald-900/20',
          logo: 'bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md',
          logoText: 'bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent',
          logoIcon: 'text-white',
          button: 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 dark:text-gray-300 dark:hover:text-emerald-400 dark:hover:bg-emerald-900/20',
          primaryButton: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg',
          mobileButton: 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 dark:text-gray-300 dark:hover:text-emerald-400 dark:hover:bg-emerald-900/20'
        };
      case '/gamification':
        return {
          navbar: 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-lg border-b border-teal-200/50 dark:border-teal-700/50',
          text: 'text-gray-600 hover:text-teal-600 hover:bg-teal-50 dark:text-gray-300 dark:hover:text-teal-400 dark:hover:bg-teal-900/20',
          logo: 'bg-gradient-to-br from-teal-500 to-cyan-500 shadow-md',
          logoText: 'bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent',
          logoIcon: 'text-white',
          button: 'text-gray-600 hover:text-teal-600 hover:bg-teal-50 dark:text-gray-300 dark:hover:text-teal-400 dark:hover:bg-teal-900/20',
          primaryButton: 'bg-teal-600 hover:bg-teal-700 text-white shadow-md hover:shadow-lg',
          mobileButton: 'text-gray-600 hover:text-teal-600 hover:bg-teal-50 dark:text-gray-300 dark:hover:text-teal-400 dark:hover:bg-teal-900/20'
        };
      case '/community-impact':
        return {
          navbar: 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-lg border-b border-purple-200/50 dark:border-purple-700/50',
          text: 'text-gray-600 hover:text-purple-600 hover:bg-purple-50 dark:text-gray-300 dark:hover:text-purple-400 dark:hover:bg-purple-900/20',
          logo: 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-md',
          logoText: 'bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent',
          logoIcon: 'text-white',
          button: 'text-gray-600 hover:text-purple-600 hover:bg-purple-50 dark:text-gray-300 dark:hover:text-purple-400 dark:hover:bg-purple-900/20',
          primaryButton: 'bg-purple-600 hover:bg-purple-700 text-white shadow-md hover:shadow-lg',
          mobileButton: 'text-gray-600 hover:text-purple-600 hover:bg-purple-50 dark:text-gray-300 dark:hover:text-purple-400 dark:hover:bg-purple-900/20'
        };
      default:
        return {
          navbar: 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-lg border-b border-gray-200/50 dark:border-gray-700/50',
          text: 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 dark:text-gray-300 dark:hover:text-emerald-400 dark:hover:bg-emerald-900/20',
          logo: 'bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md',
          logoText: 'bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent',
          logoIcon: 'text-white',
          button: 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 dark:text-gray-300 dark:hover:text-emerald-400 dark:hover:bg-emerald-900/20',
          primaryButton: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg',
          mobileButton: 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 dark:text-gray-300 dark:hover:text-emerald-400 dark:hover:bg-emerald-900/20'
        };
    }
  };
  
  const colors = getPageColors();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', href: '/', icon: '🏠' },
    { name: 'Dashboard', href: '/dashboard', icon: '📈' },
    { name: 'Calculator', href: '/data-input', icon: '🧮' },
    { name: 'Games', href: '/gamification', icon: '🎮' },
    { name: 'Community', href: '/community-impact', icon: '🌍' },
    { name: 'Learn', href: '/learn-more', icon: '📚' },
  ];

  const authItems = [
    { name: 'Login', href: '/login', variant: 'ghost' },
    { name: 'Sign Up', href: '/register', variant: 'primary' },
  ];

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${colors.navbar}`}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <motion.div
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <Link href="/" className="flex items-center space-x-3">
              <motion.div
                className={`p-2 rounded-xl ${colors.logo}`}
                whileHover={{ 
                  scale: 1.1,
                  rotate: 15
                }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <span className="text-2xl">🌱</span>
              </motion.div>
              <div className="flex flex-col">
                <span 
                  className={`text-2xl font-bold ${colors.logoText}`}
                >
                  GreenTrack
                </span>
                <span 
                  className={`text-xs font-medium ${colors.logoText === 'text-white' ? 'text-white/70' : 'text-gray-500'}`}
                >
                  Eco Analytics
                </span>
              </div>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <Link href={item.href}>
                  <motion.div
                    className={`relative px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 group ${colors.text}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="text-base">{item.icon}</span>
                    <span>{item.name}</span>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {authItems.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + index * 0.1, duration: 0.5 }}
              >
                <Link href={item.href}>
                  <motion.button
                    className={`px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                      item.variant === 'primary'
                        ? colors.primaryButton
                        : colors.button
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {item.name}
                  </motion.button>
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            className={`md:hidden p-2 rounded-lg transition-colors ${colors.mobileButton}`}
            onClick={() => setIsOpen(!isOpen)}
            whileTap={{ scale: 0.95 }}
          >
            <motion.div
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              {isOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </motion.div>
          </motion.button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="md:hidden bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-t border-gray-200/50 dark:border-gray-700/50"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="px-4 py-6 space-y-3">
              {navItems.map((item, index) => (
                <motion.div
                  key={item.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Link href={item.href}>
                    <div className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${colors.text}`}>
                      <span className="text-base">{item.icon}</span>
                      <span className="font-medium">{item.name}</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
              
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                {authItems.map((item, index) => (
                  <motion.div
                    key={item.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                  >
                    <Link href={item.href}>
                      <button className={`w-full px-4 py-3 rounded-lg font-semibold transition-all duration-200 ${
                        item.variant === 'primary'
                          ? colors.primaryButton
                          : colors.button
                      }`}>
                        {item.name}
                      </button>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default EnhancedNavbar;
