'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Heart, 
  TrendingUp, 
  Award, 
  Globe, 
  Leaf, 
  TreePine, 
  Recycle, 
  Zap, 
  Car, 
  MapPin, 
  Calendar,
  Star,
  MessageCircle,
  Share2,
  ThumbsUp,
  Target,
  BarChart3,
  Activity
} from 'lucide-react';
import CommunityBackground from '@/components/CommunityBackground';

interface CommunityMember {
  id: number;
  name: string;
  avatar: string;
  carbonSaved: number;
  level: string;
  location: string;
  joinedDays: number;
  achievements: number;
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  members: number;
}

interface CommunityPost {
  id: number;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  type: 'tip' | 'achievement' | 'question';
}

const CommunityImpactPage = () => {
  const [activeTab, setActiveTab] = React.useState('overview');
  const [selectedTimeframe, setSelectedTimeframe] = React.useState('week');
  const [newPost, setNewPost] = React.useState('');
  const [isPosting, setIsPosting] = React.useState(false);

  // Mock community data
  const communityStats = {
    totalMembers: 12847,
    carbonSaved: 2847.5, // tons
    treesPlanted: 1586,
    energySaved: 45673, // kWh
    milesReduced: 234567
  };

  const topMembers: CommunityMember[] = [
    {
      id: 1,
      name: "Alex Green",
      avatar: "🌱",
      carbonSaved: 1247.5,
      level: "Eco Champion",
      location: "San Francisco, CA",
      joinedDays: 324,
      achievements: 28
    },
    {
      id: 2,
      name: "Maya Earth",
      avatar: "🍃",
      carbonSaved: 967.2,
      level: "Green Guardian",
      location: "Portland, OR",
      joinedDays: 278,
      achievements: 22
    },
    {
      id: 3,
      name: "Sam Eco",
      avatar: "♻️",
      carbonSaved: 823.7,
      level: "Sustainability Star",
      location: "Seattle, WA",
      joinedDays: 195,
      achievements: 19
    }
  ];

  const achievements: Achievement[] = [
    {
      id: 1,
      title: "Carbon Crusher",
      description: "Reduce 1000kg of CO₂ emissions",
      icon: "💨",
      rarity: 'epic',
      members: 847
    },
    {
      id: 2,
      title: "Tree Hugger",
      description: "Plant or fund 50 trees",
      icon: "🌳",
      rarity: 'rare',
      members: 1234
    },
    {
      id: 3,
      title: "Energy Saver",
      description: "Save 5000 kWh of energy",
      icon: "⚡",
      rarity: 'common',
      members: 2156
    },
    {
      id: 4,
      title: "Green Commuter",
      description: "Avoid 10,000 miles of car travel",
      icon: "🚲",
      rarity: 'legendary',
      members: 234
    }
  ];

  const communityPosts: CommunityPost[] = [
    {
      id: 1,
      author: "Emma Climate",
      avatar: "🌿",
      content: "Just switched to renewable energy! The process was easier than I thought. Happy to share my experience with anyone interested! 💚",
      timestamp: "2 hours ago",
      likes: 23,
      comments: 7,
      type: 'tip'
    },
    {
      id: 2,
      author: "David Sustain",
      avatar: "🌍",
      content: "Achieved my goal of reducing carbon footprint by 50% this month! Thanks to everyone in this community for the inspiration and tips! 🎉",
      timestamp: "5 hours ago",
      likes: 45,
      comments: 12,
      type: 'achievement'
    },
    {
      id: 3,
      author: "Lisa Green",
      avatar: "🍀",
      content: "What are your favorite sustainable packaging alternatives? Looking to reduce plastic waste in my daily routine.",
      timestamp: "1 day ago",
      likes: 18,
      comments: 24,
      type: 'question'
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
      case 'common': return 'border-green-400 bg-green-50';
      case 'rare': return 'border-blue-400 bg-blue-50';
      case 'epic': return 'border-purple-400 bg-purple-50';
      case 'legendary': return 'border-yellow-400 bg-yellow-50';
      default: return 'border-gray-400 bg-gray-50';
    }
  };

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'tip': return 'bg-green-100 text-green-800';
      case 'achievement': return 'bg-purple-100 text-purple-800';
      case 'question': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handlePostSubmit = async () => {
    if (!newPost.trim()) return;
    
    setIsPosting(true);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Add new post to the beginning of the array
    const newPostData = {
      id: communityPosts.length + 1,
      author: "You",
      avatar: "🌱",
      content: newPost,
      timestamp: "Just now",
      likes: 0,
      comments: 0,
      type: 'tip' as const
    };
    
    // In a real app, this would be handled by state management
    console.log('New post submitted:', newPostData);
    
    setNewPost('');
    setIsPosting(false);
    
    // Show success message
    alert('Post submitted successfully!');
  };

  return (
    <>
      <CommunityBackground />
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
            {/* Floating background elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full"
                  style={{
                    width: `${20 + Math.random() * 30}px`,
                    height: `${20 + Math.random() * 30}px`,
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    background: [
                      'radial-gradient(circle, rgba(139, 69, 19, 0.1), transparent)',
                      'radial-gradient(circle, rgba(34, 197, 94, 0.1), transparent)',
                      'radial-gradient(circle, rgba(168, 85, 247, 0.1), transparent)',
                      'radial-gradient(circle, rgba(59, 130, 246, 0.1), transparent)',
                    ][i % 4]
                  }}
                  animate={{
                    x: [0, 100, -50, 0],
                    y: [0, -80, 60, 0],
                    scale: [1, 1.5, 0.8, 1],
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

            <motion.div
              className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-violet-500 via-purple-600 to-pink-600 shadow-2xl mb-8 relative"
              animate={{ 
                rotate: [0, 360],
                scale: [1, 1.1, 1],
                boxShadow: [
                  "0 10px 30px rgba(139, 69, 19, 0.3)",
                  "0 20px 60px rgba(168, 85, 247, 0.4)",
                  "0 10px 30px rgba(139, 69, 19, 0.3)"
                ]
              }}
              transition={{ 
                rotate: { duration: 20, repeat: Infinity, ease: "linear" },
                scale: { duration: 4, repeat: Infinity, ease: "easeInOut" },
                boxShadow: { duration: 3, repeat: Infinity }
              }}
              whileHover={{ scale: 1.2, rotate: 45 }}
            >
              <Users className="h-12 w-12 text-white" />
              {/* Orbiting particles */}
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-white/60 rounded-full"
                  style={{
                    left: '50%',
                    top: '50%',
                    transformOrigin: `0 ${30 + i * 10}px`
                  }}
                  animate={{ rotate: [0, 360] }}
                  transition={{
                    duration: 3 + i,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                />
              ))}
            </motion.div>
            
            <motion.h1 
              className="text-6xl md:text-7xl font-black mb-6"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 25%, #C084FC 50%, #E879F9 75%, #F0ABFC 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                backgroundSize: '200% 200%'
              }}
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
              }}
              transition={{ duration: 6, repeat: Infinity }}
            >
              Community Impact
            </motion.h1>
            
            <motion.p 
              className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto mb-8 leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
            >
              Together we're creating a sustainable future. See how our global community is making a 
              <motion.span 
                className="font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                real difference
              </motion.span>.
            </motion.p>

            {/* Enhanced Navigation Tabs */}
            <motion.div 
              className="flex flex-wrap justify-center gap-3 md:gap-4 mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3, color: 'from-blue-500 to-cyan-500' },
                { id: 'leaderboard', label: 'Leaderboard', icon: Award, color: 'from-yellow-500 to-orange-500' },
                { id: 'achievements', label: 'Achievements', icon: Star, color: 'from-purple-500 to-pink-500' },
                { id: 'feed', label: 'Community Feed', icon: MessageCircle, color: 'from-green-500 to-emerald-500' }
              ].map((tab, index) => {
                const Icon = tab.icon;
                return (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`group flex items-center space-x-2 md:space-x-3 px-4 md:px-6 py-3 md:py-4 rounded-2xl font-semibold transition-all duration-300 relative overflow-hidden ${
                      activeTab === tab.id
                        ? `bg-gradient-to-r ${tab.color} text-white shadow-xl`
                        : 'bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white border border-white/20 shadow-lg hover:shadow-xl'
                    }`}
                    whileHover={{ 
                      scale: 1.05,
                      y: -2,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    {/* Animated background for inactive tabs */}
                    {activeTab !== tab.id && (
                      <motion.div
                        className={`absolute inset-0 bg-gradient-to-r ${tab.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}
                      />
                    )}
                    
                    <motion.div
                      animate={activeTab === tab.id ? {
                        rotate: [0, 360],
                        scale: [1, 1.2, 1]
                      } : {
                        rotate: 0,
                        scale: 1
                      }}
                      transition={{
                        rotate: { duration: 0.8 },
                        scale: { duration: 0.4 }
                      }}
                    >
                      <Icon className="h-5 w-5 md:h-6 md:w-6 relative z-10" />
                    </motion.div>
                    <span className="relative z-10 text-sm md:text-base">{tab.label}</span>
                    
                    {/* Active indicator */}
                    {activeTab === tab.id && (
                      <motion.div
                        className="absolute bottom-0 left-1/2 w-1/3 h-1 bg-white/50 rounded-full"
                        layoutId="activeTab"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          </motion.div>

          {/* Overview Tab */}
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
                {/* Enhanced Global Impact Stats */}
                <motion.div 
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6"
                  variants={containerVariants}
                >
                  {[
                    { 
                      label: 'Community Members', 
                      value: communityStats.totalMembers.toLocaleString(), 
                      icon: Users, 
                      color: 'from-blue-500 to-cyan-500',
                      bgColor: 'from-blue-50 to-cyan-50',
                      emoji: '👥'
                    },
                    { 
                      label: 'CO₂ Reduced', 
                      value: `${communityStats.carbonSaved}T`, 
                      icon: Leaf, 
                      color: 'from-green-500 to-emerald-500',
                      bgColor: 'from-green-50 to-emerald-50',
                      emoji: '🌱'
                    },
                    { 
                      label: 'Trees Planted', 
                      value: communityStats.treesPlanted.toLocaleString(), 
                      icon: TreePine, 
                      color: 'from-emerald-500 to-teal-500',
                      bgColor: 'from-emerald-50 to-teal-50',
                      emoji: '🌳'
                    },
                    { 
                      label: 'Energy Saved', 
                      value: `${(communityStats.energySaved / 1000).toFixed(1)}MWh`, 
                      icon: Zap, 
                      color: 'from-yellow-500 to-orange-500',
                      bgColor: 'from-yellow-50 to-orange-50',
                      emoji: '⚡'
                    },
                    { 
                      label: 'Miles Reduced', 
                      value: `${(communityStats.milesReduced / 1000).toFixed(0)}K`, 
                      icon: Car, 
                      color: 'from-purple-500 to-violet-500',
                      bgColor: 'from-purple-50 to-violet-50',
                      emoji: '🚲'
                    }
                  ].map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <motion.div
                        key={stat.label}
                        className={`group relative overflow-hidden bg-gradient-to-br ${stat.bgColor} backdrop-blur-lg rounded-3xl p-6 md:p-8 shadow-xl border border-white/30 text-center hover:shadow-2xl transition-all duration-500`}
                        whileHover={{ 
                          scale: 1.05, 
                          y: -8,
                          rotateY: 5,
                          boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
                        }}
                        initial={{ opacity: 0, y: 60, rotateX: 30 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0 }}
                        transition={{ 
                          duration: 0.8, 
                          delay: index * 0.15,
                          type: "spring",
                          stiffness: 100
                        }}
                      >
                        {/* Floating particles */}
                        <div className="absolute inset-0 overflow-hidden">
                          {[...Array(5)].map((_, i) => (
                            <motion.div
                              key={i}
                              className="absolute w-1 h-1 bg-white/40 rounded-full"
                              style={{
                                left: `${20 + Math.random() * 60}%`,
                                top: `${20 + Math.random() * 60}%`,
                              }}
                              animate={{
                                y: [0, -20, 0],
                                opacity: [0, 1, 0],
                                scale: [0, 1, 0]
                              }}
                              transition={{
                                duration: 2 + i,
                                repeat: Infinity,
                                delay: i * 0.5
                              }}
                            />
                          ))}
                        </div>

                        {/* Icon with animation */}
                        <motion.div 
                          className={`relative inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-r ${stat.color} text-white mb-4 md:mb-6 shadow-lg`}
                          whileHover={{ 
                            rotate: 360,
                            scale: 1.1,
                            boxShadow: "0 10px 30px rgba(0,0,0,0.2)"
                          }}
                          transition={{ duration: 0.8 }}
                        >
                          <Icon className="h-7 w-7 md:h-9 md:w-9 relative z-10" />
                          
                          {/* Rotating ring */}
                          <motion.div
                            className="absolute inset-0 rounded-2xl border-2 border-white/30"
                            animate={{ rotate: [0, 360] }}
                            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                          />
                          
                          {/* Emoji overlay */}
                          <motion.div
                            className="absolute -top-2 -right-2 text-lg md:text-xl"
                            animate={{ 
                              rotate: [0, 10, -10, 0],
                              scale: [1, 1.2, 1]
                            }}
                            transition={{ 
                              duration: 2, 
                              repeat: Infinity,
                              delay: index * 0.3
                            }}
                          >
                            {stat.emoji}
                          </motion.div>
                        </motion.div>
                        
                        {/* Value with counter animation */}
                        <motion.div 
                          className="text-3xl md:text-4xl font-black mb-2"
                          style={{
                            background: `linear-gradient(135deg, ${stat.color.split(' ')[1]}, ${stat.color.split(' ')[3]}`,
                            backgroundClip: 'text',
                            WebkitBackgroundClip: 'text',
                            color: 'transparent'
                          }}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ 
                            duration: 1, 
                            delay: index * 0.1 + 0.5,
                            type: "spring",
                            stiffness: 200
                          }}
                          whileHover={{ scale: 1.1 }}
                        >
                          {stat.value}
                        </motion.div>
                        
                        <motion.p 
                          className="text-sm md:text-base font-semibold text-gray-700 leading-tight"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.8, delay: index * 0.1 + 0.8 }}
                        >
                          {stat.label}
                        </motion.p>
                        
                        {/* Progress indicator */}
                        <motion.div
                          className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 1.5, delay: index * 0.1 + 1 }}
                        />
                      </motion.div>
                    );
                  })}
                </motion.div>

                {/* Monthly Progress Chart */}
                <motion.div 
                  className="bg-white/90 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-white/20"
                  variants={itemVariants}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-gray-800">Monthly Impact Trends</h3>
                    <div className="flex space-x-2">
                      {['week', 'month', 'year'].map((timeframe) => (
                        <motion.button
                          key={timeframe}
                          onClick={() => setSelectedTimeframe(timeframe)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            selectedTimeframe === timeframe
                              ? 'bg-violet-500 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {timeframe.charAt(0).toUpperCase() + timeframe.slice(1)}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Simplified Chart Visualization */}
                  <div className="grid grid-cols-7 gap-2 h-32">
                    {Array.from({ length: 7 }, (_, i) => {
                      const height = Math.random() * 100 + 20;
                      return (
                        <motion.div
                          key={i}
                          className="bg-gradient-to-t from-violet-400 to-purple-500 rounded-t-lg relative"
                          style={{ height: `${height}%` }}
                          initial={{ height: 0 }}
                          animate={{ height: `${height}%` }}
                          transition={{ duration: 0.8, delay: i * 0.1 }}
                          whileHover={{ scale: 1.1, backgroundColor: '#8B5CF6' }}
                        >
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs text-gray-600">
                            {Math.floor(height)}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                  
                  <div className="flex justify-between mt-4 text-sm text-gray-500">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                      <span key={day}>{day}</span>
                    ))}
                  </div>
                </motion.div>

                {/* Community Goals */}
                <motion.div 
                  className="bg-white/90 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-white/20"
                  variants={itemVariants}
                >
                  <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                    <Target className="h-6 w-6 mr-2 text-violet-500" />
                    Community Goals 2024
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      { goal: 'Reduce 5000T CO₂', current: 2847.5, target: 5000, unit: 'T' },
                      { goal: 'Plant 10K Trees', current: 1586, target: 10000, unit: '' },
                      { goal: 'Save 100MWh Energy', current: 45.67, target: 100, unit: 'MWh' }
                    ].map((goal, index) => {
                      const percentage = (goal.current / goal.target) * 100;
                      return (
                        <motion.div
                          key={index}
                          className="text-center"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.6, delay: index * 0.2 }}
                        >
                          <h4 className="font-semibold text-gray-800 mb-2">{goal.goal}</h4>
                          <div className="relative w-24 h-24 mx-auto mb-2">
                            <svg className="w-full h-full transform -rotate-90">
                              <circle
                                cx="48"
                                cy="48"
                                r="40"
                                stroke="#E5E7EB"
                                strokeWidth="8"
                                fill="none"
                              />
                              <motion.circle
                                cx="48"
                                cy="48"
                                r="40"
                                stroke="#8B5CF6"
                                strokeWidth="8"
                                fill="none"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 40}`}
                                initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                                animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - percentage / 100) }}
                                transition={{ duration: 1.5, delay: index * 0.2 + 0.5 }}
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-lg font-bold text-gray-800">{Math.round(percentage)}%</span>
                            </div>
                          </div>
                          <p className="text-sm text-gray-600">
                            {goal.current.toLocaleString()}{goal.unit} / {goal.target.toLocaleString()}{goal.unit}
                          </p>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Leaderboard Tab */}
            {activeTab === 'leaderboard' && (
              <motion.div
                key="leaderboard"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="bg-white/90 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-white/20"
              >
                <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                  <Award className="h-6 w-6 mr-2 text-violet-500" />
                  Top Eco Warriors
                </h3>
                
                <div className="space-y-4">
                  {topMembers.map((member, index) => (
                    <motion.div
                      key={member.id}
                      className="flex items-center space-x-4 p-4 bg-white/50 rounded-xl hover:bg-white/80 transition-all"
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      whileHover={{ scale: 1.02, x: 10 }}
                    >
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-violet-400 to-purple-500 text-white font-bold text-xl">
                        {index + 1}
                      </div>
                      <div className="text-2xl">{member.avatar}</div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">{member.name}</h4>
                        <p className="text-sm text-gray-600 flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {member.location}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-600">
                          {member.carbonSaved} kg CO₂
                        </div>
                        <div className="text-sm text-gray-500">
                          {member.achievements} achievements
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-medium text-violet-600">
                          {member.level}
                        </div>
                        <div className="text-xs text-gray-500">
                          {member.joinedDays} days
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Achievements Tab */}
            {activeTab === 'achievements' && (
              <motion.div
                key="achievements"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                  {achievements.map((achievement, index) => (
                    <motion.div
                      key={achievement.id}
                      className={`p-6 rounded-2xl border-2 ${getRarityColor(achievement.rarity)} shadow-lg`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      whileHover={{ scale: 1.05, y: -5 }}
                    >
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="text-4xl">{achievement.icon}</div>
                        <div>
                          <h4 className="font-bold text-gray-800 text-lg">{achievement.title}</h4>
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                            achievement.rarity === 'legendary' ? 'bg-yellow-200 text-yellow-800' :
                            achievement.rarity === 'epic' ? 'bg-purple-200 text-purple-800' :
                            achievement.rarity === 'rare' ? 'bg-blue-200 text-blue-800' :
                            'bg-green-200 text-green-800'
                          }`}>
                            {achievement.rarity.charAt(0).toUpperCase() + achievement.rarity.slice(1)}
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-600 mb-4">{achievement.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">
                          {achievement.members.toLocaleString()} members earned this
                        </span>
                        <motion.button
                          className="px-4 py-2 bg-violet-500 text-white rounded-lg hover:bg-violet-600 transition-colors"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          Learn More
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Community Feed Tab */}
            {activeTab === 'feed' && (
              <motion.div
                key="feed"
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className="space-y-6"
              >
                <div className="bg-white/95 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200 mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-violet-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                      U
                    </div>
                    <motion.input
                      type="text"
                      value={newPost}
                      onChange={(e) => setNewPost(e.target.value)}
                      placeholder="Share your eco tip or achievement with the community..."
                      className="flex-1 p-3 border border-gray-300 rounded-xl focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all text-gray-800 placeholder-gray-500"
                      whileFocus={{ scale: 1.02 }}
                      disabled={isPosting}
                    />
                    <motion.button
                      onClick={handlePostSubmit}
                      disabled={!newPost.trim() || isPosting}
                      className="px-6 py-3 bg-violet-500 text-white rounded-xl hover:bg-violet-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      whileHover={{ scale: isPosting ? 1 : 1.05 }}
                      whileTap={{ scale: isPosting ? 1 : 0.95 }}
                    >
                      {isPosting ? 'Posting...' : 'Post'}
                    </motion.button>
                  </div>
                </div>
                
                <div className="space-y-6">
                  {communityPosts.map((post, index) => (
                    <motion.div
                      key={post.id}
                      className="bg-white/95 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-gray-200 hover:shadow-xl transition-all"
                      initial={{ opacity: 0, y: 50 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: index * 0.1 }}
                      whileHover={{ y: -5 }}
                    >
                      <div className="flex items-start space-x-4">
                        <div className="text-2xl">{post.avatar}</div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-3">
                            <h4 className="font-bold text-gray-900 text-lg">{post.author}</h4>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPostTypeColor(post.type)}`}>
                              {post.type.charAt(0).toUpperCase() + post.type.slice(1)}
                            </span>
                            <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded-full">{post.timestamp}</span>
                          </div>
                          <p className="text-gray-800 mb-4 leading-relaxed text-base">{post.content}</p>
                          <div className="flex items-center space-x-6">
                            <motion.button
                              className="flex items-center space-x-2 text-gray-600 hover:text-red-500 transition-colors bg-gray-50 hover:bg-red-50 px-3 py-2 rounded-lg"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Heart className="h-4 w-4" />
                              <span className="text-sm font-medium">{post.likes}</span>
                            </motion.button>
                            <motion.button
                              className="flex items-center space-x-2 text-gray-600 hover:text-blue-500 transition-colors bg-gray-50 hover:bg-blue-50 px-3 py-2 rounded-lg"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <MessageCircle className="h-4 w-4" />
                              <span className="text-sm font-medium">{post.comments}</span>
                            </motion.button>
                            <motion.button
                              className="flex items-center space-x-2 text-gray-600 hover:text-green-500 transition-colors bg-gray-50 hover:bg-green-50 px-3 py-2 rounded-lg"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                            >
                              <Share2 className="h-4 w-4" />
                              <span className="text-sm font-medium">Share</span>
                            </motion.button>
                          </div>
                        </div>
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

export default CommunityImpactPage;
