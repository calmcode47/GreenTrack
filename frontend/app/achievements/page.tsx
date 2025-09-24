'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AchievementsBackground from '@/components/AchievementsBackground';
import EnvironmentalBenchmarks from '@/components/EnvironmentalBenchmarks';
import { useAchievements, useAnimatedStats } from '../../hooks/useAchievements';
import {
  RefreshCw,
  AlertCircle,
  Trophy,
  Star,
  Award,
  Target,
  Zap,
  Leaf,
  Car,
  Home,
  Recycle,
  TreePine,
  Calendar,
  Clock,
  TrendingUp,
  Medal,
  Crown,
  Gift,
  CheckCircle,
  Lock,
  Timer,
  Flame,
  BarChart3,
  Users,
  Heart,
  Globe,
  Lightbulb,
  Sparkles,
  ArrowRight,
  Play,
  Pause
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const AchievementsPage = () => {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = React.useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedCategory, setSelectedCategory] = React.useState<'all' | 'energy' | 'transport' | 'waste' | 'community'>('all');
  
  // Use real-time achievements data
  const {
    achievementsData,
    environmentalData,
    isLoading,
    isRefreshing,
    error,
    refreshData,
    clearError,
    filteredAchievements
  } = useAchievements();
  
  // Use animated stats hook with real data
  const animatedStats = useAnimatedStats(achievementsData?.userStats || null);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
        <AchievementsBackground />
        <div className="relative z-10 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full text-white text-2xl mb-4 animate-spin">
            <RefreshCw className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Loading Your Achievements</h2>
          <p className="text-white/80">Fetching real-time data...</p>
        </div>
      </div>
    );
  }

  // Show error state with retry option
  if (error && !achievementsData) {
    return (
      <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
        <AchievementsBackground />
        <div className="relative z-10 text-center max-w-md">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500 rounded-full text-white text-2xl mb-4">
            <AlertCircle className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Unable to Load Achievements</h2>
          <p className="text-white/80 mb-6">{error}</p>
          <button
            onClick={() => {
              clearError();
              refreshData();
            }}
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-semibold hover:scale-105 transition-transform duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Fallback to empty data if no achievements data available
  const safeAchievementsData = achievementsData || {
    userStats: {
      totalAchievements: 0,
      unlockedToday: 0,
      streakDays: 0,
      totalPoints: 0,
      level: 'Beginner',
      nextLevel: 'Novice',
      progressToNext: 0
    },
    daily: { completed: [], pending: [] },
    weekly: { completed: [], pending: [] },
    monthly: { completed: [], pending: [] }
  };


  const periods = [
    { id: 'daily', label: 'Daily', icon: Calendar },
    { id: 'weekly', label: 'Weekly', icon: BarChart3 },
    { id: 'monthly', label: 'Monthly', icon: TrendingUp }
  ];

  const categories = [
    { id: 'all', label: 'All Categories', icon: Globe, color: 'from-blue-400 to-purple-500' },
    { id: 'energy', label: 'Energy', icon: Zap, color: 'from-yellow-400 to-orange-500' },
    { id: 'transport', label: 'Transport', icon: Car, color: 'from-blue-400 to-cyan-500' },
    { id: 'waste', label: 'Waste', icon: Recycle, color: 'from-purple-400 to-pink-500' },
    { id: 'community', label: 'Community', icon: Users, color: 'from-red-400 to-orange-500' }
  ];

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'from-yellow-400 to-orange-500';
      case 'epic': return 'from-purple-400 to-pink-500';
      case 'rare': return 'from-blue-400 to-cyan-500';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return Crown;
      case 'epic': return Medal;
      case 'rare': return Star;
      default: return Trophy;
    }
  };

  const getCurrentPeriodData = () => {
    return filteredAchievements(selectedPeriod, selectedCategory);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Dynamic Animated Background */}
      <AchievementsBackground />
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Modern Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500 rounded-2xl text-white text-4xl mb-6 shadow-2xl">
            <Trophy className="h-10 w-10" />
          </div>
          
          <motion.div className="flex items-center justify-center gap-4 mb-4">
            <motion.h1 
              className="text-5xl lg:text-7xl font-bold leading-tight"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <span className="bg-gradient-to-r from-emerald-600 via-green-500 to-teal-400 bg-clip-text text-transparent">
                Your Achievements
              </span>
            </motion.h1>
            
            {/* Refresh button */}
            <motion.button
              onClick={refreshData}
              disabled={isRefreshing}
              className={`p-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white hover:bg-white/30 transition-all duration-200 ${
                isRefreshing ? 'animate-spin' : 'hover:scale-110'
              }`}
              whileHover={{ scale: isRefreshing ? 1 : 1.1 }}
              whileTap={{ scale: 0.95 }}
              title="Refresh achievements data"
            >
              <RefreshCw className="h-6 w-6" />
            </motion.button>
          </motion.div>
          
          <motion.p 
            className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed drop-shadow-lg"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Celebrate your sustainability milestones and unlock exclusive rewards for your eco-friendly actions
          </motion.p>
        </motion.div>

        {/* Enhanced Stats Overview */}
        <motion.div
          className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {[
            { 
              label: 'Total Achievements', 
              value: animatedStats.totalAchievements, 
              suffix: '', 
              icon: Trophy, 
              color: 'from-yellow-400 to-orange-500',
              bgColor: 'bg-gradient-to-br from-yellow-50 to-orange-50',
              borderColor: 'border-yellow-200'
            },
            { 
              label: 'Unlocked Today', 
              value: animatedStats.unlockedToday, 
              suffix: '', 
              icon: Star, 
              color: 'from-blue-400 to-purple-500',
              bgColor: 'bg-gradient-to-br from-blue-50 to-purple-50',
              borderColor: 'border-blue-200'
            },
            { 
              label: 'Current Streak', 
              value: animatedStats.streakDays, 
              suffix: ' days', 
              icon: Flame, 
              color: 'from-red-400 to-orange-500',
              bgColor: 'bg-gradient-to-br from-red-50 to-orange-50',
              borderColor: 'border-red-200'
            },
            { 
              label: 'Total Points', 
              value: animatedStats.totalPoints, 
              suffix: '', 
              icon: Award, 
              color: 'from-purple-400 to-pink-500',
              bgColor: 'bg-gradient-to-br from-purple-50 to-pink-50',
              borderColor: 'border-purple-200'
            },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                className={`${stat.bgColor} ${stat.borderColor} border-2 rounded-3xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 group`}
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -5 }}
              >
                <motion.div 
                  className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-r ${stat.color} text-white mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon className="h-8 w-8" />
                </motion.div>
                
                <motion.div 
                  className="text-4xl font-bold text-gray-800 mb-2"
                  key={stat.value}
                  initial={{ scale: 1.2, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, delay: index * 0.1 }}
                >
                  {stat.value.toLocaleString()}{stat.suffix}
                </motion.div>
                
                <div className="text-slate-700 font-semibold text-lg">{stat.label}</div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Enhanced Level Progress */}
        <motion.div 
          className="bg-white/95 backdrop-blur-md border-2 border-purple-200 rounded-3xl p-8 mb-12 shadow-2xl"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Crown className="h-8 w-8 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800">
                  {safeAchievementsData.userStats.level}
                </h3>
                <p className="text-slate-600 text-lg">
                  Progress to {safeAchievementsData.userStats.nextLevel}
                </p>
              </div>
            </div>
            <div className="text-right">
              <motion.div 
                className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent"
              >
                {safeAchievementsData.userStats.progressToNext}%
              </motion.div>
              <div className="text-slate-500 font-medium">Complete</div>
            </div>
          </div>
          
          <div className="relative w-full bg-gray-200 rounded-full h-4 mb-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 h-4 rounded-full relative overflow-hidden"
                style={{ width: `${safeAchievementsData.userStats.progressToNext}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent" />
              </div>
          </div>
          
          <div className="flex justify-between text-sm text-slate-500">
            <span>Current Level</span>
            <span>Next Level</span>
          </div>
        </motion.div>

        {/* Environmental Benchmarks */}
        <motion.div
          className="mb-12"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <EnvironmentalBenchmarks 
            environmentalData={environmentalData}
            userAverage={safeAchievementsData.userStats.totalPoints > 100 ? 180 : 220} // Mock user average based on points
          />
        </motion.div>

        {/* Modern Filter Controls */}
        <div className="flex flex-col lg:flex-row gap-6 mb-12">
          {/* Period Selection */}
          <motion.div 
            className="flex bg-white/95 backdrop-blur-md border-2 border-blue-200 rounded-2xl p-2 shadow-xl"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            {periods.map((period) => {
              const Icon = period.icon;
              return (
                <motion.button
                  key={period.id}
                  onClick={() => setSelectedPeriod(period.id as any)}
                  className={`flex items-center space-x-3 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    selectedPeriod === period.id
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                      : 'text-slate-700 hover:bg-blue-50'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className="h-5 w-5" />
                  <span>{period.label}</span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Category Selection */}
          <motion.div 
            className="flex flex-wrap gap-3"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
          >
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <motion.button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id as any)}
                  className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-semibold transition-all duration-300 border-2 ${
                    selectedCategory === category.id
                      ? `bg-gradient-to-r ${category.color} text-white shadow-lg border-transparent`
                      : 'bg-white/95 text-slate-700 hover:bg-white border-slate-200 hover:border-slate-300'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:block">{category.label}</span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        {/* Enhanced Achievements Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedPeriod + selectedCategory}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.4 }}
          >
            {/* Completed Achievements */}
            {getCurrentPeriodData().completed.length > 0 && (
              <div className="mb-12">
                <motion.h2 
                  className="text-3xl font-bold text-white mb-8 flex items-center drop-shadow-lg"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.6 }}
                >
                  <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                  <CheckCircle className="h-6 w-6 text-white" />
                </div>
                Completed Achievements
              </motion.h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {getCurrentPeriodData().completed.map((achievement, index) => {
                  const RarityIcon = getRarityIcon(achievement.rarity);
                  return (
                    <motion.div
                      key={achievement.id}
                      className="bg-white/95 backdrop-blur-md border-2 border-green-200 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-300 group relative overflow-hidden"
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ delay: index * 0.1, duration: 0.5 }}
                      whileHover={{ scale: 1.05, y: -5 }}
                    >
                        {/* Success Glow Effect */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-emerald-500 rounded-3xl opacity-0 group-hover:opacity-30 blur-xl transition-all duration-700" />
                        
                        <div className="relative z-10">
                          <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center">
                              <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-br from-green-100 to-emerald-200 rounded-2xl text-3xl shadow-inner">
                                {achievement.icon}
                              </div>
                              
                              <div className="ml-4">
                                <h3 className="text-xl font-bold text-gray-800">{achievement.title}</h3>
                                <div className="flex items-center mt-1">
                                  {achievement.rarity && (
                                    <div className="flex items-center mr-3">
                                      <RarityIcon className="h-4 w-4 mr-1 text-amber-500" />
                                      <span className="text-xs font-medium text-amber-700">
                                        {achievement.rarity?.charAt(0).toUpperCase() + achievement.rarity?.slice(1)}
                                      </span>
                                    </div>
                                  )}
                                  
                                  <div className="text-xs text-gray-500">
                                    {new Date(achievement.completedAt).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="bg-green-100 rounded-full p-2">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-full">
                              <Sparkles className="h-4 w-4 text-green-600" />
                              <span className="text-green-700 font-bold">+{achievement.points} points</span>
                            </div>
                            <div className="text-sm text-gray-500 font-medium">
                              {new Date(achievement.completedAt).toLocaleDateString()}
                            </div>
                          </div>
                          
                          {achievement.co2Saved && (
                            <div className="flex items-center space-x-2 text-emerald-600 bg-emerald-50 px-3 py-2 rounded-full text-sm font-medium mb-2">
                              <Leaf className="h-4 w-4" />
                              <span>{achievement.co2Saved} kg CO₂ saved</span>
                            </div>
                          )}
                          
                          {achievement.streak && (
                            <div className="flex items-center space-x-2 text-orange-600 bg-orange-50 px-3 py-2 rounded-full text-sm font-medium">
                              <Flame className="h-4 w-4" />
                              <span>{achievement.streak} day streak</span>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pending Achievements */}
            {getCurrentPeriodData().pending.length > 0 && (
              <div>
                <motion.h2 
                  className="text-3xl font-bold text-white mb-8 flex items-center drop-shadow-lg"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                >
                  <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-red-500 rounded-xl flex items-center justify-center mr-4 shadow-lg">
                    <Timer className="h-6 w-6 text-white" />
                  </div>
                  In Progress
                </motion.h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                  {getCurrentPeriodData().pending.map((achievement, index) => {
                    const RarityIcon = getRarityIcon(achievement.rarity);
                    const progressPercentage = achievement.progress 
                      ? (achievement.progress.current / achievement.progress.target) * 100 
                      : 0;
                    
                    return (
                      <motion.div
                        key={achievement.id}
                        className="bg-white/95 backdrop-blur-md border-2 border-orange-200 rounded-3xl p-8 shadow-2xl hover:shadow-3xl transition-all duration-300 group relative overflow-hidden"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                        whileHover={{ scale: 1.05, y: -5 }}
                      >
                        {/* Progress Glow Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-orange-400/10 to-yellow-400/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        
                        <div className="relative z-10">
                          <div className="flex items-center justify-between mb-6">
                            <motion.div 
                              className="text-5xl opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                            >
                              {achievement.icon}
                            </motion.div>
                            
                            {achievement.rarity && (
                              <motion.div 
                                className={`p-3 rounded-2xl bg-gradient-to-r ${getRarityColor(achievement.rarity)} opacity-80 shadow-lg`}
                                whileHover={{ rotate: 360, opacity: 1 }}
                                transition={{ duration: 0.6 }}
                              >
                                <RarityIcon className="h-5 w-5 text-white" />
                              </motion.div>
                            )}
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-orange-600 transition-colors duration-300">
                            {achievement.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-6 leading-relaxed">
                            {achievement.description}
                          </p>
                          
                          {achievement.progress && (
                            <div className="mb-6">
                              <div className="flex justify-between items-center mb-3">
                                <span className="text-gray-600 font-medium">Progress</span>
                                <span className="font-bold text-gray-800">
                                  {achievement.progress.current}/{achievement.progress.target}
                                </span>
                              </div>
                              
                              <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                <motion.div
                                  className="bg-gradient-to-r from-orange-400 via-yellow-500 to-red-500 h-3 rounded-full relative overflow-hidden"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${progressPercentage}%` }}
                                  transition={{ duration: 1.5, delay: index * 0.1, ease: "easeOut" }}
                                >
                                  <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent" />
                                </motion.div>
                              </div>
                              
                              <div className="text-center mt-2">
                                <span className="text-sm font-bold text-orange-600">
                                  {Math.round(progressPercentage)}% Complete
                                </span>
                              </div>
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 bg-blue-100 px-4 py-2 rounded-full">
                              <Target className="h-4 w-4 text-blue-600" />
                              <span className="text-blue-700 font-bold">+{achievement.points} points</span>
                            </div>
                            
                            {achievement.deadline && (
                              <div className="text-sm text-gray-500 font-medium">
                                Due: {new Date(achievement.deadline).toLocaleTimeString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AchievementsPage;