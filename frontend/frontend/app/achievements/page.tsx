'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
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
  Pause,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const AchievementsPage = () => {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = React.useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedCategory, setSelectedCategory] = React.useState<'all' | 'energy' | 'transport' | 'waste' | 'community'>('all');
  const [animatedStats, setAnimatedStats] = React.useState({
    totalAchievements: 0,
    unlockedToday: 0,
    streakDays: 0,
    totalPoints: 0
  });

  // Mock achievements data
  const achievementsData = {
    userStats: {
      totalAchievements: 47,
      unlockedToday: 3,
      streakDays: 12,
      totalPoints: 2847,
      level: 'Eco Champion',
      nextLevel: 'Green Guardian',
      progressToNext: 73
    },
    daily: {
      completed: [
        {
          id: 1,
          title: 'Morning Eco Warrior',
          description: 'Complete daily footprint tracking before 10 AM',
          icon: '🌅',
          category: 'energy',
          points: 10,
          completedAt: '2024-12-15T08:30:00Z',
          streak: 5
        },
        {
          id: 2,
          title: 'Car-Free Commute',
          description: 'Use sustainable transportation for your commute',
          icon: '🚲',
          category: 'transport',
          points: 25,
          completedAt: '2024-12-15T09:15:00Z',
          co2Saved: 4.2
        },
        {
          id: 3,
          title: 'Zero Waste Lunch',
          description: 'Have a completely zero-waste lunch',
          icon: '🥗',
          category: 'waste',
          points: 15,
          completedAt: '2024-12-15T12:45:00Z',
          wasteSaved: 0.3
        }
      ],
      pending: [
        {
          id: 4,
          title: 'Evening Energy Saver',
          description: 'Turn off all non-essential electronics after 6 PM',
          icon: '🔌',
          category: 'energy',
          points: 20,
          deadline: '2024-12-15T18:00:00Z',
          progress: 0
        },
        {
          id: 5,
          title: 'Community Helper',
          description: 'Help someone in the community with an eco-tip',
          icon: '🤝',
          category: 'community',
          points: 30,
          progress: 0
        }
      ]
    },
    weekly: {
      completed: [
        {
          id: 6,
          title: 'Weekly Eco Warrior',
          description: 'Complete all daily challenges for 7 days',
          icon: '🏆',
          category: 'all',
          points: 100,
          completedAt: '2024-12-14T23:59:00Z',
          streak: 2
        },
        {
          id: 7,
          title: 'Transport Master',
          description: 'Use only sustainable transport for a full week',
          icon: '🚌',
          category: 'transport',
          points: 150,
          completedAt: '2024-12-13T20:30:00Z',
          co2Saved: 28.5
        }
      ],
      pending: [
        {
          id: 8,
          title: 'Energy Efficiency Expert',
          description: 'Reduce energy consumption by 30% compared to last week',
          icon: '⚡',
          category: 'energy',
          points: 200,
          progress: 67,
          target: 100
        },
        {
          id: 9,
          title: 'Waste Reduction Champion',
          description: 'Achieve 90% waste reduction for the week',
          icon: '♻️',
          category: 'waste',
          points: 175,
          progress: 45,
          target: 100
        }
      ]
    },
    monthly: {
      completed: [
        {
          id: 10,
          title: 'Monthly Eco Legend',
          description: 'Complete all weekly challenges for a month',
          icon: '👑',
          category: 'all',
          points: 500,
          completedAt: '2024-11-30T23:59:00Z',
          rarity: 'legendary'
        },
        {
          id: 11,
          title: 'Carbon Offset Hero',
          description: 'Offset 100kg of CO₂ in a single month',
          icon: '🌍',
          category: 'transport',
          points: 400,
          completedAt: '2024-11-28T15:20:00Z',
          co2Saved: 127.8,
          rarity: 'epic'
        }
      ],
      pending: [
        {
          id: 12,
          title: 'Community Leader',
          description: 'Help 50 community members with eco-tips',
          icon: '🌟',
          category: 'community',
          points: 750,
          progress: 23,
          target: 50,
          rarity: 'legendary'
        },
        {
          id: 13,
          title: 'Renewable Energy Advocate',
          description: 'Use 100% renewable energy sources for a month',
          icon: '🔋',
          category: 'energy',
          points: 600,
          progress: 78,
          target: 100,
          rarity: 'epic'
        }
      ]
    }
  };

  // Animate stats on mount
  React.useEffect(() => {
    const animateStats = () => {
      const duration = 2000;
      const steps = 60;
      const interval = duration / steps;
      let step = 0;
      
      const timer = setInterval(() => {
        step++;
        const progress = step / steps;
        
        setAnimatedStats({
          totalAchievements: Math.floor(achievementsData.userStats.totalAchievements * progress),
          unlockedToday: Math.floor(achievementsData.userStats.unlockedToday * progress),
          streakDays: Math.floor(achievementsData.userStats.streakDays * progress),
          totalPoints: Math.floor(achievementsData.userStats.totalPoints * progress)
        });

        if (step >= steps) {
          clearInterval(timer);
        }
      }, interval);
    };

    setTimeout(animateStats, 500);
  }, []);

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
    const data = achievementsData[selectedPeriod as keyof typeof achievementsData];
    if (data && typeof data === 'object' && 'completed' in data && 'pending' in data) {
      return data as { completed: any[]; pending: any[]; };
    }
    return { completed: [], pending: [] };
  };

  const filteredAchievements = (achievements: any[]) => {
    if (selectedCategory === 'all') return achievements;
    return achievements.filter(achievement => achievement.category === selectedCategory);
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
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-purple-50 relative overflow-hidden">
      {/* Professional Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Achievement Icons */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={`float-${i}`}
            className="absolute text-3xl opacity-10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -40, 0],
              x: [0, Math.sin(i) * 20, 0],
              rotate: [0, 360],
              scale: [0.8, 1.2, 0.8],
              opacity: [0.05, 0.15, 0.05]
            }}
            transition={{
              duration: 12 + Math.random() * 8,
              repeat: Infinity,
              delay: i * 0.5,
              ease: "easeInOut"
            }}
          >
            {['🏆', '⭐', '🎖️', '👑', '🥇', '💎', '🔥', '⚡'][Math.floor(Math.random() * 8)]}
          </motion.div>
        ))}
        
        {/* Gradient Orbs */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`orb-${i}`}
            className="absolute rounded-full blur-3xl opacity-20"
            style={{
              width: `${100 + Math.random() * 100}px`,
              height: `${100 + Math.random() * 100}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: [
                'radial-gradient(circle, rgba(59, 130, 246, 0.3), transparent)',
                'radial-gradient(circle, rgba(147, 51, 234, 0.3), transparent)',
                'radial-gradient(circle, rgba(239, 68, 68, 0.3), transparent)',
                'radial-gradient(circle, rgba(245, 158, 11, 0.3), transparent)',
                'radial-gradient(circle, rgba(249, 115, 22, 0.3), transparent)',
                'radial-gradient(circle, rgba(168, 85, 247, 0.3), transparent)'
              ][i % 6]
            }}
            animate={{
              x: [0, 80, -40, 0],
              y: [0, -60, 40, 0],
              scale: [1, 1.3, 0.9, 1],
            }}
            transition={{
              duration: 20 + i * 3,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 2
            }}
          />
        ))}

        {/* Professional Network Lines */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`line-${i}`}
            className="absolute h-px bg-gradient-to-r from-transparent via-blue-300/30 to-transparent"
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + Math.random() * 60}%`,
              width: `${150 + Math.random() * 200}px`,
              transform: `rotate(${Math.random() * 90}deg)`,
            }}
            animate={{
              opacity: [0.1, 0.3, 0.1],
              scaleX: [0.5, 1.2, 0.5],
            }}
            transition={{
              duration: 6 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Modern Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 rounded-2xl text-white text-4xl mb-6 shadow-2xl"
            animate={{ 
              rotate: [0, 5, -5, 0],
              boxShadow: [
                "0 10px 30px rgba(245, 158, 11, 0.3)",
                "0 15px 40px rgba(249, 115, 22, 0.4)",
                "0 10px 30px rgba(245, 158, 11, 0.3)"
              ]
            }}
            transition={{ 
              rotate: { duration: 4, repeat: Infinity, ease: "easeInOut" },
              boxShadow: { duration: 3, repeat: Infinity }
            }}
          >
            <Trophy className="h-10 w-10" />
          </motion.div>
          
          <motion.h1 
            className="text-5xl lg:text-7xl font-bold mb-6 leading-tight"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-red-500 bg-clip-text text-transparent">
              Your Achievements
            </span>
          </motion.h1>
          
          <motion.p 
            className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed"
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
                  animate={{ 
                    boxShadow: [
                      "0 4px 15px rgba(0, 0, 0, 0.1)",
                      "0 8px 25px rgba(0, 0, 0, 0.15)",
                      "0 4px 15px rgba(0, 0, 0, 0.1)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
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
                
                <div className="text-gray-600 font-semibold text-lg">{stat.label}</div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Enhanced Level Progress */}
        <motion.div 
          className="bg-white/80 backdrop-blur-sm border-2 border-purple-200 rounded-3xl p-8 mb-12 shadow-xl"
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
                <h3 className="text-2xl font-bold text-gray-800">
                  {achievementsData.userStats.level}
                </h3>
                <p className="text-gray-600 text-lg">
                  Progress to {achievementsData.userStats.nextLevel}
                </p>
              </div>
            </div>
            <div className="text-right">
              <motion.div 
                className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {achievementsData.userStats.progressToNext}%
              </motion.div>
              <div className="text-gray-500 font-medium">Complete</div>
            </div>
          </div>
          
          <div className="relative w-full bg-gray-200 rounded-full h-4 mb-4 overflow-hidden">
            <motion.div
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 h-4 rounded-full relative overflow-hidden"
              initial={{ width: 0 }}
              animate={{ width: `${achievementsData.userStats.progressToNext}%` }}
              transition={{ duration: 2, delay: 0.5, ease: "easeOut" }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>
          </div>
          
          <div className="flex justify-between text-sm text-gray-500">
            <span>Current Level</span>
            <span>Next Level</span>
          </div>
        </motion.div>

        {/* Modern Filter Controls */}
        <div className="flex flex-col lg:flex-row gap-6 mb-12">
          {/* Period Selection */}
          <motion.div 
            className="flex bg-white/90 backdrop-blur-sm border-2 border-blue-200 rounded-2xl p-2 shadow-lg"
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
                      : 'text-gray-600 hover:bg-blue-50'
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
                      : 'bg-white/80 text-gray-600 hover:bg-white border-gray-200 hover:border-gray-300'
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
            {filteredAchievements(getCurrentPeriodData().completed).length > 0 && (
              <div className="mb-12">
                <motion.h2 
                  className="text-3xl font-bold text-gray-800 mb-8 flex items-center"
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
                  {filteredAchievements(getCurrentPeriodData().completed).map((achievement, index) => {
                    const RarityIcon = getRarityIcon(achievement.rarity);
                    return (
                      <motion.div
                        key={achievement.id}
                        className="bg-white/90 backdrop-blur-sm border-2 border-green-200 rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 group relative overflow-hidden"
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.5 }}
                        whileHover={{ scale: 1.05, y: -5 }}
                      >
                        {/* Success Glow Effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-emerald-400/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        
                        <div className="relative z-10">
                          <div className="flex items-center justify-between mb-6">
                            <motion.div 
                              className="text-5xl"
                              animate={{ 
                                rotate: [0, 10, -10, 0],
                                scale: [1, 1.1, 1]
                              }}
                              transition={{ duration: 3, repeat: Infinity }}
                            >
                              {achievement.icon}
                            </motion.div>
                            
                            {achievement.rarity && (
                              <motion.div 
                                className={`p-3 rounded-2xl bg-gradient-to-r ${getRarityColor(achievement.rarity)} shadow-lg`}
                                whileHover={{ rotate: 360 }}
                                transition={{ duration: 0.6 }}
                              >
                                <RarityIcon className="h-5 w-5 text-white" />
                              </motion.div>
                            )}
                          </div>
                          
                          <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-green-600 transition-colors duration-300">
                            {achievement.title}
                          </h3>
                          
                          <p className="text-gray-600 mb-6 leading-relaxed">
                            {achievement.description}
                          </p>
                          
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
            {filteredAchievements(getCurrentPeriodData().pending).length > 0 && (
              <div>
                <motion.h2 
                  className="text-3xl font-bold text-gray-800 mb-8 flex items-center"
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
                  {filteredAchievements(getCurrentPeriodData().pending).map((achievement, index) => {
                    const RarityIcon = getRarityIcon(achievement.rarity);
                    const progressPercentage = achievement.progress && achievement.target 
                      ? (achievement.progress / achievement.target) * 100 
                      : 0;
                    
                    return (
                      <motion.div
                        key={achievement.id}
                        className="bg-white/90 backdrop-blur-sm border-2 border-orange-200 rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 group relative overflow-hidden"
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
                              animate={{ 
                                scale: [1, 1.05, 1]
                              }}
                              transition={{ duration: 2, repeat: Infinity }}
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
                          
                          {achievement.progress !== undefined && achievement.target && (
                            <div className="mb-6">
                              <div className="flex justify-between items-center mb-3">
                                <span className="text-gray-600 font-medium">Progress</span>
                                <span className="font-bold text-gray-800">
                                  {achievement.progress}/{achievement.target}
                                </span>
                              </div>
                              
                              <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                <motion.div
                                  className="bg-gradient-to-r from-orange-400 via-yellow-500 to-red-500 h-3 rounded-full relative overflow-hidden"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${progressPercentage}%` }}
                                  transition={{ duration: 1.5, delay: index * 0.1, ease: "easeOut" }}
                                >
                                  <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent"
                                    animate={{ x: ['-100%', '100%'] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                  />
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