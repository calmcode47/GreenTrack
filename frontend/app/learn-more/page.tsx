'use client';

import Link from "next/link";
import { motion, useScroll, useTransform } from 'framer-motion';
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
import { useRef } from 'react';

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
      color: "from-purple-500 to-indigo-600",
      bgIcon: "🧠",
      stats: "99.7% Accuracy"
    },
    {
      icon: Rocket,
      title: "Real-Time Tracking",
      description: "Monitor your carbon footprint in real-time with instant updates and live calculations as you input your daily activities.",
      color: "from-blue-500 to-cyan-600",
      bgIcon: "🚀",
      stats: "Live Updates"
    },
    {
      icon: Globe,
      title: "Global Community",
      description: "Connect with millions of eco-conscious individuals worldwide, share achievements, and participate in global challenges.",
      color: "from-green-500 to-emerald-600",
      bgIcon: "🌍",
      stats: "2M+ Users"
    },
    {
      icon: Target,
      title: "Smart Goal Setting",
      description: "Set personalized sustainability goals with AI assistance and track your progress with detailed analytics and milestones.",
      color: "from-orange-500 to-red-600",
      bgIcon: "🎯",
      stats: "Goal Tracking"
    },
    {
      icon: Award,
      title: "Gamified Experience",
      description: "Earn badges, maintain streaks, and compete in challenges that make sustainability fun and engaging for everyone.",
      color: "from-pink-500 to-purple-600",
      bgIcon: "🏆",
      stats: "50+ Badges"
    },
    {
      icon: BarChart3,
      title: "Advanced Analytics",
      description: "Comprehensive dashboards with beautiful visualizations, trend analysis, and detailed breakdowns of your environmental impact.",
      color: "from-teal-500 to-green-600",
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
      color: "from-green-400 to-emerald-500"
    },
    { 
      icon: "👥", 
      value: "500K+", 
      label: "Active Users", 
      description: "People actively tracking their carbon footprint",
      color: "from-blue-400 to-cyan-500"
    },
    { 
      icon: "🌍", 
      value: "195", 
      label: "Countries", 
      description: "Global reach across all continents",
      color: "from-purple-400 to-pink-500"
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
      color: "from-indigo-400 to-purple-500"
    },
    { 
      icon: "⚡", 
      value: "24/7", 
      label: "Real-Time", 
      description: "Continuous monitoring and updates",
      color: "from-red-400 to-pink-500"
    }
  ];

  const journeySteps = [
    {
      step: "01",
      title: "Discover Your Impact",
      description: "Start by calculating your current carbon footprint using our comprehensive assessment tool.",
      icon: Eye,
      color: "from-blue-500 to-cyan-500"
    },
    {
      step: "02", 
      title: "Set Smart Goals",
      description: "Define personalized sustainability targets with AI-powered recommendations tailored to your lifestyle.",
      icon: Target,
      color: "from-purple-500 to-pink-500"
    },
    {
      step: "03",
      title: "Take Action",
      description: "Implement suggested changes and track your progress with real-time feedback and guidance.",
      icon: Rocket,
      color: "from-green-500 to-emerald-500"
    },
    {
      step: "04",
      title: "Join the Community",
      description: "Connect with like-minded individuals, share achievements, and participate in global challenges.",
      icon: Users,
      color: "from-orange-500 to-red-500"
    }
  ];

  return (
    <main ref={containerRef} className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Dynamic Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Large floating orbs */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`orb-${i}`}
            className="absolute rounded-full blur-3xl opacity-20"
            style={{
              width: `${300 + Math.random() * 200}px`,
              height: `${300 + Math.random() * 200}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              background: [
                'linear-gradient(45deg, #8B5CF6, #3B82F6)',
                'linear-gradient(45deg, #06B6D4, #3B82F6)',
                'linear-gradient(45deg, #10B981, #059669)',
                'linear-gradient(45deg, #F59E0B, #EF4444)',
                'linear-gradient(45deg, #6366F1, #8B5CF6)',
                'linear-gradient(45deg, #3B82F6, #6366F1)',
                'linear-gradient(45deg, #14B8A6, #059669)',
                'linear-gradient(45deg, #F97316, #DC2626)'
              ][i % 8]
            }}
            animate={{
              x: [0, 200, -100, 0],
              y: [0, -150, 100, 0],
              scale: [1, 1.3, 0.8, 1],
              rotate: [0, 180, 360]
            }}
            transition={{
              duration: 25 + i * 5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 3
            }}
          />
        ))}

        {/* Floating icons */}
        {[Sun, Moon, Star, TreePine, Waves, Wind, Mountain, Fish, Leaf, Globe].map((Icon, i) => (
          <motion.div
            key={`icon-${i}`}
            className="absolute text-white/10"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              fontSize: `${2 + Math.random() * 2}rem`
            }}
            animate={{
              y: [0, -50, 0],
              rotate: [0, 360],
              scale: [0.5, 1.2, 0.5],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{
              duration: 10 + Math.random() * 10,
              repeat: Infinity,
              delay: i * 1.5,
              ease: "easeInOut"
            }}
          >
            <Icon className="w-full h-full" />
          </motion.div>
        ))}

        {/* Particle system */}
        {[...Array(100)].map((_, i) => (
          <motion.div
            key={`particle-${i}`}
            className="absolute w-1 h-1 bg-white/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [0.5, 1.5, 0.5]
            }}
            transition={{
              duration: 8 + Math.random() * 4,
              repeat: Infinity,
              delay: i * 0.1,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4">
        <motion.div 
          className="text-center max-w-6xl mx-auto"
          style={{ y: textY }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Floating badges */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {['🌱', '����', '⚡', '🎯', '🚀', '💡', '🏆', '❤️'].map((emoji, i) => (
              <motion.div
                key={i}
                className="absolute text-6xl"
                style={{
                  left: `${10 + Math.random() * 80}%`,
                  top: `${10 + Math.random() * 80}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  rotate: [0, 360],
                  scale: [0.8, 1.3, 0.8]
                }}
                transition={{
                  duration: 8 + i * 2,
                  repeat: Infinity,
                  delay: i * 0.8,
                  ease: "easeInOut"
                }}
              >
                {emoji}
              </motion.div>
            ))}
          </div>

          {/* Main title with spectacular animation */}
          <motion.div
            className="relative z-10 mb-8"
            variants={itemVariants}
          >
            <motion.h1 
              className="text-4xl md:text-5xl lg:text-6xl font-black mb-8 leading-none"
              style={{
                background: 'linear-gradient(135deg, #8B5CF6 0%, #3B82F6 25%, #06B6D4 50%, #10B981 75%, #F59E0B 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                color: 'transparent',
                backgroundSize: '400% 400%'
              }}
              animate={{ 
                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            >
              <motion.span
                className="block"
                animate={{
                  textShadow: [
                    '0 0 20px rgba(139, 92, 246, 0.5)',
                    '0 0 40px rgba(59, 130, 246, 0.8)',
                    '0 0 60px rgba(6, 182, 212, 0.6)',
                    '0 0 40px rgba(16, 185, 129, 0.8)',
                    '0 0 20px rgba(139, 92, 246, 0.5)'
                  ]
                }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                GreenTrack
              </motion.span>
              <motion.span 
                className="block text-2xl md:text-3xl lg:text-4xl mt-4 bg-gradient-to-r from-white via-gray-200 to-white bg-clip-text text-transparent"
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                Reimagined
              </motion.span>
            </motion.h1>
          </motion.div>
          
          <motion.p 
            className="text-lg md:text-xl lg:text-2xl text-gray-300 mb-12 max-w-5xl mx-auto leading-relaxed font-light"
            variants={itemVariants}
          >
            The future of 
            <motion.span 
              className="font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mx-3"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            >
              sustainability tracking
            </motion.span> 
            is here. Experience carbon footprint monitoring like never before with 
            <motion.span 
              className="font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mx-3"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            >
              AI-powered insights
            </motion.span>
            and immersive visualizations.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
            variants={itemVariants}
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/register">
                <button className="group relative px-12 py-6 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-bold rounded-3xl text-2xl shadow-2xl overflow-hidden">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  />
                  <span className="relative z-10 flex items-center">
                    <Rocket className="h-8 w-8 mr-3 group-hover:animate-bounce" />
                    Start Your Journey
                    <Sparkles className="h-6 w-6 ml-3 group-hover:animate-spin" />
                  </span>
                </button>
              </Link>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/dashboard">
                <button className="group relative px-12 py-6 bg-white/10 backdrop-blur-xl text-white font-bold rounded-3xl text-2xl shadow-2xl border-2 border-white/20 hover:border-white/40 transition-all duration-500">
                  <span className="flex items-center">
                    <Play className="h-8 w-8 mr-3 group-hover:translate-x-1 transition-transform duration-300" />
                    Explore Demo
                    <ChevronRight className="h-6 w-6 ml-3 group-hover:translate-x-2 transition-transform duration-300" />
                  </span>
                </button>
              </Link>
            </motion.div>
          </motion.div>

          {/* Scroll indicator */}
          <motion.div
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
              <motion.div
                className="w-1 h-3 bg-white/60 rounded-full mt-2"
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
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