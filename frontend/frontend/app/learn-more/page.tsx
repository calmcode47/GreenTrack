'use client';

import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import { 
  Leaf, 
  Globe, 
  Target, 
  Users, 
  TrendingUp, 
  Star, 
  Shield, 
  Award,
  Activity,
  BarChart3,
  Zap,
  TreePine,
  Sparkles,
  ChevronRight,
  Play,
  Rocket,
  Heart,
  Brain,
  Eye,
  Lightbulb,
  Compass,
  ArrowRight,
  CheckCircle,
  Flame,
  Waves,
  Wind,
  Sun,
  Moon,
  Mountain,
  Fish
} from 'lucide-react';
import React from 'react';
const { useRef } = React;

export default function LearnMore() {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "200%"]);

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

  const features = [
    {
      icon: Brain,
      title: "AI-Powered Insights",
      description: "Advanced machine learning algorithms analyze your data to provide personalized recommendations and predict future trends.",
      color: "from-orange-500 to-pink-600",
      bgIcon: "🧠",
      stats: "99.7% Accuracy"
    },
    {
      icon: Rocket,
      title: "Real-Time Tracking",
      description: "Monitor your carbon footprint in real-time with instant updates and live calculations as you input your daily activities.",
      color: "from-pink-500 to-purple-600",
      bgIcon: "🚀",
      stats: "Live Updates"
    },
    {
      icon: Globe,
      title: "Global Community",
      description: "Connect with millions of eco-conscious individuals worldwide, share achievements, and participate in global challenges.",
      color: "from-purple-500 to-orange-600",
      bgIcon: "🌍",
      stats: "2M+ Users"
    },
    {
      icon: Target,
      title: "Smart Goal Setting",
      description: "Set personalized sustainability goals with AI assistance and track your progress with detailed analytics and milestones.",
      color: "from-yellow-500 to-orange-600",
      bgIcon: "🎯",
      stats: "Goal Tracking"
    },
    {
      icon: Award,
      title: "Gamified Experience",
      description: "Earn badges, maintain streaks, and compete in challenges that make sustainability fun and engaging for everyone.",
      color: "from-pink-500 to-red-600",
      bgIcon: "🏆",
      stats: "50+ Badges"
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description: "Comprehensive dashboards with beautiful visualizations, trend analysis, and detailed breakdowns of your environmental impact.",
      color: "from-orange-500 to-yellow-600",
      bgIcon: "📊",
      stats: "Deep Insights"
    }
  ];

  const impactStats = [
    {
      icon: "🌱",
      value: "2.5M kg",
      label: "CO₂ Reduced",
      description: "Total carbon emissions prevented by our community",
      color: "from-orange-400 to-pink-500"
    },
    {
      icon: "👥",
      value: "500K+",
      label: "Active Users",
      description: "People actively tracking their carbon footprint",
      color: "from-pink-400 to-purple-500"
    },
    {
      icon: "🌍",
      value: "195",
      label: "Countries",
      description: "Global reach across all continents",
      color: "from-purple-400 to-orange-500"
    },
    {
      icon: "🏆",
      value: "1M+",
      label: "Achievements",
      description: "Sustainability milestones unlocked",
      color: "from-yellow-400 to-orange-500"
    },
    {
      icon: "🔬",
      value: "99.7%",
      label: "Accuracy",
      description: "Scientific precision in calculations",
      color: "from-pink-400 to-red-500"
    },
    {
      icon: "⚡",
      value: "24/7",
      label: "Real-Time",
      description: "Continuous monitoring and updates",
      color: "from-orange-400 to-yellow-500"
    }
  ];

  const journeySteps = [
    {
      step: "01",
      title: "Discover Your Impact",
      description: "Start by calculating your current carbon footprint using our comprehensive assessment tool.",
      icon: Eye,
      color: "from-orange-500 to-pink-500"
    },
    {
      step: "02",
      title: "Set Smart Goals",
      description: "Define personalized sustainability targets with AI-powered recommendations tailored to your lifestyle.",
      icon: Target,
      color: "from-pink-500 to-purple-500"
    },
    {
      step: "03",
      title: "Take Action",
      description: "Implement suggested changes and track your progress with real-time feedback and guidance.",
      icon: Rocket,
      color: "from-purple-500 to-orange-500"
    },
    {
      step: "04",
      title: "Join the Community",
      description: "Connect with like-minded individuals, share achievements, and participate in global challenges.",
      icon: Users,
      color: "from-orange-500 to-yellow-500"
    }
  ];

  // Update animation transitions with lower frameRate
  const smoothTransition = {
    duration: 10,
    repeat: Infinity,
    ease: "linear",
    frameRate: 30  // Set frame rate to 30 FPS
  };

  return (
    <main ref={containerRef} className="min-h-screen relative overflow-hidden">
      {/* Professional Corporate Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800">
        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }} />
        </div>

        {/* Professional Geometric Elements */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`geo-${i}`}
            className="absolute opacity-5"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              width: `${60 + Math.random() * 40}px`,
              height: `${60 + Math.random() * 40}px`,
            }}
            animate={{
              rotate: [0, 360],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 20 + Math.random() * 10,
              repeat: Infinity,
              delay: i * 2,
              ease: "linear"
            }}
          >
            <div className={`w-full h-full ${
              i % 3 === 0 ? 'bg-blue-500/20 rounded-lg' :
              i % 3 === 1 ? 'bg-indigo-500/20 rounded-full' :
              'bg-purple-500/20 rotate-45 rounded-lg'
            }`} />
          </motion.div>
        ))}

        {/* Subtle Light Rays */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`ray-${i}`}
            className="absolute w-px opacity-10"
            style={{
              left: `${10 + i * 15}%`,
              top: '0%',
              height: '100%',
              background: `linear-gradient(to bottom, rgba(59, 130, 246, 0.3), transparent 70%)`
            }}
            animate={{
              opacity: [0.05, 0.15, 0.05],
              scaleX: [0.5, 1.5, 0.5],
            }}
            transition={{
              duration: 4 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.5,
              ease: "easeInOut"
            }}
          />
        ))}

        {/* Professional Gradient Orbs */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`orb-${i}`}
            className="absolute rounded-full blur-3xl opacity-5"
            style={{
              width: `${200 + Math.random() * 100}px`,
              height: `${200 + Math.random() * 100}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: [
                'radial-gradient(circle, rgba(59, 130, 246, 0.3), transparent)',
                'radial-gradient(circle, rgba(99, 102, 241, 0.3), transparent)',
                'radial-gradient(circle, rgba(139, 92, 246, 0.3), transparent)'
              ][i % 3]
            }}
            animate={{
              x: [0, 100, -50, 0],
              y: [0, -80, 60, 0],
              scale: [1, 1.2, 0.8, 1],
            }}
            transition={{
              duration: 20 + i * 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 3
            }}
          />
        ))}
      </div>

      {/* Professional Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
        {/* Professional Live Background Elements */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Floating Data Points */}
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={`data-${i}`}
              className="absolute w-3 h-3 bg-gradient-to-r from-blue-400/30 to-purple-400/30 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                y: [0, -50, 0],
                x: [0, Math.sin(i) * 20, 0],
                opacity: [0.3, 0.8, 0.3],
                scale: [0.8, 1.2, 0.8],
              }}
              transition={{
                duration: 6 + Math.random() * 4,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "easeInOut"
              }}
            />
          ))}

          {/* Professional Network Lines */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={`line-${i}`}
              className="absolute h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent"
              style={{
                left: `${10 + i * 15}%`,
                top: `${20 + Math.random() * 60}%`,
                width: `${100 + Math.random() * 200}px`,
                transform: `rotate(${Math.random() * 45}deg)`,
              }}
              animate={{
                opacity: [0.1, 0.4, 0.1],
                scaleX: [0.5, 1.2, 0.5],
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.8,
                ease: "easeInOut"
              }}
            />
          ))}

          {/* Pulsing Nodes */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={`node-${i}`}
              className="absolute w-4 h-4 border-2 border-purple-400/40 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
              }}
              animate={{
                scale: [1, 1.5, 1],
                borderColor: [
                  'rgba(147, 51, 234, 0.4)',
                  'rgba(59, 130, 246, 0.6)',
                  'rgba(147, 51, 234, 0.4)'
                ],
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                repeat: Infinity,
                delay: i * 0.4,
                ease: "easeInOut"
              }}
            />
          ))}

          {/* Floating Icons */}
          {[
            { icon: '💡', delay: 0 },
            { icon: '🌱', delay: 1 },
            { icon: '📊', delay: 2 },
            { icon: '🎯', delay: 3 },
            { icon: '⚡', delay: 4 },
            { icon: '🔬', delay: 5 }
          ].map((item, i) => (
            <motion.div
              key={`float-icon-${i}`}
              className="absolute text-2xl opacity-20"
              style={{
                left: `${15 + i * 12}%`,
                top: `${20 + Math.random() * 60}%`,
              }}
              animate={{
                y: [0, -20, 0],
                rotate: [0, 10, -10, 0],
                opacity: [0.2, 0.4, 0.2],
              }}
              transition={{
                duration: 8 + Math.random() * 4,
                repeat: Infinity,
                delay: item.delay,
                ease: "easeInOut"
              }}
            >
              {item.icon}
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="text-center max-w-8xl mx-auto relative z-10"
          style={{ y: textY }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          
          {/* Professional Corporate Logo */}
          <motion.div
            className="relative mb-12"
            variants={itemVariants}
          >
            <motion.div
              className="inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-xl mb-6 relative overflow-hidden"
              animate={{ 
                boxShadow: [
                  "0 0 30px rgba(59, 130, 246, 0.3)",
                  "0 0 50px rgba(99, 102, 241, 0.4)",
                  "0 0 30px rgba(59, 130, 246, 0.3)"
                ]
              }}
              transition={{ 
                boxShadow: { duration: 3, repeat: Infinity }
              }}
              whileHover={{ scale: 1.05 }}
            >
              <Globe className="h-12 w-12 text-white relative z-10" />
              
              {/* Subtle professional glow */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-2xl"
                animate={{ 
                  opacity: [0.3, 0.6, 0.3]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
          </motion.div>
          
          {/* Professional Main Title */}
          <motion.div
            className="relative z-10 mb-16"
            variants={itemVariants}
          >
            <motion.h1
              className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 leading-tight text-white"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.span
                className="block relative bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.2 }}
              >
                GreenTrack
              </motion.span>
              <motion.span 
                className="block text-3xl md:text-4xl lg:text-5xl mt-4 font-light text-gray-300"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.4 }}
              >
                Enterprise Sustainability Platform
              </motion.span>
            </motion.h1>
          </motion.div>
          
          {/* Professional Description */}
          <motion.div
            className="mb-20"
            variants={itemVariants}
          >
            <motion.p 
              className="text-xl md:text-2xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              Transform your organization's environmental impact with our comprehensive sustainability platform. 
              Powered by advanced AI and real-time analytics, GreenTrack delivers actionable insights 
              to drive meaningful change across your entire enterprise.
            </motion.p>

            {/* Professional Feature Highlights */}
            <motion.div 
              className="flex flex-wrap justify-center gap-4 mb-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              {[
                { icon: Brain, text: "AI-Powered Analytics" },
                { icon: Globe, text: "Global Compliance" },
                { icon: BarChart3, text: "Real-Time Reporting" },
                { icon: Shield, text: "Enterprise Security" }
              ].map((feature, index) => (
                <motion.div
                  key={feature.text}
                  className="flex items-center space-x-3 px-6 py-3 bg-white/10 backdrop-blur-sm rounded-full border border-white/20 hover:border-white/40 transition-all duration-300"
                  whileHover={{ scale: 1.05, y: -2 }}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 1 + index * 0.1 }}
                >
                  <feature.icon className="h-5 w-5 text-blue-400" />
                  <span className="text-white font-medium">{feature.text}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Professional CTA Buttons */}
          <motion.div 
            className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-24"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
          >
            <motion.div 
              whileHover={{ scale: 1.05 }} 
              whileTap={{ scale: 0.95 }}
            >
              <Link 
                href="/register" 
                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl text-lg shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Rocket className="h-5 w-5 mr-2" />
                Get Started
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </motion.div>
            
            <motion.div 
              whileHover={{ scale: 1.05 }} 
              whileTap={{ scale: 0.95 }}
            >
              <Link href="/dashboard">
                <button className="inline-flex items-center px-8 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-xl text-lg border border-white/20 hover:border-white/40 transition-all duration-300">
                  <Play className="h-5 w-5 mr-2" />
                  View Demo
                </button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Professional Stats Preview */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.4 }}
          >
            {[
              { value: "2.5M+", label: "CO₂ Reduced", icon: Leaf },
              { value: "500K+", label: "Active Users", icon: Users },
              { value: "195", label: "Countries", icon: Globe },
              { value: "99.7%", label: "Accuracy", icon: Target }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                className="text-center bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-all duration-300"
                whileHover={{ scale: 1.05, y: -5 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 1.6 + index * 0.1 }}
              >
                <stat.icon className="h-8 w-8 text-blue-400 mx-auto mb-3" />
                <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-gray-400 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>

          {/* Professional Scroll Indicator */}
          <motion.div
            className="absolute bottom-16 left-1/2 transform -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
              <motion.div
                className="w-1 h-3 bg-white/60 rounded-full mt-2"
                animate={{ 
                  y: [0, 12, 0],
                  opacity: [1, 0.3, 1]
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
            <p className="text-white/60 text-sm mt-3 text-center">Scroll to explore</p>
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-4 relative">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-8">
              Revolutionary Features
            </h2>
            <p className="text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
              Discover the cutting-edge technology that makes GreenTrack the most advanced sustainability platform on Earth
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  className="group relative bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all duration-500 overflow-hidden"
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ scale: 1.05, y: -10 }}
                >
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                  
                  {/* Background icon */}
                  <div className="absolute top-4 right-4 text-6xl opacity-10 group-hover:opacity-20 transition-opacity duration-500">
                    {feature.bgIcon}
                  </div>

                  <div className="relative z-10">
                    <div className={`inline-block p-4 bg-gradient-to-r ${feature.color} rounded-2xl mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-white group-hover:to-gray-300 transition-all duration-300">
                      {feature.title}
                    </h3>
                    
                    <p className="text-gray-400 leading-relaxed mb-6 group-hover:text-gray-300 transition-colors duration-300">
                      {feature.description}
                    </p>
                    
                    <div className={`inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r ${feature.color} bg-opacity-20 rounded-full border border-white/20`}>
                      <Sparkles className="h-4 w-4 text-white" />
                      <span className="text-white font-medium text-sm">{feature.stats}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Impact Statistics */}
      <section className="py-32 px-4 relative">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-8">
              Global Impact
            </h2>
            <p className="text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
              Together, we're creating the largest environmental impact in history
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {impactStats.map((stat, index) => (
              <motion.div
                key={stat.label}
                className="group relative bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all duration-500 text-center overflow-hidden"
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05, y: -10 }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                
                <div className="relative z-10">
                  <motion.div 
                    className="text-8xl mb-6 group-hover:scale-110 transition-transform duration-300"
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, delay: index * 0.5 }}
                  >
                    {stat.icon}
                  </motion.div>
                  
                  <motion.div
                    className={`text-5xl font-black mb-4 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.5 + index * 0.1, type: "spring", bounce: 0.6 }}
                    viewport={{ once: true }}
                  >
                    {stat.value}
                  </motion.div>
                  
                  <h3 className="text-2xl font-bold text-white mb-3">
                    {stat.label}
                  </h3>
                  
                  <p className="text-gray-400 leading-relaxed">
                    {stat.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey Steps */}
      <section className="py-32 px-4 relative">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            className="text-center mb-20"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-8">
              Your Journey
            </h2>
            <p className="text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
              Four simple steps to transform your environmental impact
            </p>
          </motion.div>

          <div className="relative">
            {/* Connection line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-purple-500 via-pink-500 to-orange-500 rounded-full opacity-30 hidden lg:block" />
            
            <div className="space-y-20">
              {journeySteps.map((step, index) => {
                const Icon = step.icon;
                const isEven = index % 2 === 0;
                
                return (
                  <motion.div
                    key={step.step}
                    className={`flex items-center ${isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'} flex-col lg:gap-16 gap-8`}
                    initial={{ opacity: 0, x: isEven ? -100 : 100 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: index * 0.2 }}
                    viewport={{ once: true }}
                  >
                    <div className={`lg:w-1/2 ${isEven ? 'lg:text-right' : 'lg:text-left'} text-center`}>
                      <motion.div
                        className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 border border-white/10 hover:border-white/20 transition-all duration-500 group"
                        whileHover={{ scale: 1.02, y: -5 }}
                      >
                        <div className={`text-8xl font-black mb-6 bg-gradient-to-r ${step.color} bg-clip-text text-transparent`}>
                          {step.step}
                        </div>
                        <h3 className="text-3xl font-bold text-white mb-4 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-white group-hover:to-gray-300 transition-all duration-300">
                          {step.title}
                        </h3>
                        <p className="text-xl text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors duration-300">
                          {step.description}
                        </p>
                      </motion.div>
                    </div>
                    
                    {/* Center icon */}
                    <motion.div
                      className="relative z-10 flex-shrink-0"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <div className={`p-6 bg-gradient-to-r ${step.color} rounded-full shadow-2xl`}>
                        <Icon className="h-12 w-12 text-white" />
                      </div>
                    </motion.div>
                    
                    <div className="lg:w-1/2" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-32 px-4 relative">
        <motion.div
          className="container mx-auto max-w-6xl text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <div className="bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-red-600/20 backdrop-blur-xl rounded-3xl p-16 border border-white/20 shadow-2xl">
            <motion.div
              className="text-8xl mb-8"
              animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              🚀
            </motion.div>
            
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-8">
              Ready to Change the World?
            </h2>
            
            <p className="text-2xl text-gray-300 mb-12 max-w-4xl mx-auto leading-relaxed">
              Join millions of people who are already making a difference. Your sustainability journey starts with a single click.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link href="/register">
                  <button className="group px-12 py-6 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-bold rounded-3xl text-2xl shadow-2xl hover:shadow-purple-500/25 transition-all duration-500">
                    <span className="flex items-center">
                      <Heart className="h-8 w-8 mr-3 group-hover:animate-pulse" />
                      Start Your Impact
                      <ArrowRight className="h-6 w-6 ml-3 group-hover:translate-x-2 transition-transform duration-300" />
                    </span>
                  </button>
                </Link>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link href="/dashboard">
                  <button className="group px-12 py-6 bg-white/10 backdrop-blur-xl text-white font-bold rounded-3xl text-2xl shadow-2xl border-2 border-white/20 hover:border-white/40 transition-all duration-500">
                    <span className="flex items-center">
                      <BarChart3 className="h-8 w-8 mr-3 group-hover:animate-bounce" />
                      Explore Platform
                    </span>
                  </button>
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}