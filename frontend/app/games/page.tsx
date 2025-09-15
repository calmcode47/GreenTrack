'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import EnhancedNavbar from '@/components/Navbar';
import GamesBackground from '@/components/GamesBackground';

const GamesPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const [filteredGames, setFilteredGames] = useState<any[]>([]);

  const categories = [
    { id: 'all', name: 'All Games', icon: '🎮' },
    { id: 'energy', name: 'Energy', icon: '⚡' },
    { id: 'waste', name: 'Waste Management', icon: '♻️' },
    { id: 'transport', name: 'Transport', icon: '🚗' },
    { id: 'water', name: 'Water Conservation', icon: '💧' },
    { id: 'nature', name: 'Nature & Wildlife', icon: '🌿' },
  ];

  const games = [
    {
      id: 1,
      title: 'EcoCity Builder',
      category: 'energy',
      difficulty: 'Medium',
      duration: '30 min',
      players: '1-4',
      rating: 4.8,
      reviews: 1250,
      image: '🏙️',
      description: 'Build sustainable cities while managing resources and reducing carbon footprint.',
      progress: 75,
      badges: ['Carbon Neutral', 'Green Builder'],
      isNew: true,
      featured: true
    },
    {
      id: 2,
      title: 'Waste Warrior',
      category: 'waste',
      difficulty: 'Easy',
      duration: '15 min',
      players: '1',
      rating: 4.6,
      reviews: 890,
      image: '🗑️',
      description: 'Sort waste correctly and learn about recycling in this fast-paced puzzle game.',
      progress: 45,
      badges: ['Recycling Master'],
      isNew: false,
      featured: false
    },
    {
      id: 3,
      title: 'Green Transport Challenge',
      category: 'transport',
      difficulty: 'Hard',
      duration: '45 min',
      players: '2-6',
      rating: 4.9,
      reviews: 2100,
      image: '🚲',
      description: 'Plan eco-friendly transportation networks for growing cities.',
      progress: 20,
      badges: ['Public Transport Pro'],
      isNew: false,
      featured: true
    },
    {
      id: 4,
      title: 'Water Conservation Quest',
      category: 'water',
      difficulty: 'Medium',
      duration: '25 min',
      players: '1-2',
      rating: 4.7,
      reviews: 750,
      image: '🌊',
      description: 'Save water resources while maintaining agricultural productivity.',
      progress: 60,
      badges: ['Water Saver', 'Drought Fighter'],
      isNew: true,
      featured: false
    },
    {
      id: 5,
      title: 'Wildlife Sanctuary Manager',
      category: 'nature',
      difficulty: 'Hard',
      duration: '60 min',
      players: '1',
      rating: 4.9,
      reviews: 1800,
      image: '🦎',
      description: 'Protect endangered species and restore natural habitats.',
      progress: 85,
      badges: ['Wildlife Guardian', 'Habitat Restorer', 'Species Protector'],
      isNew: false,
      featured: true
    },
    {
      id: 6,
      title: 'Solar Panel Puzzle',
      category: 'energy',
      difficulty: 'Easy',
      duration: '20 min',
      players: '1',
      rating: 4.4,
      reviews: 620,
      image: '☀️',
      description: 'Optimize solar panel placement for maximum energy efficiency.',
      progress: 30,
      badges: ['Solar Expert'],
      isNew: true,
      featured: false
    }
  ];

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-400 bg-green-400/20 border-green-400/30';
      case 'Medium': return 'text-yellow-400 bg-yellow-400/20 border-yellow-400/30';
      case 'Hard': return 'text-red-400 bg-red-400/20 border-red-400/30';
      default: return 'text-gray-400 bg-gray-400/20 border-gray-400/30';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'from-green-400 to-emerald-500';
    if (progress >= 50) return 'from-yellow-400 to-orange-500';
    return 'from-blue-400 to-purple-500';
  };

  useEffect(() => {
    let filtered = [...games];

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(game => game.category === selectedCategory);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(game =>
        game.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        game.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort games
    switch (sortBy) {
      case 'popular':
        filtered.sort((a, b) => b.reviews - a.reviews);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        filtered.sort((a, b) => Number(b.isNew) - Number(a.isNew));
        break;
      case 'progress':
        filtered.sort((a, b) => b.progress - a.progress);
        break;
    }

    setFilteredGames(filtered);
  }, [selectedCategory, searchTerm, sortBy]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 50,
      scale: 0.9
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut"
      }
    }
  };

  const featuredGames = games.filter(game => game.featured);

  return (
    <div className="min-h-screen bg-gray-900 relative">
      {/* Background */}
      <GamesBackground />
      
      {/* Navigation */}
      <EnhancedNavbar />
      
      {/* Main Content */}
      <div className="relative z-20 pt-20">
        
        {/* Page Header */}
        <section className="py-24 text-center relative">
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="max-w-6xl mx-auto px-6"
          >
            {/* Animated Background Elements */}
            <motion.div
              className="absolute inset-0 -z-10"
              animate={{
                background: [
                  'radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.1), transparent)',
                  'radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.1), transparent)',
                  'radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.1), transparent)',
                  'radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.1), transparent)',
                ]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            
            <motion.div
              className="inline-block mb-8 relative"
              animate={{ 
                rotate: [0, 15, -15, 0],
                scale: [1, 1.1, 0.9, 1]
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="text-9xl md:text-[10rem] drop-shadow-2xl">🎮</span>
              
              {/* Orbiting particles around game icon */}
              {Array.from({ length: 6 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-3 h-3 rounded-full"
                  style={{
                    background: ['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'][i],
                    boxShadow: `0 0 10px ${['#22c55e', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'][i]}`,
                  }}
                  animate={{
                    x: Math.cos((i * Math.PI * 2) / 6) * 80,
                    y: Math.sin((i * Math.PI * 2) / 6) * 80,
                    rotate: [0, 360],
                  }}
                  transition={{
                    duration: 3 + i * 0.2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              ))}
            </motion.div>
            
            <motion.h1 
              className="text-6xl md:text-8xl lg:text-9xl font-bold mb-8"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.5, delay: 0.3, ease: "easeOut" }}
            >
              <motion.span
                className="bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 bg-clip-text text-transparent"
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  backgroundSize: '200% 200%',
                }}
              >
                Sustainability
              </motion.span>
              <br />
              <motion.span
                className="bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 bg-clip-text text-transparent"
                animate={{
                  backgroundPosition: ['100% 50%', '0% 50%', '100% 50%'],
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 3 }}
                style={{
                  backgroundSize: '200% 200%',
                }}
              >
                Games
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-2xl md:text-3xl text-gray-300 leading-relaxed max-w-4xl mx-auto mb-12"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8 }}
            >
              <motion.span
                animate={{ color: ['#d1d5db', '#22c55e', '#3b82f6', '#8b5cf6', '#d1d5db'] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              >
                Learn, compete, and make a difference
              </motion.span>
              {' '}through engaging games that promote environmental awareness and sustainable practices.
            </motion.p>
            
            {/* Call-to-action buttons */}
            <motion.div
              className="flex flex-col sm:flex-row gap-6 justify-center items-center"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.2 }}
            >
              <motion.button
                className="px-10 py-5 bg-gradient-to-r from-green-500 to-blue-600 text-white text-xl font-bold rounded-2xl shadow-2xl relative overflow-hidden group"
                whileHover={{ 
                  scale: 1.1, 
                  boxShadow: "0 25px 50px rgba(34, 197, 94, 0.4)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
                  initial={{ x: '-100%' }}
                  whileHover={{ x: '100%' }}
                  transition={{ duration: 0.8 }}
                />
                <span className="relative z-10">🚀 Start Playing</span>
              </motion.button>
              
              <motion.button
                className="px-10 py-5 bg-gray-800/80 backdrop-blur-lg text-white text-xl font-semibold rounded-2xl border border-gray-600/50 hover:border-green-500/50 transition-all duration-300"
                whileHover={{ 
                  scale: 1.05,
                  backgroundColor: "rgba(31, 41, 55, 0.9)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                📈 View Leaderboard
              </motion.button>
            </motion.div>
          </motion.div>
        </section>

        {/* Featured Games Section */}
        <section className="py-24 bg-gray-800/50 relative overflow-hidden">
          {/* Section Background Effects */}
          <motion.div
            className="absolute inset-0 opacity-30"
            animate={{
              background: [
                'linear-gradient(45deg, transparent, rgba(34, 197, 94, 0.1), transparent)',
                'linear-gradient(135deg, transparent, rgba(59, 130, 246, 0.1), transparent)',
                'linear-gradient(225deg, transparent, rgba(139, 92, 246, 0.1), transparent)',
                'linear-gradient(315deg, transparent, rgba(34, 197, 94, 0.1), transparent)',
              ]
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          
          <div className="max-w-8xl mx-auto px-6">
            <motion.div
              className="text-center mb-16"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
            >
              <motion.h2 
                className="text-5xl md:text-6xl font-bold text-white mb-6 relative"
                animate={{
                  textShadow: [
                    '0 0 20px rgba(34, 197, 94, 0.5)',
                    '0 0 30px rgba(59, 130, 246, 0.5)',
                    '0 0 25px rgba(139, 92, 246, 0.5)',
                    '0 0 20px rgba(34, 197, 94, 0.5)',
                  ]
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
                🌟 Featured Games
              </motion.h2>
              
              <motion.p
                className="text-xl text-gray-300 max-w-3xl mx-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
              >
                Discover our most popular and engaging sustainability games
              </motion.p>
            </motion.div>
            
            <div className="grid lg:grid-cols-3 gap-10">
              {featuredGames.map((game, index) => (
                <motion.div
                  key={game.id}
                  className="group relative bg-gray-800/90 backdrop-blur-lg rounded-3xl p-8 border border-gray-700/50 hover:border-green-500/70 transition-all duration-500 overflow-hidden"
                  initial={{ opacity: 0, y: 80, rotateX: 15 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  transition={{ 
                    duration: 0.8, 
                    delay: index * 0.2,
                    type: "spring",
                    stiffness: 100
                  }}
                  whileHover={{ 
                    scale: 1.05, 
                    y: -15,
                    rotateY: 2,
                    boxShadow: "0 30px 60px rgba(34, 197, 94, 0.3)"
                  }}
                >
                  {/* Card Background Glow */}
                  <motion.div
                    className="absolute inset-0 rounded-3xl opacity-50"
                    animate={{
                      background: [
                        `radial-gradient(circle at 50% 50%, ${['#22c55e', '#3b82f6', '#8b5cf6'][index]}20, transparent)`,
                        `radial-gradient(circle at 30% 70%, ${['#22c55e', '#3b82f6', '#8b5cf6'][index]}30, transparent)`,
                        `radial-gradient(circle at 70% 30%, ${['#22c55e', '#3b82f6', '#8b5cf6'][index]}20, transparent)`,
                        `radial-gradient(circle at 50% 50%, ${['#22c55e', '#3b82f6', '#8b5cf6'][index]}20, transparent)`,
                      ]
                    }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                  />
                  
                  {/* Floating particles in card */}
                  {Array.from({ length: 3 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1 h-1 rounded-full"
                      style={{
                        background: ['#22c55e', '#3b82f6', '#8b5cf6'][index],
                        top: `${20 + i * 25}%`,
                        left: `${10 + i * 30}%`,
                      }}
                      animate={{
                        y: [0, -20, 0],
                        opacity: [0.3, 0.8, 0.3],
                        scale: [1, 1.5, 1],
                      }}
                      transition={{
                        duration: 3 + i,
                        delay: i * 0.5,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-6">
                      <motion.span 
                        className="text-6xl"
                        whileHover={{ 
                          scale: 1.2, 
                          rotate: [0, -10, 10, 0],
                          filter: "drop-shadow(0 0 20px currentColor)"
                        }}
                        transition={{ duration: 0.6 }}
                      >
                        {game.image}
                      </motion.span>
                      <motion.div 
                        className="flex items-center text-yellow-400 text-lg"
                        whileHover={{ scale: 1.1 }}
                      >
                        <motion.span
                          animate={{ rotate: [0, 360] }}
                          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                        >⭐</motion.span>
                        <span className="ml-2 font-bold">{game.rating}</span>
                      </motion.div>
                    </div>
                    
                    <motion.h3 
                      className="text-2xl font-bold text-white mb-4 group-hover:text-green-400 transition-colors"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.3 }}
                    >
                      {game.title}
                    </motion.h3>
                    
                    <motion.p 
                      className="text-gray-300 text-lg mb-6 leading-relaxed"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6, delay: 0.5 }}
                    >
                      {game.description}
                    </motion.p>
                    
                    <motion.div 
                      className="flex items-center justify-between text-base text-gray-400 mb-6"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.7 }}
                    >
                      <motion.span 
                        className="flex items-center"
                        whileHover={{ color: "#22c55e" }}
                      >
                        ⏱️ {game.duration}
                      </motion.span>
                      <motion.span 
                        className="flex items-center"
                        whileHover={{ color: "#3b82f6" }}
                      >
                        👥 {game.players}
                      </motion.span>
                      <motion.span 
                        className={`px-3 py-1 rounded-full text-sm font-semibold border ${getDifficultyColor(game.difficulty)}`}
                        whileHover={{ scale: 1.05 }}
                      >
                        {game.difficulty}
                      </motion.span>
                    </motion.div>
                    
                    <motion.button 
                      className="w-full bg-gradient-to-r from-green-500 to-blue-600 text-white py-4 rounded-2xl text-xl font-bold shadow-lg relative overflow-hidden group"
                      whileHover={{ 
                        scale: 1.02,
                        boxShadow: "0 15px 30px rgba(34, 197, 94, 0.4)"
                      }}
                      whileTap={{ scale: 0.98 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.9 }}
                    >
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
                        initial={{ x: '-100%' }}
                        whileHover={{ x: '100%' }}
                        transition={{ duration: 0.8 }}
                      />
                      <span className="relative z-10">🎮 Play Now</span>
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Search and Filters Section */}
        <section className="py-24 relative">
          {/* Section Background */}
          <motion.div
            className="absolute inset-0 opacity-20"
            animate={{
              background: [
                'linear-gradient(0deg, transparent, rgba(34, 197, 94, 0.1), transparent)',
                'linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.1), transparent)',
                'linear-gradient(180deg, transparent, rgba(139, 92, 246, 0.1), transparent)',
                'linear-gradient(270deg, transparent, rgba(34, 197, 94, 0.1), transparent)',
              ]
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          />
          
          <div className="max-w-6xl mx-auto px-6">
            
            {/* Search Bar */}
            <motion.div 
              className="mb-16"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.h3
                className="text-4xl font-bold text-white text-center mb-12"
                animate={{
                  textShadow: [
                    '0 0 10px rgba(34, 197, 94, 0.5)',
                    '0 0 20px rgba(59, 130, 246, 0.5)',
                    '0 0 15px rgba(139, 92, 246, 0.5)',
                    '0 0 10px rgba(34, 197, 94, 0.5)',
                  ]
                }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                🔍 Find Your Perfect Game
              </motion.h3>
              
              <div className="relative max-w-2xl mx-auto">
                <motion.input
                  type="text"
                  placeholder="Search for sustainability games..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-8 py-6 bg-gray-800/90 backdrop-blur-xl border-2 border-gray-600/50 rounded-2xl text-white text-xl placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500/70 transition-all duration-500 shadow-2xl"
                  whileFocus={{
                    scale: 1.02,
                    boxShadow: "0 0 30px rgba(34, 197, 94, 0.3)",
                    borderColor: "rgba(34, 197, 94, 0.8)"
                  }}
                />
                <motion.span 
                  className="absolute right-6 top-1/2 transform -translate-y-1/2 text-gray-400 text-2xl"
                  animate={{
                    rotate: [0, 360],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{
                    rotate: { duration: 12, repeat: Infinity, ease: "linear" },
                    scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                  }}
                >
                  🔍
                </motion.span>
                
                {/* Search suggestion highlight */}
                <motion.div
                  className="absolute inset-0 rounded-2xl opacity-0 pointer-events-none"
                  style={{
                    background: "linear-gradient(90deg, transparent, rgba(34, 197, 94, 0.1), transparent)"
                  }}
                  animate={{
                    x: ["-100%", "100%"],
                    opacity: searchTerm ? [0, 0.5, 0] : 0
                  }}
                  transition={{
                    duration: 2,
                    repeat: searchTerm ? Infinity : 0,
                    ease: "linear"
                  }}
                />
              </div>
            </motion.div>

            {/* Category Filters */}
            <motion.div 
              className="mb-12"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="flex flex-wrap justify-center gap-4">
                {categories.map((category, index) => (
                  <motion.button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 border ${
                      selectedCategory === category.id
                        ? 'bg-gradient-to-r from-green-500 to-blue-600 text-white border-transparent shadow-lg'
                        : 'bg-gray-800/50 text-gray-300 border-gray-600/50 hover:bg-gray-700/50 hover:border-gray-500/50'
                    }`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <span className="mr-2">{category.icon}</span>
                    {category.name}
                  </motion.button>
                ))}
              </div>
            </motion.div>

            {/* Sort Options */}
            <motion.div 
              className="flex justify-center mb-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-6 py-3 bg-gray-800/80 backdrop-blur-lg border border-gray-600/50 rounded-full text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="popular">Most Popular</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest</option>
                <option value="progress">My Progress</option>
              </select>
            </motion.div>
          </div>
        </section>

        {/* Games Grid Section */}
        <section className="py-16 bg-gray-800/30">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-4xl font-bold text-white text-center mb-12">
              🎯 All Games
            </h2>
            
            <AnimatePresence mode="wait">
              <motion.div 
                key={`${selectedCategory}-${searchTerm}-${sortBy}`}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                {filteredGames.map((game) => (
                  <motion.div
                    key={game.id}
                    variants={cardVariants}
                    className="bg-gray-800/90 backdrop-blur-lg rounded-2xl p-6 border border-gray-700/50 hover:border-green-500/50 transition-all duration-500 relative group"
                    whileHover={{ 
                      scale: 1.05, 
                      y: -10,
                      boxShadow: "0 20px 40px rgba(34, 197, 94, 0.2)"
                    }}
                  >
                    {/* New Badge */}
                    {game.isNew && (
                      <div className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-3 py-1 rounded-full text-xs font-bold">
                        NEW
                      </div>
                    )}

                    {/* Game Header */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-4xl">{game.image}</span>
                      <div className="flex items-center text-yellow-400">
                        <span>⭐</span>
                        <span className="ml-1 font-semibold">{game.rating}</span>
                        <span className="text-xs text-gray-400 ml-1">({game.reviews})</span>
                      </div>
                    </div>

                    {/* Game Info */}
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-green-400 transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                      {game.description}
                    </p>

                    {/* Game Stats */}
                    <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                      <span className="flex items-center">⏱️ {game.duration}</span>
                      <span className="flex items-center">👥 {game.players}</span>
                      <span className={`px-2 py-1 rounded-full text-xs border ${getDifficultyColor(game.difficulty)}`}>
                        {game.difficulty}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-400">Progress</span>
                        <span className="text-sm text-white font-semibold">{game.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                        <motion.div
                          className={`h-full bg-gradient-to-r ${getProgressColor(game.progress)}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${game.progress}%` }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                        />
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {game.badges.map((badge, index) => (
                        <span
                          key={badge}
                          className="bg-green-500/20 text-green-300 px-2 py-1 rounded-full text-xs border border-green-400/30"
                        >
                          🏆 {badge}
                        </span>
                      ))}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-3">
                      <motion.button
                        className="flex-1 bg-gradient-to-r from-green-500 to-blue-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-blue-700 transition-all duration-300"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Play Game
                      </motion.button>
                      <motion.button
                        className="px-4 py-3 bg-gray-700/50 text-gray-300 rounded-xl border border-gray-600/50 hover:bg-gray-600/50 hover:border-gray-500/50 transition-all duration-300"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        ℹ️
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* No Results */}
            {filteredGames.length === 0 && (
              <motion.div
                className="text-center py-16"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="text-6xl mb-4">🎮</div>
                <h3 className="text-2xl font-bold text-white mb-2">No Games Found</h3>
                <p className="text-gray-400">Try adjusting your search criteria or browse different categories.</p>
              </motion.div>
            )}
          </div>
        </section>

        {/* Achievement Section */}
        <section className="py-20 bg-gray-800/50">
          <div className="max-w-5xl mx-auto px-4 text-center">
            <motion.div 
              className="bg-gray-800/80 backdrop-blur-lg rounded-3xl p-12 border border-gray-700/50"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="text-4xl font-bold text-white mb-12">
                🏆 Your Gaming Journey
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <motion.div 
                  className="text-center group"
                  whileHover={{ scale: 1.05, y: -5 }}
                >
                  <div className="text-5xl mb-4">🏆</div>
                  <div className="text-3xl font-bold text-green-400 mb-2">12</div>
                  <div className="text-gray-400">Achievements Earned</div>
                </motion.div>
                
                <motion.div 
                  className="text-center group"
                  whileHover={{ scale: 1.05, y: -5 }}
                >
                  <div className="text-5xl mb-4">⚡</div>
                  <div className="text-3xl font-bold text-blue-400 mb-2">1,250</div>
                  <div className="text-gray-400">EcoPoints Earned</div>
                </motion.div>
                
                <motion.div 
                  className="text-center group"
                  whileHover={{ scale: 1.05, y: -5 }}
                >
                  <div className="text-5xl mb-4">🌱</div>
                  <div className="text-3xl font-bold text-purple-400 mb-2">Level 8</div>
                  <div className="text-gray-400">Eco Warrior</div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default GamesPage;