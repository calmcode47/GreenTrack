'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trophy, 
  Target, 
  Zap, 
  Star, 
  Crown, 
  Medal, 
  Award, 
  TrendingUp, 
  Clock, 
  Calendar,
  Users,
  Gift,
  Coins,
  Flame,
  Shield,
  Sparkles,
  ChevronRight,
  Play,
  RotateCcw,
  CheckCircle,
  Lock,
  Gamepad2
} from 'lucide-react';
import GamesBackground from '@/components/GamesBackground';

interface Badge {
  id: number;
  name: string;
  description: string;
  earned: boolean;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  progress?: number;
  maxProgress?: number;
  points: number;
}

interface Challenge {
  id: number;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  timeLeft: string;
  completed: boolean;
  progress: number;
  maxProgress: number;
  type: 'daily' | 'weekly' | 'special';
}

interface Reward {
  id: number;
  name: string;
  description: string;
  cost: number;
  type: 'discount' | 'badge' | 'item' | 'unlock';
  available: boolean;
  icon: string;
}

const GamificationPage = () => {
  const [activeTab, setActiveTab] = React.useState('overview');
  const [points, setPoints] = React.useState(2847);
  const [level, setLevel] = React.useState(12);
  const [xp, setXp] = React.useState(2847);
  const [streak, setStreak] = React.useState(15);
  const [nextLevelXp] = React.useState(3000);
  
  const badges: Badge[] = [
    { 
      id: 1, 
      name: 'Eco Warrior', 
      description: 'Complete 50 eco challenges', 
      earned: true, 
      icon: '🌳', 
      rarity: 'epic',
      progress: 50,
      maxProgress: 50,
      points: 500
    },
    { 
      id: 2, 
      name: 'Green Commuter', 
      description: 'Use eco transport 100 times', 
      earned: true, 
      icon: '🚴', 
      rarity: 'rare',
      progress: 100,
      maxProgress: 100,
      points: 300
    },
    { 
      id: 3, 
      name: 'Plant-Based Pro', 
      description: 'Maintain plant-based diet for 30 days', 
      earned: false, 
      icon: '🥦', 
      rarity: 'rare',
      progress: 18,
      maxProgress: 30,
      points: 400
    },
    { 
      id: 4, 
      name: 'Energy Master', 
      description: 'Reduce energy by 500 kWh', 
      earned: false, 
      icon: '⚡', 
      rarity: 'legendary',
      progress: 347,
      maxProgress: 500,
      points: 1000
    },
    { 
      id: 5, 
      name: 'Carbon Crusher', 
      description: 'Offset 1 ton of CO₂', 
      earned: true, 
      icon: '🌬️', 
      rarity: 'epic',
      progress: 1200,
      maxProgress: 1000,
      points: 750
    },
    { 
      id: 6, 
      name: 'Recycling Guru', 
      description: 'Recycle 200kg of waste', 
      earned: false, 
      icon: '♻️', 
      rarity: 'common',
      progress: 134,
      maxProgress: 200,
      points: 200
    }
  ];

  const challenges: Challenge[] = [
    {
      id: 1,
      title: 'Walk 10,000 Steps',
      description: 'Take a walk instead of driving for short distances',
      difficulty: 'easy',
      points: 50,
      timeLeft: '18h 23m',
      completed: false,
      progress: 7823,
      maxProgress: 10000,
      type: 'daily'
    },
    {
      id: 2,
      title: 'Zero Waste Day',
      description: 'Produce no landfill waste for an entire day',
      difficulty: 'hard',
      points: 200,
      timeLeft: '6h 45m',
      completed: false,
      progress: 0,
      maxProgress: 1,
      type: 'daily'
    },
    {
      id: 3,
      title: 'Plant 5 Seeds',
      description: 'Start your own mini garden this week',
      difficulty: 'medium',
      points: 150,
      timeLeft: '4d 12h',
      completed: true,
      progress: 5,
      maxProgress: 5,
      type: 'weekly'
    },
    {
      id: 4,
      title: 'Earth Hour Challenge',
      description: 'Turn off all lights for 1 hour',
      difficulty: 'easy',
      points: 100,
      timeLeft: '2d 8h',
      completed: false,
      progress: 0,
      maxProgress: 1,
      type: 'special'
    }
  ];

  const rewards: Reward[] = [
    {
      id: 1,
      name: '10% Store Discount',
      description: 'Get 10% off on eco-friendly products',
      cost: 500,
      type: 'discount',
      available: true,
      icon: '🏷️'
    },
    {
      id: 2,
      name: 'Exclusive Badge',
      description: 'Unlock the limited edition Earth Guardian badge',
      cost: 1000,
      type: 'badge',
      available: true,
      icon: '🏅'
    },
    {
      id: 3,
      name: 'Tree Planting Kit',
      description: 'Physical kit to plant trees in your area',
      cost: 1500,
      type: 'item',
      available: true,
      icon: '🌱'
    },
    {
      id: 4,
      name: 'Premium Features',
      description: 'Unlock advanced analytics for 3 months',
      cost: 2000,
      type: 'unlock',
      available: false,
      icon: '✨'
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6 }
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-400 bg-gray-50 text-gray-800';
      case 'rare': return 'border-blue-400 bg-blue-50 text-blue-800';
      case 'epic': return 'border-purple-400 bg-purple-50 text-purple-800';
      case 'legendary': return 'border-yellow-400 bg-yellow-50 text-yellow-800';
      default: return 'border-gray-400 bg-gray-50 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 border-green-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-400';
      case 'hard': return 'bg-red-100 text-red-800 border-red-400';
      default: return 'bg-gray-100 text-gray-800 border-gray-400';
    }
  };

  const getChallengeTypeColor = (type: string) => {
    switch (type) {
      case 'daily': return 'bg-blue-500';
      case 'weekly': return 'bg-purple-500';
      case 'special': return 'bg-gradient-to-r from-yellow-400 to-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const progressPercentage = (xp / nextLevelXp) * 100;

  return (
    <>
      <GamesBackground />
      <main className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 relative">
        <motion.div
          className="max-w-7xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Enhanced Header Section */}
          <motion.div 
            className="text-center mb-12 relative"
            variants={itemVariants}
          >
            {/* Floating gaming elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                  animate={{
                    y: [0, -30, 0],
                    x: [0, Math.sin(i) * 20, 0],
                    rotate: [0, 360],
                    opacity: [0.3, 0.8, 0.3],
                    scale: [0.8, 1.2, 0.8]
                  }}
                  transition={{
                    duration: 4 + Math.random() * 4,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: "easeInOut"
                  }}
                >
                  {['🏆', '⭐', '🎮', '🔥', '💎', '🎯', '🏅', '👑', '💫'][i % 9]}
                </motion.div>
              ))}
            </div>

            {/* Main gaming icon */}
            <motion.div
              className="relative inline-block mb-8"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <motion.div
                className="w-28 h-28 rounded-3xl bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 flex items-center justify-center shadow-2xl"
                whileHover={{ 
                  scale: 1.1,
                  rotateY: 180,
                  boxShadow: "0 25px 50px rgba(251, 191, 36, 0.5)"
                }}
                animate={{
                  boxShadow: [
                    "0 10px 30px rgba(251, 191, 36, 0.3)",
                    "0 20px 60px rgba(249, 115, 22, 0.4)",
                    "0 10px 30px rgba(251, 191, 36, 0.3)"
                  ]
                }}
                transition={{ 
                  boxShadow: { duration: 3, repeat: Infinity },
                  hover: { duration: 0.6 }
                }}
              >
                <Gamepad2 className="h-14 w-14 text-white relative z-10" />
                
                {/* Orbiting elements */}
                {[Trophy, Star, Crown, Medal].map((Icon, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm"
                    style={{
                      left: '50%',
                      top: '50%',
                      transformOrigin: `0 ${50 + i * 8}px`
                    }}
                    animate={{ rotate: [0, 360] }}
                    transition={{
                      duration: 8 + i * 2,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  >
                    <Icon className="h-4 w-4 text-white" />
                  </motion.div>
                ))}
              </motion.div>
              
              {/* Glowing ring */}
              <motion.div
                className="absolute inset-0 rounded-3xl"
                style={{
                  background: 'conic-gradient(from 0deg, #FBBF24, #F59E0B, #EF4444, #F59E0B, #FBBF24)',
                  padding: '4px'
                }}
                animate={{ rotate: [0, 360] }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              >
                <div className="w-full h-full rounded-3xl bg-transparent" />
              </motion.div>
            </motion.div>
            
            {/* Animated title */}
            <motion.h1 
              className="text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-black mb-6"
              style={{
                background: 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 25%, #EF4444 50%, #DC2626 75%, #B91C1C 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                backgroundSize: '300% 300%'
              }}
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
              }}
              transition={{ duration: 8, repeat: Infinity }}
            >
              <motion.span
                animate={{ 
                  textShadow: [
                    '0 0 20px rgba(251, 191, 36, 0.5)',
                    '0 0 40px rgba(249, 115, 22, 0.8)',
                    '0 0 20px rgba(251, 191, 36, 0.5)'
                  ]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                Eco Gaming Hub
              </motion.span>
            </motion.h1>
            
            <motion.p 
              className="text-xl md:text-2xl lg:text-3xl text-gray-700 max-w-5xl mx-auto mb-12 px-4 leading-relaxed font-medium"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5 }}
            >
              Level up your eco-impact! Complete 
              <motion.span 
                className="font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
              >
                challenges
              </motion.span>, earn 
              <motion.span 
                className="font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
              >
                badges
              </motion.span>, and unlock 
              <motion.span 
                className="font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 2 }}
              >
                rewards
              </motion.span> while saving the planet!
            </motion.p>

            {/* Level & Stats Bar */}
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-4 md:p-6 shadow-lg border border-white/20 mb-8 max-w-6xl mx-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {/* Level Info */}
                <div className="text-center">
                  <motion.div 
                    className="relative w-20 h-20 mx-auto mb-2"
                    whileHover={{ scale: 1.1 }}
                  >
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="35" stroke="#E5E7EB" strokeWidth="6" fill="none" />
                      <motion.circle
                        cx="40"
                        cy="40"
                        r="35"
                        stroke="url(#levelGradient)"
                        strokeWidth="6"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 35}`}
                        initial={{ strokeDashoffset: 2 * Math.PI * 35 }}
                        animate={{ strokeDashoffset: 2 * Math.PI * 35 * (1 - progressPercentage / 100) }}
                        transition={{ duration: 2, ease: "easeOut" }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-gray-800">{level}</span>
                    </div>
                    <defs>
                      <linearGradient id="levelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#F59E0B" />
                      </linearGradient>
                    </defs>
                  </motion.div>
                  <p className="text-sm text-gray-600">Level {level}</p>
                  <p className="text-xs text-gray-500">{xp}/{nextLevelXp} XP</p>
                </div>

                {/* Points */}
                <div className="text-center">
                  <motion.div 
                    className="text-3xl font-bold text-yellow-500 mb-2"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {points.toLocaleString()}
                  </motion.div>
                  <p className="text-sm text-gray-600 flex items-center justify-center">
                    <Coins className="h-4 w-4 mr-1" />
                    Total Points
                  </p>
                </div>

                {/* Streak */}
                <div className="text-center">
                  <motion.div 
                    className="text-3xl font-bold text-orange-500 mb-2 flex items-center justify-center"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <Flame className="h-8 w-8 mr-1" />
                    {streak}
                  </motion.div>
                  <p className="text-sm text-gray-600">Day Streak</p>
                </div>

                {/* Rank */}
                <div className="text-center">
                  <motion.div 
                    className="text-3xl font-bold text-purple-500 mb-2 flex items-center justify-center"
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                  >
                    <Crown className="h-8 w-8" />
                  </motion.div>
                  <p className="text-sm text-gray-600">#23 Global</p>
                  <p className="text-xs text-gray-500">Top 5%</p>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-8 px-4">
              {[
                { id: 'overview', label: 'Overview', icon: Target },
                { id: 'challenges', label: 'Challenges', icon: Trophy },
                { id: 'badges', label: 'Badges', icon: Medal },
                { id: 'rewards', label: 'Rewards', icon: Gift }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-1 md:space-x-2 px-3 md:px-6 py-2 md:py-3 rounded-xl text-sm md:text-base font-medium transition-all ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg'
                        : 'bg-white/80 text-gray-700 hover:bg-white'
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Icon className="h-4 w-4 md:h-5 md:w-5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden">{tab.label.slice(0, 4)}</span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="space-y-8"
              >
                {/* Recent Achievements */}
                <motion.div 
                  className="bg-white/90 backdrop-blur-lg rounded-2xl p-4 md:p-8 shadow-lg border border-white/20"
                  variants={itemVariants}
                >
                  <h3 className="text-xl md:text-2xl font-bold text-gray-800 mb-4 md:mb-6 flex items-center">
                    <Sparkles className="h-5 w-5 md:h-6 md:w-6 mr-2 text-yellow-500" />
                    Recent Achievements
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                    {badges.filter(badge => badge.earned).slice(0, 3).map((badge, index) => (
                      <motion.div
                        key={badge.id}
                        className={`p-6 rounded-xl border-2 ${getRarityColor(badge.rarity)} text-center`}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        whileHover={{ scale: 1.05, y: -5 }}
                      >
                        <div className="text-4xl mb-3">{badge.icon}</div>
                        <h4 className="font-bold text-lg mb-2">{badge.name}</h4>
                        <p className="text-sm opacity-75 mb-3">{badge.description}</p>
                        <div className="flex items-center justify-center space-x-1">
                          <Coins className="h-4 w-4" />
                          <span className="font-medium">+{badge.points}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>

                {/* Daily Challenge Preview */}
                <motion.div 
                  className="bg-white/90 backdrop-blur-lg rounded-2xl p-4 md:p-8 shadow-lg border border-white/20"
                  variants={itemVariants}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 md:mb-6 space-y-2 sm:space-y-0">
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center">
                      <Clock className="h-5 w-5 md:h-6 md:w-6 mr-2 text-blue-500" />
                      Today's Challenges
                    </h3>
                    <motion.button
                      onClick={() => setActiveTab('challenges')}
                      className="flex items-center space-x-1 text-blue-500 hover:text-blue-600 font-medium"
                      whileHover={{ scale: 1.05 }}
                    >
                      <span>View All</span>
                      <ChevronRight className="h-4 w-4" />
                    </motion.button>
                  </div>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                    {challenges.filter(c => c.type === 'daily').slice(0, 2).map((challenge, index) => (
                      <motion.div
                        key={challenge.id}
                        className={`p-6 rounded-xl border-2 ${getDifficultyColor(challenge.difficulty)}`}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-bold text-lg">{challenge.title}</h4>
                          <div className="flex items-center space-x-1 text-yellow-600">
                            <Coins className="h-4 w-4" />
                            <span className="font-medium">{challenge.points}</span>
                          </div>
                        </div>
                        <p className="text-sm opacity-75 mb-4">{challenge.description}</p>
                        
                        {/* Progress Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Progress</span>
                            <span>{challenge.progress}/{challenge.maxProgress}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <motion.div
                              className="bg-gradient-to-r from-green-400 to-green-500 h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${(challenge.progress / challenge.maxProgress) * 100}%` }}
                              transition={{ duration: 1, delay: index * 0.2 + 0.5 }}
                            />
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-red-600 font-medium">{challenge.timeLeft} left</span>
                          {challenge.completed && (
                            <div className="flex items-center text-green-600">
                              <CheckCircle className="h-4 w-4 mr-1" />
                              <span className="text-sm font-medium">Completed!</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Challenges Tab */}
            {activeTab === 'challenges' && (
              <motion.div
                key="challenges"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                {/* Challenge Categories */}
                {['daily', 'weekly', 'special'].map((type) => (
                  <motion.div
                    key={type}
                    className="bg-white/90 backdrop-blur-lg rounded-2xl p-4 md:p-8 shadow-lg border border-white/20"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                  >
                    <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                      <div className={`w-4 h-4 rounded-full mr-3 ${getChallengeTypeColor(type)}`} />
                      {type.charAt(0).toUpperCase() + type.slice(1)} Challenges
                    </h3>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                      {challenges.filter(c => c.type === type).map((challenge, index) => (
                        <motion.div
                          key={challenge.id}
                          className={`p-4 md:p-6 rounded-xl border-2 ${getDifficultyColor(challenge.difficulty)} relative overflow-hidden`}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.6, delay: index * 0.1 }}
                          whileHover={{ scale: 1.02, y: -5 }}
                        >
                          {challenge.completed && (
                            <div className="absolute top-3 right-3">
                              <CheckCircle className="h-6 w-6 text-green-500" />
                            </div>
                          )}
                          
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-2 sm:space-y-0">
                            <h4 className="font-bold text-base md:text-lg">{challenge.title}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium self-start sm:self-auto ${challenge.difficulty === 'easy' ? 'bg-green-200 text-green-800' : challenge.difficulty === 'medium' ? 'bg-yellow-200 text-yellow-800' : 'bg-red-200 text-red-800'}`}>
                              {challenge.difficulty.toUpperCase()}
                            </span>
                          </div>
                          
                          <p className="text-sm opacity-75 mb-4">{challenge.description}</p>
                          
                          {/* Progress */}
                          <div className="mb-4">
                            <div className="flex justify-between text-sm mb-2">
                              <span>Progress</span>
                              <span>{challenge.progress}/{challenge.maxProgress}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <motion.div
                                className={`h-2 rounded-full ${
                                  challenge.completed 
                                    ? 'bg-green-500' 
                                    : challenge.progress > 0 
                                      ? 'bg-gradient-to-r from-blue-400 to-blue-500' 
                                      : 'bg-gray-300'
                                }`}
                                initial={{ width: 0 }}
                                animate={{ width: `${(challenge.progress / challenge.maxProgress) * 100}%` }}
                                transition={{ duration: 1, delay: index * 0.2 + 0.5 }}
                              />
                            </div>
                          </div>
                          
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                            <div className="flex items-center space-x-3 md:space-x-4">
                              <div className="flex items-center space-x-1 text-yellow-600">
                                <Coins className="h-4 w-4" />
                                <span className="font-medium text-sm md:text-base">{challenge.points}</span>
                              </div>
                              <span className="text-xs md:text-sm text-red-600 font-medium">{challenge.timeLeft}</span>
                            </div>
                            
                            {!challenge.completed && (
                              <motion.button
                                className="px-3 md:px-4 py-2 text-sm md:text-base bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all self-start sm:self-auto"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                              >
                                Start
                              </motion.button>
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Badges Tab */}
            {activeTab === 'badges' && (
              <motion.div
                key="badges"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="bg-white/90 backdrop-blur-lg rounded-2xl p-4 md:p-8 shadow-lg border border-white/20"
              >
                <h3 className="text-2xl font-bold text-gray-800 mb-8 flex items-center">
                  <Medal className="h-6 w-6 mr-2 text-yellow-500" />
                  Badge Collection ({badges.filter(b => b.earned).length}/{badges.length})
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  {badges.map((badge, index) => (
                    <motion.div
                      key={badge.id}
                      className={`p-4 md:p-6 rounded-2xl border-2 ${getRarityColor(badge.rarity)} text-center relative ${!badge.earned ? 'opacity-60' : ''}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: badge.earned ? 1 : 0.6, scale: 1 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      whileHover={{ scale: badge.earned ? 1.05 : 1, y: badge.earned ? -5 : 0 }}
                    >
                      {!badge.earned && (
                        <div className="absolute top-3 right-3">
                          <Lock className="h-5 w-5 text-gray-400" />
                        </div>
                      )}
                      
                      <div className="text-5xl mb-4">{badge.icon}</div>
                      <h4 className="font-bold text-xl mb-2">{badge.name}</h4>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 ${
                        badge.rarity === 'legendary' ? 'bg-yellow-200 text-yellow-800' :
                        badge.rarity === 'epic' ? 'bg-purple-200 text-purple-800' :
                        badge.rarity === 'rare' ? 'bg-blue-200 text-blue-800' :
                        'bg-green-200 text-green-800'
                      }`}>
                        {badge.rarity.charAt(0).toUpperCase() + badge.rarity.slice(1)}
                      </span>
                      <p className="text-sm opacity-75 mb-4">{badge.description}</p>
                      
                      {!badge.earned && badge.progress !== undefined && (
                        <div className="mb-4">
                          <div className="flex justify-between text-xs mb-1">
                            <span>Progress</span>
                            <span>{badge.progress}/{badge.maxProgress}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <motion.div
                              className="bg-gradient-to-r from-blue-400 to-blue-500 h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${((badge.progress || 0) / (badge.maxProgress || 1)) * 100}%` }}
                              transition={{ duration: 1, delay: index * 0.1 + 0.5 }}
                            />
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-center space-x-1">
                        <Coins className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium text-yellow-600">{badge.points} pts</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Rewards Tab */}
            {activeTab === 'rewards' && (
              <motion.div
                key="rewards"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="bg-white/90 backdrop-blur-lg rounded-2xl p-4 md:p-8 shadow-lg border border-white/20"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 md:mb-8 space-y-4 sm:space-y-0">
                  <h3 className="text-xl md:text-2xl font-bold text-gray-800 flex items-center">
                    <Gift className="h-5 w-5 md:h-6 md:w-6 mr-2 text-purple-500" />
                    Reward Shop
                  </h3>
                  <div className="flex items-center space-x-2 bg-yellow-100 px-3 md:px-4 py-2 rounded-full">
                    <Coins className="h-4 w-4 md:h-5 md:w-5 text-yellow-600" />
                    <span className="font-bold text-sm md:text-base text-yellow-600">{points.toLocaleString()} points</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                  {rewards.map((reward, index) => (
                    <motion.div
                      key={reward.id}
                      className={`p-4 md:p-6 rounded-2xl border-2 ${reward.available ? 'border-purple-300 bg-purple-50' : 'border-gray-300 bg-gray-50 opacity-60'}`}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: reward.available ? 1 : 0.6, y: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      whileHover={{ scale: reward.available ? 1.02 : 1 }}
                    >
                      <div className="text-center mb-4">
                        <div className="text-3xl md:text-4xl mb-3">{reward.icon}</div>
                        <h4 className="font-bold text-lg md:text-xl text-gray-800 mb-2">{reward.name}</h4>
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 ${
                          reward.type === 'discount' ? 'bg-green-200 text-green-800' :
                          reward.type === 'badge' ? 'bg-purple-200 text-purple-800' :
                          reward.type === 'item' ? 'bg-blue-200 text-blue-800' :
                          'bg-yellow-200 text-yellow-800'
                        }`}>
                          {reward.type.charAt(0).toUpperCase() + reward.type.slice(1)}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 text-center mb-4 md:mb-6">{reward.description}</p>
                      
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
                        <div className="flex items-center space-x-1 text-yellow-600 justify-center sm:justify-start">
                          <Coins className="h-4 w-4 md:h-5 md:w-5" />
                          <span className="font-bold text-base md:text-lg">{reward.cost.toLocaleString()}</span>
                        </div>
                        
                        <motion.button
                          className={`px-4 md:px-6 py-2 rounded-lg text-sm md:text-base font-medium transition-all ${
                            reward.available && points >= reward.cost
                              ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700'
                              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          }`}
                          disabled={!reward.available || points < reward.cost}
                          whileHover={reward.available && points >= reward.cost ? { scale: 1.05 } : {}}
                          whileTap={reward.available && points >= reward.cost ? { scale: 0.95 } : {}}
                        >
                          {!reward.available ? 'Unavailable' :
                           points < reward.cost ? (
                             <>
                               <span className="sm:hidden">Not enough</span>
                               <span className="hidden sm:inline">Not enough points</span>
                             </>
                           ) : (
                             <>
                               <span className="sm:hidden">Get</span>
                               <span className="hidden sm:inline">Redeem</span>
                             </>
                           )}
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </>
  );
};

export default GamificationPage;
