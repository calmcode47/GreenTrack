'use client';

import Link from "next/link";
import { motion } from 'framer-motion';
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
  Play
} from 'lucide-react';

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

export default function LearnMore() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 dark:from-gray-900 dark:to-gray-800 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-green-400/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              x: [0, Math.sin(i) * 50, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [0.5, 1.5, 0.5]
            }}
            transition={{
              duration: 8 + Math.random() * 4,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Enhanced Hero Section */}
      <section className="py-20 px-4 relative">
        <motion.div 
          className="container mx-auto text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Floating eco elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {['🌱', '🌍', '📊', '🎯', '✨', '💡'].map((emoji, i) => (
              <motion.div
                key={i}
                className="absolute text-4xl"
                style={{
                  left: `${15 + Math.random() * 70}%`,
                  top: `${15 + Math.random() * 70}%`,
                }}
                animate={{
                  y: [0, -20, 0],
                  rotate: [0, 360],
                  scale: [0.8, 1.2, 0.8]
                }}
                transition={{
                  duration: 6 + i * 2,
                  repeat: Infinity,
                  delay: i * 0.5,
                  ease: "easeInOut"
                }}
              >
                {emoji}
              </motion.div>
            ))}
          </div>

          {/* Main title with spectacular animation */}
          <motion.h1 
            className="text-6xl md:text-8xl lg:text-9xl font-black mb-8 relative z-10"
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #10B981 25%, #06B6D4 50%, #3B82F6 75%, #8B5CF6 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              backgroundSize: '400% 400%'
            }}
            animate={{ 
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
            }}
            transition={{ duration: 10, repeat: Infinity }}
            variants={itemVariants}
          >
            <motion.span
              animate={{
                textShadow: [
                  '0 0 20px rgba(5, 150, 105, 0.5)',
                  '0 0 40px rgba(16, 185, 129, 0.8)',
                  '0 0 20px rgba(5, 150, 105, 0.5)'
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              About GreenTrack
            </motion.span>
          </motion.h1>
          
          <motion.p 
            className="text-2xl md:text-4xl text-gray-700 dark:text-gray-300 mb-12 max-w-6xl mx-auto leading-relaxed font-medium"
            variants={itemVariants}
          >
            Empowering 
            <motion.span 
              className="font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            >
              individuals
            </motion.span> to make a 
            <motion.span 
              className="font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
            >
              real difference
            </motion.span> in the fight against 
            <motion.span 
              className="font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
            >
              climate change
            </motion.span>
          </motion.p>

          {/* Action buttons */}
          <motion.div 
            className="flex flex-col sm:flex-row gap-6 justify-center items-center"
            variants={itemVariants}
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/register">
                <button className="group relative px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-2xl text-xl shadow-2xl overflow-hidden">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-green-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />
                  <span className="relative z-10 flex items-center">
                    <Play className="h-5 w-5 mr-2" />
                    Start Your Journey
                  </span>
                </button>
              </Link>
            </motion.div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link href="/dashboard">
                <button className="group relative px-8 py-4 bg-white/90 backdrop-blur-sm text-gray-800 font-bold rounded-2xl text-xl shadow-2xl border-2 border-white/50 hover:border-green-400/50 transition-all duration-300">
                  <span className="flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    View Dashboard
                    <ChevronRight className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                  </span>
                </button>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4 bg-white dark:bg-gray-800">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-left">
              <h2 className="text-5xl font-bold text-green-700 dark:text-green-400 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                GreenTrack was born from the urgent need to democratize environmental awareness. 
                We believe that every individual has the power to contribute to global sustainability, 
                but many lack the tools and knowledge to measure their environmental impact.
              </p>
              <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
                Our platform transforms complex environmental data into actionable insights, 
                making sustainability accessible, engaging, and rewarding for everyone.
              </p>
            </div>
            <div className="animate-fade-in-right">
              <div className="bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900 p-8 rounded-3xl shadow-2xl">
                <h3 className="text-3xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Why It Matters</h3>
                <ul className="space-y-4 text-gray-700 dark:text-gray-300">
                  <li className="flex items-center">
                    <span className="text-green-600 mr-3 text-2xl">🌍</span>
                    <span>Global emissions must be reduced by 45% by 2030</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-blue-600 mr-3 text-2xl">💡</span>
                    <span>Individual actions collectively create massive impact</span>
                  </li>
                  <li className="flex items-center">
                    <span className="text-purple-600 mr-3 text-2xl">📊</span>
                    <span>Data-driven decisions lead to better outcomes</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto">
          <h2 className="text-5xl font-bold text-center text-green-700 dark:text-green-400 mb-16 animate-zoom-in">
            Powerful Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: "📱",
                title: "Smart Tracking",
                description: "Effortlessly log your daily activities with our intuitive interface. Track transportation, energy usage, food consumption, and more."
              },
              {
                icon: "🧮",
                title: "AI-Powered Calculations",
                description: "Our advanced algorithms automatically calculate your carbon footprint using the latest environmental data and scientific models."
              },
              {
                icon: "📈",
                title: "Visual Analytics",
                description: "Understand your progress with beautiful charts, graphs, and visual representations of your environmental impact over time."
              },
              {
                icon: "🎯",
                title: "Personal Goals",
                description: "Set customizable sustainability targets and receive personalized recommendations to achieve your environmental objectives."
              },
              {
                icon: "🏆",
                title: "Gamification",
                description: "Earn badges, maintain streaks, and compete with friends to make sustainability fun and engaging."
              },
              {
                icon: "🌱",
                title: "Community Impact",
                description: "See how your efforts contribute to broader environmental goals and connect with like-minded eco-warriors."
              }
            ].map((feature, index) => (
              <div
                key={index}
                className={`bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 animate-card-flip delay-${(index + 1) * 100}`}
              >
                <div className="text-6xl mb-4 text-center">{feature.icon}</div>
                <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4 text-center">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-center leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Statistics */}
      <section className="py-16 px-4 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-5xl font-bold mb-16 animate-glow">Global Impact</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { number: "50,000+", label: "Active Users", icon: "👥" },
              { number: "2.5M kg", label: "CO₂ Saved", icon: "🌱" },
              { number: "180+", label: "Countries", icon: "🌍" },
              { number: "95%", label: "User Satisfaction", icon: "⭐" }
            ].map((stat, index) => (
              <div
                key={index}
                className={`bg-white bg-opacity-10 backdrop-blur-md p-8 rounded-2xl animate-counter delay-${(index + 1) * 200}`}
              >
                <div className="text-6xl mb-4">{stat.icon}</div>
                <div className="text-4xl font-bold mb-2">{stat.number}</div>
                <div className="text-xl opacity-90">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How We Calculate */}
      <section className="py-16 px-4 bg-white dark:bg-gray-800">
        <div className="container mx-auto">
          <h2 className="text-5xl font-bold text-center text-green-700 dark:text-green-400 mb-16 animate-zoom-in">
            Scientific Accuracy
          </h2>
          <div className="max-w-4xl mx-auto">
            <p className="text-xl text-gray-700 dark:text-gray-300 mb-8 text-center leading-relaxed">
              Our carbon footprint calculations are based on internationally recognized methodologies 
              and constantly updated emission factors from leading environmental organizations.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl animate-slide-in-left">
                <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Data Sources</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• IPCC Guidelines for National Greenhouse Gas Inventories</li>
                  <li>• EPA Emission Factors Hub</li>
                  <li>• International Energy Agency (IEA) Database</li>
                  <li>• Carbon Trust Conversion Factors</li>
                </ul>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 p-6 rounded-2xl animate-slide-in-right">
                <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Calculation Methods</h3>
                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                  <li>• Activity-based emission factors</li>
                  <li>• Regional electricity grid considerations</li>
                  <li>• Lifecycle assessments for products</li>
                  <li>• Regular updates with latest research</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-4 bg-gradient-to-br from-green-600 to-blue-600 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-5xl font-bold mb-6 animate-pulse-glow">Ready to Make a Difference?</h2>
          <p className="text-2xl mb-12 max-w-3xl mx-auto opacity-90">
            Join thousands of eco-conscious individuals who are already tracking their impact and creating positive change.
          </p>
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 justify-center">
            <Link href="/register">
              <button className="bg-white text-green-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-full text-xl shadow-lg transform transition duration-300 hover:scale-110 animate-button-bounce">
                Start Your Journey
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="bg-transparent border-2 border-white hover:bg-white hover:text-green-600 text-white font-bold py-4 px-8 rounded-full text-xl shadow-lg transform transition duration-300 hover:scale-110 animate-button-bounce delay-200">
                View Dashboard
              </button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
