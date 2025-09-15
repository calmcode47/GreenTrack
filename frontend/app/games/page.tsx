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
      case 'Easy': return 'text-green-400 bg-green-400/20';
      case 'Medium': return 'text-yellow-400 bg-yellow-400/20';
      case 'Hard': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-green-900 to-blue-900 relative overflow-hidden">
      <GamesBackground />
      <EnhancedNavbar />
      
      <div className="relative z-10 pt-24 pb-16">
        {/* Header Section */}
        <motion.div 
          className="text-center mb-16 px-4"
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-block mb-6"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="text-7xl">🎮</span>
          </motion.div>
          <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-8">
            Sustainability Games
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Learn, compete, and make a difference through engaging games that promote environmental awareness and sustainable practices.
          </p>
        </motion.div>

        {/* Featured Games Carousel */}
        <motion.div 
          className="mb-20 px-4"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <h2 className="text-4xl font-bold text-white mb-12 text-center">Featured Games</h2>
          <div className="flex overflow-x-auto space-x-8 pb-6 px-6">
            {featuredGames.map((game, index) => (
              <motion.div
                key={game.id}
                className="min-w-[320px] bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-xl rounded-2xl p-6 border border-white/10 shadow-2xl"
                whileHover={{ scale: 1.02, y: -5 }}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-4xl">{game.image}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-yellow-400">⭐</span>
                    <span className="text-white font-semibold">{game.rating}</span>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{game.title}</h3>
                <p className="text-gray-300 text-sm mb-4 line-clamp-2">{game.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                  <span>{game.duration}</span>
                  <span>{game.players} players</span>
                  <span className={`px-2 py-1 rounded-full ${getDifficultyColor(game.difficulty)}`}>
                    {game.difficulty}
                  </span>
                </div>
                <motion.button
                  className="w-full bg-gradient-to-r from-green-500 to-blue-600 text-white py-2 rounded-lg font-semibold"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Play Now
                </motion.button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Filters and Search */}
        <motion.div 
          className="max-w-7xl mx-auto px-4 mb-16"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          {/* Search Bar */}
          <div className="mb-12">
            <motion.div 
              className="relative max-w-lg mx-auto"
              whileFocus={{ scale: 1.02 }}
            >
              <input
                type="text"
                placeholder="Search games..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-6 py-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition-all duration-300"
              />
              <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl">🔍</span>
            </motion.div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {categories.map((category) => (
              <motion.button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-green-500 to-blue-600 text-white shadow-lg'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20 border border-white/20'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="mr-2">{category.icon}</span>
                {category.name}
              </motion.button>
            ))}
          </div>

          {/* Sort Options */}
          <div className="flex justify-center mb-8">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-6 py-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
            >
              <option value="popular" className="bg-gray-800">Most Popular</option>
              <option value="rating" className="bg-gray-800">Highest Rated</option>
              <option value="newest" className="bg-gray-800">Newest</option>
              <option value="progress" className="bg-gray-800">My Progress</option>
            </select>
          </div>
        </motion.div>

        {/* Games Grid */}
        <div className="max-w-6xl mx-auto px-4">
          <AnimatePresence mode="wait">
            <motion.div 
              key={`${selectedCategory}-${searchTerm}-${sortBy}`}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
            >
              {filteredGames.map((game) => (
                <motion.div
                  key={game.id}
                  variants={cardVariants}
                  className="group w-full max-w-sm bg-gradient-to-br from-gray-800/95 to-gray-900/95 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-2xl hover:shadow-cyan-500/40 transition-all duration-500 relative overflow-hidden"
                  whileHover={{ 
                    scale: 1.05, 
                    y: -10,
                    boxShadow: "0 30px 60px -12px rgba(0, 255, 255, 0.3)"
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Animated Background Glow */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-purple-500/15 rounded-2xl"
                    animate={{
                      opacity: [0.2, 0.4, 0.2],
                      scale: [0.98, 1.02, 0.98],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  
                  {/* New Badge */}
                  {game.isNew && (
                    <motion.div
                      className="absolute -top-2 -right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-3 py-1 rounded-full text-sm font-bold"
                      animate={{ rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      NEW
                    </motion.div>
                  )}

                  {/* Game Header */}
                  <div className="relative flex items-center justify-between mb-6 z-10">
                    <motion.div
                      className="relative"
                      whileHover={{ scale: 1.1 }}
                      transition={{ type: "spring", stiffness: 300 }}
                    >
                      <motion.span 
                        className="text-5xl block"
                        animate={{
                          rotateY: [0, 10, -10, 0],
                        }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      >
                        {game.image}
                      </motion.span>
                      <motion.div
                        className="absolute inset-0 blur-md opacity-50"
                        animate={{
                          scale: [1, 1.2, 1],
                          opacity: [0.3, 0.6, 0.3],
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      >
                        {game.image}
                      </motion.div>
                    </motion.div>
                    
                    <motion.div 
                      className="text-right"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    >
                      <motion.div 
                        className="flex items-center space-x-1 mb-1"
                        whileHover={{ scale: 1.05 }}
                      >
                        <motion.span 
                          className="text-yellow-400"
                          animate={{ rotate: [0, 15, -15, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >⭐</motion.span>
                        <span className="text-white font-semibold">{game.rating}</span>
                      </motion.div>
                      <span className="text-sm text-gray-400">({game.reviews} reviews)</span>
                    </motion.div>
                  </div>

                  {/* Game Info */}
                  <motion.h3 
                    className="relative text-2xl font-bold text-white mb-4 group-hover:text-cyan-400 transition-colors z-10"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    {game.title}
                  </motion.h3>
                  <motion.p 
                    className="text-gray-300 text-sm mb-6 leading-relaxed relative z-10"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    {game.description}
                  </motion.p>

                  {/* Game Stats */}
                  <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
                    <span className="flex items-center">⏱️ {game.duration}</span>
                    <span className="flex items-center">👥 {game.players}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(game.difficulty)}`}>
                      {game.difficulty}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-400">Progress</span>
                      <span className="text-sm text-white font-semibold">{game.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                      <motion.div
                        className={`h-full bg-gradient-to-r ${getProgressColor(game.progress)} shadow-lg`}
                        initial={{ width: 0 }}
                        animate={{ width: `${game.progress}%` }}
                        transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                      />
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-2 mb-6 flex-grow">
                    {game.badges.map((badge, index) => (
                      <motion.span
                        key={badge}
                        className="bg-gradient-to-r from-green-500/20 to-blue-500/20 text-green-300 px-3 py-1 rounded-full text-xs border border-green-400/30"
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: 0.7 + index * 0.1 }}
                      >
                        🏆 {badge}
                      </motion.span>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <motion.div 
                    className="flex space-x-3 relative z-10 mt-auto"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                  >
                    <motion.button
                      className="relative flex-1 bg-gradient-to-r from-cyan-500 to-blue-600 text-white py-3 rounded-lg font-semibold shadow-lg overflow-hidden group"
                      whileHover={{ 
                        scale: 1.02,
                        boxShadow: "0 10px 25px rgba(6, 182, 212, 0.4)"
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"
                        initial={{ x: '-100%' }}
                        whileHover={{ x: '100%' }}
                        transition={{ duration: 0.6 }}
                      />
                      <span className="relative z-10">Play Game</span>
                    </motion.button>
                    
                    <motion.button
                      className="px-4 py-3 bg-white/10 text-gray-300 rounded-lg border border-white/20 hover:bg-white/20 hover:border-cyan-400/50 transition-all duration-300 backdrop-blur-sm"
                      whileHover={{ 
                        scale: 1.05,
                        backgroundColor: "rgba(255, 255, 255, 0.15)",
                        color: "#06b6d4"
                      }}
                      whileTap={{ scale: 0.95 }}
                      title="More Info"
                    >
                      <motion.span
                        animate={{ rotate: [0, 360] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      >
                        ℹ️
                      </motion.span>
                    </motion.button>
                  </motion.div>
                </motion.div>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* No Results */}
          {filteredGames.length === 0 && (
            <motion.div
              className="text-center py-16"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="text-6xl mb-4">🎮</div>
              <h3 className="text-2xl font-bold text-white mb-2">No Games Found</h3>
              <p className="text-gray-400">Try adjusting your search criteria or browse different categories.</p>
            </motion.div>
          )}
        </div>

        {/* Achievement Section */}
        <motion.div 
          className="max-w-5xl mx-auto mt-24 px-4 text-center"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          <div className="bg-gradient-to-r from-gray-800/70 to-gray-900/70 backdrop-blur-xl rounded-3xl p-10 border border-white/20 shadow-2xl">
            <h2 className="text-4xl font-bold text-white mb-8">Your Gaming Journey</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div 
                className="text-center"
                whileHover={{ scale: 1.05 }}
              >
                <div className="text-4xl mb-2">🏆</div>
                <div className="text-2xl font-bold text-green-400 mb-1">12</div>
                <div className="text-gray-400">Achievements Earned</div>
              </motion.div>
              <motion.div 
                className="text-center"
                whileHover={{ scale: 1.05 }}
              >
                <div className="text-4xl mb-2">⚡</div>
                <div className="text-2xl font-bold text-blue-400 mb-1">1,250</div>
                <div className="text-gray-400">EcoPoints Earned</div>
              </motion.div>
              <motion.div 
                className="text-center"
                whileHover={{ scale: 1.05 }}
              >
                <div className="text-4xl mb-2">🌱</div>
                <div className="text-2xl font-bold text-purple-400 mb-1">Level 8</div>
                <div className="text-gray-400">Eco Warrior</div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default GamesPage;