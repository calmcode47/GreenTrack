'use client';
import React, { useState, useRef, useEffect, memo, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname, useRouter } from 'next/navigation';
import { Search, X, LogOut, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { usePerformanceOptimization } from './PerformanceOptimizer';

const EnhancedNavbar = memo(() => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const searchInputRef = useRef(null);
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const metrics = usePerformanceOptimization();
  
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
      case '/games':
        return {
          navbar: 'bg-gray-900/95 backdrop-blur-xl shadow-lg border-b border-cyan-500/30',
          text: 'text-gray-300 hover:text-cyan-400 hover:bg-cyan-500/10',
          logo: 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-md',
          logoText: 'bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent',
          logoIcon: 'text-white',
          button: 'text-gray-300 hover:text-cyan-400 hover:bg-cyan-500/10',
          primaryButton: 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg',
          mobileButton: 'text-gray-300 hover:text-cyan-400 hover:bg-cyan-500/10'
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

  // Memoized navigation data for better performance
  const allPages = useMemo(() => [
    { name: 'Home', href: '/', icon: '🏠', description: 'Welcome to GreenTrack' },
    { name: 'Dashboard', href: '/dashboard', icon: '📈', description: 'View your sustainability metrics' },
    { name: 'Calculator', href: '/data-input', icon: '🧮', description: 'Calculate your carbon footprint' },
    { name: 'Achievements', href: '/achievements', icon: '🏆', description: 'View your eco achievements' },
    { name: 'Games', href: '/games', icon: '🎮', description: 'Play sustainability games' },
    { name: 'Community', href: '/community-impact', icon: '🌍', description: 'See community impact' },
    { name: 'Learn', href: '/learn-more', icon: '📚', description: 'Learn about sustainability' },
    { name: 'Profile', href: '/profile', icon: '👤', description: 'Manage your account settings' },
    { name: 'Login', href: '/login', icon: '🔐', description: 'Sign in to your account' },
    { name: 'Register', href: '/register', icon: '📝', description: 'Create a new account' },
  ], []);

  const navItems = useMemo(() => [
    { name: 'Home', href: '/', icon: '🏠' },
    { name: 'Dashboard', href: '/dashboard', icon: '📈' },
    { name: 'Calculator', href: '/data-input', icon: '🧮' },
    { name: 'Achievements', href: '/achievements', icon: '🏆' },
    { name: 'Games', href: '/games', icon: '🎮' },
    { name: 'Community', href: '/community-impact', icon: '🌍' },
    { name: 'Learn', href: '/learn-more', icon: '📚' },
    { name: 'Profile', href: '/profile', icon: '👤' },
  ], []);

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = allPages.filter(page =>
        page.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        page.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(filtered);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearchSelect = useCallback((href) => {
    router.push(href);
    setIsSearchOpen(false);
    setSearchQuery('');
    setSearchResults([]);
  }, [router]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
      setSearchQuery('');
      setSearchResults([]);
    } else if (e.key === 'Enter' && searchResults.length > 0) {
      handleSearchSelect(searchResults[0].href);
    }
  }, [searchResults, handleSearchSelect]);

  const authItems = [
    { name: 'Login', href: '/login', variant: 'ghost' },
    { name: 'Sign Up', href: '/register', variant: 'primary' },
  ];

  // Performance-aware rendering optimizations
  const motionProps = useMemo(() => {
    if (metrics.shouldReduceAnimations) {
      return {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        transition: { duration: 0 }
      };
    }
    return {
      initial: { y: -100, opacity: 0 },
      animate: { y: 0, opacity: 1 },
      transition: { duration: metrics.performanceLevel === 'low' ? 0.3 : 0.8, ease: "easeOut" }
    };
  }, [metrics.shouldReduceAnimations, metrics.performanceLevel]);

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${colors.navbar}`}
      {...motionProps}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <motion.div
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <Link href="/" className="flex items-center space-x-3 h-12">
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
              <div className="flex flex-col justify-center">
                <span 
                  className={`text-2xl font-bold leading-tight ${colors.logoText}`}
                >
                  GreenTrack
                </span>
                <span 
                  className={`text-xs font-medium leading-tight ${colors.logoText === 'text-white' ? 'text-white/70' : 'text-gray-500'}`}
                >
                  Eco Analytics
                </span>
              </div>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navItems.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
              >
                <Link href={item.href}>
                  <motion.div
                    className={`relative px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 group ${colors.text}`}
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

          {/* Search Bar */}
          <div className="hidden md:flex items-center relative">
            <motion.div
              className="relative"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <motion.button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className={`p-2.5 rounded-lg transition-all duration-200 ${colors.button} flex items-center space-x-2`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Search className="h-4 w-4" />
                <span className="text-sm hidden lg:block">Search...</span>
              </motion.button>
              
              <AnimatePresence>
                {isSearchOpen && (
                  <motion.div
                    className="absolute top-full right-0 mt-2 w-80 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden z-50"
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="p-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          placeholder="Search pages..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={handleKeyDown}
                          className="w-full pl-10 pr-10 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 dark:text-gray-100"
                        />
                        <button
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery('');
                            setSearchResults([]);
                          }}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      
                      {searchResults.length > 0 && (
                        <div className="mt-4 max-h-64 overflow-y-auto">
                          {searchResults.map((page, index) => (
                            <motion.button
                              key={page.href}
                              onClick={() => handleSearchSelect(page.href)}
                              className="w-full text-left p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex items-center space-x-3"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              whileHover={{ scale: 1.02 }}
                            >
                              <span className="text-lg">{page.icon}</span>
                              <div>
                                <div className="font-medium text-gray-900 dark:text-gray-100">{page.name}</div>
                                <div className="text-sm text-gray-500 dark:text-gray-400">{page.description}</div>
                              </div>
                            </motion.button>
                          ))}
                        </div>
                      )}
                      
                      {searchQuery && searchResults.length === 0 && (
                        <div className="mt-4 text-center py-8 text-gray-500 dark:text-gray-400">
                          <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p>No pages found for "{searchQuery}"</p>
                        </div>
                      )}
                      
                      {!searchQuery && (
                        <div className="mt-4 text-center py-4 text-gray-500 dark:text-gray-400">
                          <p className="text-sm">Type to search pages...</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              // User is authenticated - show user info and logout
              <>
                <motion.div
                  className="flex items-center space-x-3 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-lg"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                >
                  <User className="h-4 w-4" />
                  <span className="text-sm font-medium">
                    {user.full_name || user.email}
                  </span>
                </motion.div>
                <motion.button
                  onClick={logout}
                  className={`px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 flex items-center space-x-2 ${colors.button} hover:bg-red-50 hover:text-red-600`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7, duration: 0.5 }}
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </motion.button>
              </>
            ) : (
              // User is not authenticated - show login/signup buttons
              authItems.map((item, index) => (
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
              ))
            )}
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
                {user ? (
                  // User is authenticated - show user info and logout
                  <>
                    <motion.div
                      className="flex items-center space-x-3 px-4 py-3 bg-white/10 backdrop-blur-sm rounded-lg"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <User className="h-5 w-5" />
                      <span className="font-medium">
                        {user.full_name || user.email}
                      </span>
                    </motion.div>
                    <motion.button
                      onClick={logout}
                      className="w-full px-4 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center space-x-2 bg-red-50 text-red-600 hover:bg-red-100"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.35 }}
                    >
                      <LogOut className="h-5 w-5" />
                      <span>Logout</span>
                    </motion.button>
                  </>
                ) : (
                  // User is not authenticated - show login/signup buttons
                  authItems.map((item, index) => (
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
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
});

// Add display name for debugging
EnhancedNavbar.displayName = 'EnhancedNavbar';

export default EnhancedNavbar;
