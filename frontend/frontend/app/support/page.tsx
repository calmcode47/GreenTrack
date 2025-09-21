'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HelpCircle, 
  Search, 
  Book, 
  MessageCircle, 
  Video, 
  Download,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Play,
  FileText,
  Lightbulb,
  Users,
  Zap,
  Calculator,
  BarChart3,
  Settings,
  Shield,
  Globe
} from 'lucide-react';

const SupportPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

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

  const supportCategories = [
    { id: 'all', name: 'All Topics', icon: Globe, count: 45 },
    { id: 'getting-started', name: 'Getting Started', icon: Play, count: 8 },
    { id: 'calculator', name: 'Carbon Calculator', icon: Calculator, count: 12 },
    { id: 'dashboard', name: 'Dashboard & Analytics', icon: BarChart3, count: 10 },
    { id: 'account', name: 'Account & Settings', icon: Settings, count: 7 },
    { id: 'privacy', name: 'Privacy & Security', icon: Shield, count: 8 }
  ];

  const quickActions = [
    {
      title: 'Live Chat Support',
      description: 'Get instant help from our support team',
      icon: MessageCircle,
      action: 'Start Chat',
      color: 'from-blue-500 to-cyan-600',
      available: true
    },
    {
      title: 'Video Tutorials',
      description: 'Watch step-by-step guides',
      icon: Video,
      action: 'Watch Now',
      color: 'from-purple-500 to-pink-600',
      available: true
    },
    {
      title: 'Download Guides',
      description: 'PDF guides and documentation',
      icon: Download,
      action: 'Download',
      color: 'from-green-500 to-emerald-600',
      available: true
    },
    {
      title: 'Community Forum',
      description: 'Connect with other users',
      icon: Users,
      action: 'Join Forum',
      color: 'from-orange-500 to-red-600',
      available: true
    }
  ];

  const faqs = [
    {
      id: 1,
      category: 'getting-started',
      question: 'How do I create my first carbon footprint calculation?',
      answer: 'To create your first calculation, navigate to the Carbon Calculator page, fill in your daily activities including transportation, energy usage, and lifestyle choices. Our AI will automatically calculate your footprint and provide personalized recommendations.',
      helpful: 24,
      tags: ['calculator', 'beginner', 'setup']
    },
    {
      id: 2,
      category: 'calculator',
      question: 'How accurate are the carbon footprint calculations?',
      answer: 'Our calculations are based on internationally recognized methodologies including IPCC guidelines and EPA emission factors. We update our database regularly with the latest scientific data. While results are estimates, they provide reliable guidance for tracking your environmental impact.',
      helpful: 31,
      tags: ['accuracy', 'methodology', 'science']
    },
    {
      id: 3,
      category: 'dashboard',
      question: 'How can I track my progress over time?',
      answer: 'Your dashboard provides comprehensive analytics including weekly, monthly, and yearly trends. You can view detailed breakdowns by category, set goals, and monitor your reduction achievements. The progress charts help visualize your sustainability journey.',
      helpful: 18,
      tags: ['progress', 'analytics', 'goals']
    },
    {
      id: 4,
      category: 'account',
      question: 'Can I export my data?',
      answer: 'Yes! You can export all your data from the Account Settings page. We provide exports in CSV and JSON formats, including your calculation history, achievements, and progress data. This ensures you always have access to your environmental tracking data.',
      helpful: 22,
      tags: ['export', 'data', 'backup']
    },
    {
      id: 5,
      category: 'privacy',
      question: 'How is my personal data protected?',
      answer: 'We use enterprise-grade security measures including end-to-end encryption, secure cloud storage, and regular security audits. Your personal data is never sold to third parties, and you have full control over your information. See our Privacy Policy for complete details.',
      helpful: 29,
      tags: ['privacy', 'security', 'data protection']
    },
    {
      id: 6,
      category: 'calculator',
      question: 'What emission factors do you use?',
      answer: 'We use emission factors from authoritative sources including the EPA, IPCC, and International Energy Agency. Our database includes region-specific factors for electricity grids, transportation modes, and lifestyle activities, updated quarterly to reflect the latest research.',
      helpful: 15,
      tags: ['emission factors', 'methodology', 'sources']
    },
    {
      id: 7,
      category: 'dashboard',
      question: 'How do I set and track sustainability goals?',
      answer: 'In your dashboard, click on "Set Goals" to define your reduction targets. You can set goals for overall footprint reduction, specific categories, or time periods. The system will track your progress automatically and provide recommendations to help you achieve your targets.',
      helpful: 20,
      tags: ['goals', 'targets', 'tracking']
    },
    {
      id: 8,
      category: 'account',
      question: 'How do I delete my account?',
      answer: 'To delete your account, go to Account Settings > Privacy & Data > Delete Account. You can choose to delete just your personal information while keeping anonymized data for research, or completely remove all data. This action is irreversible.',
      helpful: 12,
      tags: ['delete account', 'data removal', 'privacy']
    }
  ];

  const tutorials = [
    {
      title: 'Getting Started with GreenTrack',
      duration: '5 min',
      views: '12.5K',
      thumbnail: '🎬',
      description: 'Complete walkthrough of setting up your account and first calculation'
    },
    {
      title: 'Understanding Your Carbon Footprint',
      duration: '8 min',
      views: '8.2K',
      thumbnail: '📊',
      description: 'Learn how to interpret your results and identify reduction opportunities'
    },
    {
      title: 'Setting Sustainability Goals',
      duration: '6 min',
      views: '6.8K',
      thumbnail: '🎯',
      description: 'How to set realistic goals and track your progress effectively'
    },
    {
      title: 'Advanced Calculator Features',
      duration: '10 min',
      views: '4.1K',
      thumbnail: '⚙️',
      description: 'Explore advanced features and customization options'
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-cyan-100 dark:from-gray-900 dark:via-indigo-900/20 dark:to-gray-800">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              rotate: [0, 180, 360],
              scale: [0.5, 1, 0.5],
              opacity: [0.1, 0.3, 0.1]
            }}
            transition={{
              duration: 10 + Math.random() * 5,
              repeat: Infinity,
              delay: i * 0.8,
              ease: "easeInOut"
            }}
          >
            {['❓', '💡', '📚', '🎥', '💬', '🔧'][Math.floor(Math.random() * 6)]}
          </motion.div>
        ))}
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-block p-4 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full text-white text-4xl mb-6"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <HelpCircle className="h-12 w-12" />
          </motion.div>
          <h1 className="text-5xl lg:text-7xl font-bold bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 bg-clip-text text-transparent mb-6">
            Support Center
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
            Find answers, get help, and learn how to make the most of GreenTrack's sustainability features.
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          className="max-w-2xl mx-auto mb-12"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400" />
            <input
              type="text"
              placeholder="Search for help articles, tutorials, or FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-white/20 rounded-2xl text-gray-900 dark:text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-lg"
            />
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          className="mb-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-8"
            variants={itemVariants}
          >
            Quick Help
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <motion.div
                  key={action.title}
                  className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 text-center cursor-pointer group"
                  variants={itemVariants}
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className={`inline-block p-4 rounded-xl bg-gradient-to-r ${action.color} text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">
                    {action.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                    {action.description}
                  </p>
                  <button className={`px-4 py-2 bg-gradient-to-r ${action.color} text-white rounded-lg font-medium hover:shadow-lg transition-all duration-300`}>
                    {action.action}
                  </button>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Video Tutorials */}
        <motion.div
          className="mb-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-8"
            variants={itemVariants}
          >
            Video Tutorials
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {tutorials.map((tutorial, index) => (
              <motion.div
                key={tutorial.title}
                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg border border-white/20 cursor-pointer group"
                variants={itemVariants}
                whileHover={{ scale: 1.02, y: -5 }}
              >
                <div className="relative bg-gradient-to-br from-indigo-500 to-purple-600 h-32 flex items-center justify-center">
                  <div className="text-6xl">{tutorial.thumbnail}</div>
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                    <Play className="h-12 w-12 text-white opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" />
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-2 line-clamp-2">
                    {tutorial.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                    {tutorial.description}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{tutorial.duration}</span>
                    <span>{tutorial.views} views</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* FAQ Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h2 
            className="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-8"
            variants={itemVariants}
          >
            Frequently Asked Questions
          </motion.h2>

          {/* Category Filter */}
          <motion.div 
            className="flex flex-wrap justify-center gap-3 mb-8"
            variants={itemVariants}
          >
            {supportCategories.map((category) => {
              const Icon = category.icon;
              return (
                <motion.button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                    selectedCategory === category.id
                      ? 'bg-indigo-500 text-white shadow-lg'
                      : 'bg-white/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-700'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{category.name}</span>
                  <span className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full">
                    {category.count}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* FAQ List */}
          <div className="max-w-4xl mx-auto space-y-4">
            <AnimatePresence>
              {filteredFaqs.map((faq, index) => (
                <motion.div
                  key={faq.id}
                  className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 overflow-hidden"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <motion.button
                    className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-50/50 dark:hover:bg-gray-700/50 transition-colors duration-300"
                    onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                    whileHover={{ scale: 1.01 }}
                  >
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                        {faq.question}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <Lightbulb className="h-4 w-4" />
                          <span>{faq.helpful} found helpful</span>
                        </span>
                        <div className="flex space-x-2">
                          {faq.tags.slice(0, 2).map(tag => (
                            <span key={tag} className="bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded-full text-xs">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <motion.div
                      animate={{ rotate: expandedFaq === faq.id ? 90 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronRight className="h-6 w-6 text-gray-400" />
                    </motion.div>
                  </motion.button>
                  
                  <AnimatePresence>
                    {expandedFaq === faq.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-gray-200 dark:border-gray-600"
                      >
                        <div className="p-6 bg-gray-50/50 dark:bg-gray-700/50">
                          <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
                            {faq.answer}
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex space-x-2">
                              {faq.tags.map(tag => (
                                <span key={tag} className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-full text-xs">
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <div className="flex items-center space-x-4 text-sm">
                              <button className="text-green-600 hover:text-green-700 flex items-center space-x-1">
                                <span>👍</span>
                                <span>Helpful</span>
                              </button>
                              <button className="text-gray-500 hover:text-gray-600 flex items-center space-x-1">
                                <ExternalLink className="h-4 w-4" />
                                <span>Share</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredFaqs.length === 0 && (
            <motion.div
              className="text-center py-12"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                No results found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Try adjusting your search terms or browse different categories.
              </p>
            </motion.div>
          )}
        </motion.div>

        {/* Still Need Help */}
        <motion.div
          className="mt-20 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-8 text-white text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          <motion.div
            className="text-4xl mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            💬
          </motion.div>
          <h2 className="text-3xl font-bold mb-4">Still Need Help?</h2>
          <p className="text-xl mb-6 opacity-90">
            Can't find what you're looking for? Our support team is here to help you succeed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition-colors flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <MessageCircle className="h-5 w-5" />
              <span>Start Live Chat</span>
            </motion.button>
            <motion.a
              href="/contact"
              className="bg-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/30 transition-colors border border-white/30 flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FileText className="h-5 w-5" />
              <span>Contact Support</span>
            </motion.a>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default SupportPage;