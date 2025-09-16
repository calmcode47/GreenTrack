'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Target, 
  Globe, 
  Users, 
  Zap, 
  TreePine, 
  Heart, 
  Lightbulb, 
  TrendingUp,
  Award,
  Shield,
  Leaf,
  BarChart3,
  Compass,
  Star,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const MissionPage = () => {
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
      transition: { duration: 0.5 }
    }
  };

  const missionPillars = [
    {
      icon: Globe,
      title: 'Global Impact',
      description: 'Creating a worldwide movement for environmental awareness and action through accessible technology.',
      color: 'from-blue-500 to-cyan-600',
      stats: '180+ Countries Reached'
    },
    {
      icon: Users,
      title: 'Community Empowerment',
      description: 'Building a supportive community where individuals can learn, share, and grow together in their sustainability journey.',
      color: 'from-purple-500 to-pink-600',
      stats: '50,000+ Active Members'
    },
    {
      icon: Lightbulb,
      title: 'Innovation for Good',
      description: 'Leveraging cutting-edge technology and AI to make environmental data accessible and actionable for everyone.',
      color: 'from-yellow-500 to-orange-600',
      stats: 'AI-Powered Insights'
    },
    {
      icon: TreePine,
      title: 'Environmental Stewardship',
      description: 'Promoting responsible consumption and sustainable practices that protect our planet for future generations.',
      color: 'from-green-500 to-emerald-600',
      stats: '2.5M kg CO₂ Saved'
    }
  ];

  const values = [
    {
      icon: Shield,
      title: 'Transparency',
      description: 'We believe in open, honest communication about our methods, data sources, and impact calculations.',
      examples: ['Open-source methodologies', 'Clear data sources', 'Regular impact reports']
    },
    {
      icon: Heart,
      title: 'Accessibility',
      description: 'Environmental action should be available to everyone, regardless of technical expertise or economic status.',
      examples: ['Free core features', 'Intuitive design', 'Multi-language support']
    },
    {
      icon: Star,
      title: 'Scientific Rigor',
      description: 'All our calculations and recommendations are based on peer-reviewed research and established scientific principles.',
      examples: ['IPCC-compliant methods', 'Regular data updates', 'Expert validation']
    },
    {
      icon: Zap,
      title: 'Continuous Innovation',
      description: 'We constantly evolve our platform to incorporate the latest environmental science and user feedback.',
      examples: ['Regular feature updates', 'User-driven improvements', 'Emerging tech integration']
    }
  ];

  const timeline = [
    {
      year: '2023',
      title: 'The Beginning',
      description: 'GreenTrack was founded with a simple mission: make carbon tracking accessible to everyone.',
      milestone: 'Platform Launch',
      icon: '🚀'
    },
    {
      year: '2024',
      title: 'Community Growth',
      description: 'Reached 10,000 users and launched community features to connect eco-conscious individuals.',
      milestone: '10K Users',
      icon: '👥'
    },
    {
      year: '2024',
      title: 'AI Integration',
      description: 'Introduced AI-powered recommendations and automated insights for personalized sustainability guidance.',
      milestone: 'AI Features',
      icon: '🤖'
    },
    {
      year: '2024',
      title: 'Global Expansion',
      description: 'Expanded to 180+ countries with localized emission factors and multi-language support.',
      milestone: 'Global Reach',
      icon: '🌍'
    },
    {
      year: '2025',
      title: 'Future Vision',
      description: 'Planning enterprise solutions, API partnerships, and advanced analytics for organizations.',
      milestone: 'Enterprise Ready',
      icon: '🏢'
    }
  ];

  const impactMetrics = [
    { value: '50,000+', label: 'Active Users', icon: '👥', color: 'text-blue-600' },
    { value: '2.5M kg', label: 'CO₂ Reduced', icon: '🌱', color: 'text-green-600' },
    { value: '180+', label: 'Countries', icon: '🌍', color: 'text-purple-600' },
    { value: '95%', label: 'User Satisfaction', icon: '⭐', color: 'text-yellow-600' },
    { value: '1M+', label: 'Calculations', icon: '🧮', color: 'text-indigo-600' },
    { value: '24/7', label: 'Support', icon: '💬', color: 'text-pink-600' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 dark:from-gray-900 dark:via-emerald-900/20 dark:to-gray-800">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -40, 0],
              rotate: [0, 180, 360],
              scale: [0.5, 1.2, 0.5],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{
              duration: 12 + Math.random() * 6,
              repeat: Infinity,
              delay: i * 0.6,
              ease: "easeInOut"
            }}
          >
            {['🎯', '🌍', '💚', '🌱', '✨', '🚀'][Math.floor(Math.random() * 6)]}
          </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-20"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Target className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent mb-6">
            Our Mission
          </h1>
          <p className="text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed mb-8">
            To democratize environmental awareness and empower every individual to make a meaningful impact in the fight against climate change.
          </p>
          <motion.div
            className="inline-flex items-center space-x-2 bg-emerald-100 dark:bg-emerald-900/30 px-6 py-3 rounded-full"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Compass className="h-5 w-5 text-emerald-600" />
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">Guiding Sustainable Futures</span>
          </motion.div>
        </motion.div>

        {/* Mission Statement */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-12 text-white text-center shadow-2xl"
            variants={itemVariants}
            whileHover={{ scale: 1.02 }}
          >
            <motion.div
              className="text-6xl mb-6"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              🌍
            </motion.div>
            <h2 className="text-4xl font-bold mb-6">
              Building a Sustainable Tomorrow, Today
            </h2>
            <p className="text-xl leading-relaxed max-w-4xl mx-auto opacity-90">
              We believe that every individual has the power to create positive environmental change. 
              Through innovative technology, scientific accuracy, and community support, we're making 
              sustainability accessible, engaging, and impactful for people worldwide.
            </p>
          </motion.div>
        </motion.div>

        {/* Mission Pillars */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-4xl font-bold text-center text-gray-800 dark:text-gray-200 mb-12"
            variants={itemVariants}
          >
            Our Four Pillars
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {missionPillars.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20 group"
                  variants={itemVariants}
                  whileHover={{ scale: 1.03, y: -10 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-4 rounded-xl bg-gradient-to-r ${pillar.color} text-white group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="h-8 w-8" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-3">
                        {pillar.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                        {pillar.description}
                      </p>
                      <div className={`inline-flex items-center space-x-2 bg-gradient-to-r ${pillar.color} bg-clip-text text-transparent font-bold`}>
                        <BarChart3 className="h-4 w-4" />
                        <span>{pillar.stats}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Core Values */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-4xl font-bold text-center text-gray-800 dark:text-gray-200 mb-12"
            variants={itemVariants}
          >
            Our Core Values
          </motion.h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={value.title}
                  className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20"
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, y: -5 }}
                >
                  <div className="flex items-start space-x-4 mb-6">
                    <div className="p-3 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl text-white">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                        {value.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                        {value.description}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {value.examples.map((example, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                        <CheckCircle className="h-4 w-4 text-emerald-500" />
                        <span>{example}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Impact Metrics */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-4xl font-bold text-center text-gray-800 dark:text-gray-200 mb-12"
            variants={itemVariants}
          >
            Our Impact So Far
          </motion.h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {impactMetrics.map((metric, index) => (
              <motion.div
                key={metric.label}
                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center"
                variants={itemVariants}
                whileHover={{ scale: 1.05, y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="text-4xl mb-3">{metric.icon}</div>
                <div className={`text-3xl font-bold ${metric.color} mb-2`}>
                  {metric.value}
                </div>
                <div className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                  {metric.label}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Timeline */}
        <motion.div
          className="mb-20"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-4xl font-bold text-center text-gray-800 dark:text-gray-200 mb-12"
            variants={itemVariants}
          >
            Our Journey
          </motion.h2>
          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-emerald-500 to-teal-600 rounded-full"></div>
            
            <div className="space-y-12">
              {timeline.map((item, index) => (
                <motion.div
                  key={item.year}
                  className={`flex items-center ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                  variants={itemVariants}
                >
                  <div className={`w-1/2 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                    <motion.div
                      className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20"
                      whileHover={{ scale: 1.02, y: -5 }}
                    >
                      <div className="text-4xl mb-3">{item.icon}</div>
                      <div className="text-2xl font-bold text-emerald-600 mb-2">{item.year}</div>
                      <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                        {item.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-3">
                        {item.description}
                      </p>
                      <div className="inline-flex items-center space-x-2 bg-emerald-100 dark:bg-emerald-900/30 px-3 py-1 rounded-full">
                        <Award className="h-4 w-4 text-emerald-600" />
                        <span className="text-emerald-700 dark:text-emerald-400 text-sm font-medium">
                          {item.milestone}
                        </span>
                      </div>
                    </motion.div>
                  </div>
                  
                  {/* Timeline Node */}
                  <motion.div
                    className="relative z-10 w-6 h-6 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full border-4 border-white shadow-lg"
                    whileHover={{ scale: 1.2 }}
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
                  />
                  
                  <div className="w-1/2"></div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-12 text-white text-center shadow-2xl"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <motion.div
            className="text-6xl mb-6"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            🚀
          </motion.div>
          <h2 className="text-4xl font-bold mb-6">Join Our Mission</h2>
          <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto">
            Be part of the global movement towards sustainability. Together, we can create a better future for our planet.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              className="bg-white text-emerald-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition-colors flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span>Start Your Journey</span>
              <ArrowRight className="h-5 w-5" />
            </motion.button>
            <motion.button
              className="bg-white/20 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/30 transition-colors border border-white/30 flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Users className="h-5 w-5" />
              <span>Join Community</span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default MissionPage;