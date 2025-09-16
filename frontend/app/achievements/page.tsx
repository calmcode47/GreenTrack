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
  Lightbulb
} from 'lucide-react';
import PageBackground from '../../components/PageBackground';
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
    { id: 'all', label: 'All Categories', icon: Globe, color: 'from-blue-500 to-purple-600' },
    { id: 'energy', label: 'Energy', icon: Zap, color: 'from-yellow-500 to-orange-600' },
    { id: 'transport', label: 'Transport', icon: Car, color: 'from-green-500 to-blue-600' },
    { id: 'waste', label: 'Waste', icon: Recycle, color: 'from-emerald-500 to-green-600' },
    { id: 'community', label: 'Community', icon: Users, color: 'from-pink-500 to-purple-600' }
  ];

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'from-yellow-400 to-yellow-600';
      case 'epic': return 'from-purple-400 to-purple-600';
      case 'rare': return 'from-blue-400 to-blue-600';
      default: return 'from-gray-400 to-gray-600';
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
    // Only return data if it has the expected structure (excluding userStats)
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
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-100 dark:from-gray-900 dark:via-amber-900/20 dark:to-gray-800">
      {/* Enhanced Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Trophy particles */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 360],
              scale: [0.5, 1, 0.5],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{
              duration: 8 + Math.random() * 4,
              repeat: Infinity,
              delay: i * 0.5,
              ease: "easeInOut"
            }}
          >
            {['🏆', '🥇', '⭐', '🎖️', '👑'][Math.floor(Math.random() * 5)]}
          </motion.div>
        ))}
        
        {/* Glowing orbs */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`orb-${i}`}
            className="absolute rounded-full blur-2xl"
            style={{
              width: `${60 + Math.random() * 40}px`,
              height: `${60 + Math.random() * 40}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: [
                'radial-gradient(circle, rgba(245, 158, 11, 0.15), transparent)',
                'radial-gradient(circle, rgba(249, 115, 22, 0.15), transparent)',
                'radial-gradient(circle, rgba(234, 179, 8, 0.15), transparent)',
                'radial-gradient(circle, rgba(251, 191, 36, 0.15), transparent)',
              ][i % 4]
            }}
            animate={{
              x: [0, 100, -50, 0],
              y: [0, -80, 60, 0],
              scale: [1, 1.2, 0.8, 1],
              opacity: [0.3, 0.6, 0.2, 0.3]
            }}
            transition={{
              duration: 15 + i * 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 1.5
            }}
          />
        ))}
      </div>
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full text-white text-4xl mb-4"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            🏆
          </motion.div>
          <h1 className="text-4xl lg:text-6xl font-bold bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
            Your Achievements
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Track your eco-friendly accomplishments and unlock rewards for your sustainable actions
          </p>
        </motion.div>

        {/* User Stats Overview */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8"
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
              color: 'from-yellow-500 to-orange-600' 
            },
            { 
              label: 'Unlocked Today', 
              value: animatedStats.unlockedToday, 
              suffix: '', 
              icon: Star, 
              color: 'from-blue-500 to-purple-600' 
            },
            { 
              label: 'Current Streak', 
              value: animatedStats.streakDays, 
              suffix: ' days', 
              icon: Flame, 
              color: 'from-red-500 to-pink-600' 
            },
            { 
              label: 'Total Points', 
              value: animatedStats.totalPoints, 
              suffix: '', 
              icon: Award, 
              color: 'from-green-500 to-emerald-600' 
            },
          ].map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                className="stats-card rounded-2xl p-6 text-center"
                variants={itemVariants}
              >
                <div className={`inline-block p-3 rounded-xl bg-gradient-to-r ${stat.color} text-white mb-4`}>
                  <Icon className="h-6 w-6" />
                </div>
                <motion.div 
                  className="text-3xl font-bold text-gray-800 mb-2 stats-number"
                  key={stat.value}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  {stat.value.toLocaleString()}{stat.suffix}
                </motion.div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Level Progress */}
        <motion.div 
          className="form-card rounded-2xl p-6 mb-8"
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-800">
                {achievementsData.userStats.level}
              </h3>
              <p className="text-gray-600">
                Progress to {achievementsData.userStats.nextLevel}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-purple-600">
                {achievementsData.userStats.progressToNext}%
              </div>
              <div className="text-sm text-gray-500">Complete</div>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
            <motion.div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${achievementsData.userStats.progressToNext}%` }}
              transition={{ duration: 1.5, delay: 0.5 }}
            />
          </div>
        </motion.div>

        {/* Period & Category Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          {/* Period Selection */}
          <motion.div 
            className="flex bg-white/90 backdrop-blur-sm rounded-2xl p-2 shadow-lg"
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
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                    selectedPeriod === period.id
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{period.label}</span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* Category Selection */}
          <motion.div 
            className="flex flex-wrap gap-2"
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
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                    selectedCategory === category.id
                      ? `bg-gradient-to-r ${category.color} text-white shadow-lg`
                      : 'bg-white/80 text-gray-600 hover:bg-white/90'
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

        {/* Achievements Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedPeriod + selectedCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {/* Completed Achievements */}
            {filteredAchievements(getCurrentPeriodData().completed).length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                  <CheckCircle className="h-6 w-6 text-green-500 mr-2" />
                  Completed Achievements
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAchievements(getCurrentPeriodData().completed).map((achievement, index) => {
                    const RarityIcon = getRarityIcon(achievement.rarity);
                    return (
                      <motion.div
                        key={achievement.id}
                        className="achievement-card rounded-2xl p-6 border border-green-200"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className={`text-4xl achievement-icon ${achievement.rarity ? 'animate-pulse' : ''}`}>
                            {achievement.icon}
                          </div>
                          {achievement.rarity && (
                            <div className={`p-2 rounded-full bg-gradient-to-r ${getRarityColor(achievement.rarity)}`}>
                              <RarityIcon className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                        
                        <h3 className="text-lg font-bold text-gray-800 mb-2">
                          {achievement.title}
                        </h3>
                        <p className="text-gray-600 mb-3 text-sm">
                          {achievement.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-green-600 font-medium">
                            +{achievement.points} points
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(achievement.completedAt).toLocaleDateString()}
                          </div>
                        </div>
                        
                        {achievement.co2Saved && (
                          <div className="mt-2 text-xs text-emerald-600">
                            🌱 {achievement.co2Saved} kg CO₂ saved
                          </div>
                        )}
                        {achievement.streak && (
                          <div className="mt-2 text-xs text-orange-600">
                            🔥 {achievement.streak} day streak
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Pending Achievements */}
            {filteredAchievements(getCurrentPeriodData().pending).length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
                  <Timer className="h-6 w-6 text-orange-500 mr-2" />
                  In Progress
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredAchievements(getCurrentPeriodData().pending).map((achievement, index) => {
                    const RarityIcon = getRarityIcon(achievement.rarity);
                    return (
                      <motion.div
                        key={achievement.id}
                        className="hover-card rounded-2xl p-6 border border-gray-200"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="text-4xl opacity-70">
                            {achievement.icon}
                          </div>
                          {achievement.rarity && (
                            <div className={`p-2 rounded-full bg-gradient-to-r ${getRarityColor(achievement.rarity)} opacity-70`}>
                              <RarityIcon className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                        
                        <h3 className="text-lg font-bold text-gray-800 mb-2">
                          {achievement.title}
                        </h3>
                        <p className="text-gray-600 mb-3 text-sm">
                          {achievement.description}
                        </p>
                        
                        {achievement.progress !== undefined && achievement.target && (
                          <div className="mb-3">
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-600">Progress</span>
                              <span className="font-medium">
                                {achievement.progress}/{achievement.target}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <motion.div
                                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
                                transition={{ duration: 1, delay: index * 0.1 }}
                              />
                            </div>
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-blue-600 font-medium">
                            +{achievement.points} points
                          </div>
                          {achievement.deadline && (
                            <div className="text-xs text-gray-500">
                              Due: {new Date(achievement.deadline).toLocaleTimeString()}
                            </div>
                          )}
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